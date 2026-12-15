import * as df from "durable-functions";
import * as github from "./github.mjs";
import { label, parseScheduledTime } from "./rules.mjs";

df.app.activity("inspectPullRequest", {
  handler: async (number) => {
    const pr = await github.inspectPullRequest(number);
    try {
      return { ...pr, scheduled: parseScheduledTime(pr.body), scheduleError: null };
    } catch (error) {
      return { ...pr, scheduled: null, scheduleError: error.message };
    }
  },
});

df.app.activity("cancelScheduledMerge", {
  handler: async ({ number, message }) => {
    await github.removeLabel(number, label);
    await github.comment(number, `❌ ${message}`);
  },
});

df.app.activity("mergePullRequest", {
  handler: ({ number, sha }) => github.mergePullRequest(number, sha),
});

df.app.activity("finishScheduledMerge", {
  handler: async ({ number, sha }) => {
    await github.removeLabel(number, label);
    try {
      await github.dispatchWorkflow("deploy.yml", "main", { expected_sha: sha, pr_number: String(number) });
      await github.comment(number, "✅ Merge programado completado; se ha solicitado el despliegue. Comprueba el resultado en Actions.");
    } catch (error) {
      await github.comment(number, `❌ El merge se completó, pero falló la solicitud de despliegue: ${error.message} Ejecuta Deploy manualmente.`);
    }
  },
});
