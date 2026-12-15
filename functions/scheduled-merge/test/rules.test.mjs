import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { instanceIdFor, needsStart, parseScheduledTime, readiness, verifySignature } from "../src/rules.mjs";

const winter = "Merge programado: 2026-12-07T14:05:00+01:00";
const sha = "a".repeat(40);
const ready = {
  body: winter, state: "OPEN", baseRefName: "main", isDraft: false, mergeStateStatus: "CLEAN",
  reviewDecision: "", headRefOid: sha,
  statusCheckRollup: [{ __typename: "CheckRun", name: "Lint, test and build", workflowName: "CI", status: "COMPLETED", conclusion: "SUCCESS" }],
};

test("interpreta la hora de Madrid y rechaza offsets incorrectos o fechas ambiguas", () => {
  assert.equal(parseScheduledTime(winter), Date.parse("2026-12-07T13:05:00Z"));
  assert.equal(parseScheduledTime("Merge programado: 2026-07-06T14:05:00+02:00"), Date.parse("2026-07-06T12:05:00Z"));
  for (const body of [
    "Merge programado: 2026-07-06T14:05:00+01:00",
    "Merge programado: 2026-03-29T02:05:00+01:00",
    "Merge programado: 2026-02-30T14:05:00+01:00",
    "Merge programado: 2026-12-07T14:05:00",
    `${winter}\n${winter}`,
  ]) assert.throws(() => parseScheduledTime(body));
});

test("una PR lista no tiene problemas", () => {
  assert.equal(readiness(ready), null);
});

test("una PR no lista describe el motivo", () => {
  assert.match(readiness({ ...ready, mergeStateStatus: "BLOCKED" }), /BLOCKED/);
  assert.match(readiness({ ...ready, reviewDecision: "CHANGES_REQUESTED" }), /revisión/);
  assert.match(readiness({ ...ready, isDraft: true }), /abierta/);
  assert.match(readiness({ ...ready, statusCheckRollup: [] }), /No hay comprobaciones/);
  assert.match(readiness({ ...ready, statusCheckRollup: [{ ...ready.statusCheckRollup[0], conclusion: "FAILURE" }] }), /Lint, test and build/);
  assert.match(readiness({ ...ready, statusCheckRollup: [{ __typename: "CheckRun", name: "Otra", workflowName: "CI", status: "COMPLETED", conclusion: "SUCCESS" }] }), /Falta la comprobación CI/);
});

test("verifica la firma HMAC del webhook de GitHub", () => {
  const secret = "secreto";
  const body = JSON.stringify({ action: "labeled" });
  const header = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
  assert.equal(verifySignature(secret, body, header), true);
  assert.equal(verifySignature(secret, body + " ", header), false);
  assert.equal(verifySignature("otro", body, header), false);
  assert.equal(verifySignature(secret, body, null), false);
});

test("identifica la orquestación de cada PR y cuándo hay que volver a arrancarla", () => {
  assert.equal(instanceIdFor(42), "merge-pr-42");
  assert.equal(needsStart(undefined), true);
  assert.equal(needsStart("Failed"), true);
  assert.equal(needsStart("Terminated"), true);
  assert.equal(needsStart("Running"), false);
  assert.equal(needsStart("Completed"), false);
});
