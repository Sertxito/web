import * as df from "durable-functions";
import { label, readiness } from "./rules.mjs";

// Waits with a durable timer (no compute while waiting) until the scheduled time, then merges
// only if the reviewed head commit and schedule are unchanged.
df.app.orchestration("scheduledMerge", function* (context) {
  const { number } = context.df.getInput();
  for (;;) {
    const pr = yield context.df.callActivity("inspectPullRequest", number);
    if (pr.state !== "OPEN" || !pr.labels.includes(label)) return "cancelled";
    if (pr.scheduleError) {
      yield context.df.callActivity("cancelScheduledMerge", {
        number,
        message: `Merge programado cancelado: ${pr.scheduleError} Corrige la fecha y vuelve a añadir la etiqueta.`,
      });
      return "invalid";
    }
    if (pr.scheduled > context.df.currentUtcDateTime.getTime()) {
      yield context.df.createTimer(new Date(pr.scheduled));
      continue;
    }
    const problem = readiness(pr);
    if (problem) {
      yield context.df.callActivity("cancelScheduledMerge", {
        number,
        message: `Merge programado cancelado: ${problem} Revisa la PR y vuelve a programarla si procede.`,
      });
      return "not-ready";
    }
    const current = yield context.df.callActivity("inspectPullRequest", number);
    if (current.headRefOid !== pr.headRefOid || current.scheduled !== pr.scheduled) continue;
    let merged;
    try {
      merged = yield context.df.callActivity("mergePullRequest", { number, sha: current.headRefOid });
    } catch (error) {
      yield context.df.callActivity("cancelScheduledMerge", {
        number,
        message: `Merge programado cancelado: ${error.message} Revisa la PR y vuelve a programarla si procede.`,
      });
      return "failed";
    }
    yield context.df.callActivity("finishScheduledMerge", { number, sha: merged.sha });
    return "merged";
  }
});
