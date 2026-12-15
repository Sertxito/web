import { createHmac, timingSafeEqual } from "node:crypto";

export const label = "merge-programado";
export const instanceIdFor = (number) => `merge-pr-${number}`;

// Only a missing, failed or terminated orchestration needs to be started again.
export function needsStart(runtimeStatus) {
  return !runtimeStatus || runtimeStatus === "Failed" || runtimeStatus === "Terminated";
}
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

// GitHub signs the raw body with the webhook secret: X-Hub-Signature-256 = "sha256=" + hex(HMAC).
export function verifySignature(secret, rawBody, signatureHeader) {
  if (!secret || !signatureHeader) return false;
  const expected = Buffer.from(`sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`);
  const received = Buffer.from(signatureHeader);
  return received.length === expected.length && timingSafeEqual(received, expected);
}
