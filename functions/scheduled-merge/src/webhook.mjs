import { app } from "@azure/functions";
import * as df from "durable-functions";
import { label, verifySignature } from "./rules.mjs";

const instanceIdFor = (number) => `merge-pr-${number}`;

async function stopInstance(client, instanceId, reason) {
  try {
    await client.terminate(instanceId, reason);
  } catch {
    // Nothing was scheduled for this PR.
  }
}

app.http("githubWebhook", {
  route: "github-webhook",
  methods: ["POST"],
  authLevel: "anonymous",
  extraInputs: [df.input.durableClient()],
  handler: async (request, context) => {
    const rawBody = await request.text();
    if (!verifySignature(process.env.GITHUB_WEBHOOK_SECRET, rawBody, request.headers.get("x-hub-signature-256"))) {
      return { status: 401 };
    }
    const event = request.headers.get("x-github-event");
    if (event === "ping") return { status: 200, body: "pong" };
    if (event !== "pull_request") return { status: 202 };

    const payload = JSON.parse(rawBody);
    if (payload.label?.name !== label) return { status: 202 };
    const number = payload.pull_request.number;
    const client = df.getClient(context);
    const instanceId = instanceIdFor(number);

    if (payload.action === "labeled") {
      await stopInstance(client, instanceId, "Scheduled merge replaced");
      await client.startNew("scheduledMerge", { instanceId, input: { number } });
    } else if (payload.action === "unlabeled") {
      await stopInstance(client, instanceId, "Scheduled merge cancelled");
    }
    return { status: 202 };
  },
});
