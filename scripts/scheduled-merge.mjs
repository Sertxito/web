import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const label = "merge-programado";
const scheduleLine = /^Merge programado:[ \t]*(\S+)[ \t]*\r?$/gm;

export function parseScheduledTime(body) {
  const matches = [...(body ?? "").matchAll(scheduleLine)];
  if (matches.length !== 1) throw new Error("La PR debe tener una única línea Merge programado.");
  const value = matches[0][1];
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+0[12]:00$/.test(value)) {
    throw new Error("La fecha debe incluir segundos y la zona horaria de Madrid (+01:00 o +02:00).");
  }
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) throw new Error("La fecha programada no es válida.");
  const madrid = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).format(new Date(timestamp)).replace(" ", "T");
  if (madrid !== value.slice(0, 19)) throw new Error("La fecha o el offset no corresponden a la hora de Madrid.");
  return timestamp;
}

export function readiness(pr) {
  if (pr.state !== "OPEN" || pr.baseRefName !== "main" || pr.isDraft) return "La PR no está abierta y lista hacia main.";
  if (pr.mergeStateStatus !== "CLEAN") return `Estado de merge: ${pr.mergeStateStatus}.`;
  if (pr.reviewDecision === "CHANGES_REQUESTED" || pr.reviewDecision === "REVIEW_REQUIRED") return "La revisión no está aprobada.";
  if (!Array.isArray(pr.statusCheckRollup) || !pr.statusCheckRollup.length) return "No hay comprobaciones disponibles.";
  if (!pr.statusCheckRollup.some((check) => check.name === "Lint, test and build" && check.workflowName === "CI")) {
    return "Falta la comprobación CI del proyecto.";
  }
  for (const check of pr.statusCheckRollup) {
    if (check.__typename === "CheckRun") {
      if (check.status !== "COMPLETED" || !["SUCCESS", "NEUTRAL", "SKIPPED"].includes(check.conclusion)) {
        return `Comprobación no satisfactoria: ${check.name}.`;
      }
    } else if (check.__typename === "StatusContext") {
      if (check.state !== "SUCCESS") return `Comprobación no satisfactoria: ${check.context}.`;
    } else return "Tipo de comprobación desconocido.";
  }
  if (!/^[a-f0-9]{40}$/.test(pr.headRefOid)) return "La revisión de la PR no es válida.";
  return null;
}

export async function processScheduledPullRequests({ list, inspect, removeLabel, merge, deploy, comment, now = Date.now() }) {
  const failures = [];
  for (const candidate of await list()) {
    let scheduled;
    try {
      scheduled = parseScheduledTime(candidate.body);
    } catch (error) {
      await removeLabel(candidate.number);
      await comment(candidate.number, `❌ Merge programado cancelado: ${error.message} Corrige la fecha y vuelve a añadir la etiqueta.`);
      failures.push(`PR #${candidate.number}: ${error.message}`);
      continue;
    }
    if (scheduled > now) continue;

    await removeLabel(candidate.number);
    let merged = false;
    try {
      const pr = await inspect(candidate.number);
      if (parseScheduledTime(pr.body) !== scheduled) {
        throw new Error("La programación cambió mientras se procesaba la PR.");
      }
      const problem = readiness(pr);
      if (problem) throw new Error(problem);
      const current = await inspect(candidate.number);
      if (current.headRefOid !== pr.headRefOid || parseScheduledTime(current.body) !== scheduled) {
        throw new Error("La revisión o la programación cambió mientras se procesaba la PR.");
      }
      const currentProblem = readiness(current);
      if (currentProblem) throw new Error(currentProblem);
      await merge(candidate.number, current.headRefOid);
      merged = true;
      await deploy();
    } catch (error) {
      const message = merged
        ? `El merge se completó, pero falló la solicitud de despliegue: ${error.message} Ejecuta Deploy manualmente.`
        : `Merge programado cancelado: ${error.message} Revisa la PR y vuelve a programarla si procede.`;
      await comment(candidate.number, `❌ ${message}`);
      failures.push(`PR #${candidate.number}: ${message}`);
      continue;
    }
    await comment(candidate.number, "✅ Merge programado completado; se ha solicitado el despliegue. Comprueba el resultado en Actions.");
  }
  if (failures.length) throw new Error(failures.join("\n"));
}

export async function waitForScheduledPullRequest({ number, inspect, sleep, now = Date.now, redispatch, run, maxWaitMs = 5 * 60 * 60 * 1000 }) {
  for (;;) {
    const pr = await inspect(number);
    if (pr.state !== "OPEN" || !pr.labels.some((item) => item.name === label)) return;
    let scheduled;
    try {
      scheduled = parseScheduledTime(pr.body);
    } catch {
      return run(pr);
    }
    const remaining = scheduled - now();
    if (remaining <= 0) return run(pr);
    if (remaining > maxWaitMs) {
      await sleep(maxWaitMs);
      return redispatch();
    }
    await sleep(remaining);
  }
}

function gh(...args) {
  return execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const number = Number(process.env.PR_NUMBER);
  const inspect = (target) => JSON.parse(gh("pr", "view", String(target), "--json", "body,state,labels,baseRefName,isDraft,mergeStateStatus,reviewDecision,statusCheckRollup,headRefOid"));
  const options = {
    inspect,
    removeLabel: (target) => gh("pr", "edit", String(target), "--remove-label", label),
    merge: (target, sha) => gh("pr", "merge", String(target), "--merge", "--match-head-commit", sha),
    deploy: () => gh("workflow", "run", "deploy.yml", "--ref", "main"),
    comment: (target, message) => gh("pr", "comment", String(target), "--body", message),
  };
  await waitForScheduledPullRequest({
    number,
    inspect,
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    redispatch: () => gh("workflow", "run", "scheduled-merge.yml", "--ref", "main", "-f", `pr_number=${number}`),
    run: (pr) => processScheduledPullRequests({ ...options, list: () => [{ number, body: pr.body }] }),
  });
  console.log("Comprobación del merge programado terminada.");
}
