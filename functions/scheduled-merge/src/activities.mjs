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
  handler: async ({ number }) => {
    await github.removeLabel(number, label);
    // El merge lo hace un token de usuario, así que el push a main dispara deploy.yml por sí solo.
    await github.comment(number, "✅ Merge programado completado. El despliegue se dispara con el push a main; comprueba el resultado en Actions.");
  },
});
