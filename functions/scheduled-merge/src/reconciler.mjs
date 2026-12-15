import { app } from "@azure/functions";
import * as df from "durable-functions";
import * as github from "./github.mjs";
import { instanceIdFor, label, needsStart } from "./rules.mjs";

// GitHub does not retry webhook deliveries on its own. Once an hour, start any labelled PR
// that has no running orchestration, so a lost "labeled" event cannot leave a PR unscheduled.
app.timer("reconcileScheduledMerges", {
  schedule: "0 0 * * * *",
  extraInputs: [df.input.durableClient()],
  handler: async (timer, context) => {
    const client = df.getClient(context);
    for (const number of await github.listScheduledPullRequests(label)) {
      const instanceId = instanceIdFor(number);
      const status = await client.getStatus(instanceId);
      if (needsStart(status?.runtimeStatus)) {
        await client.startNew("scheduledMerge", { instanceId, input: { number } });
        context.log(`Reconciled scheduled merge for PR #${number}`);
      }
    }
  },
});
