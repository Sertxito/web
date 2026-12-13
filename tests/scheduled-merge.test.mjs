import assert from "node:assert/strict";
import { test } from "node:test";
import { parseScheduledTime, processScheduledPullRequests, readiness, waitForScheduledPullRequest } from "../scripts/scheduled-merge.mjs";

const winter = "Merge programado: 2026-12-07T14:05:00+01:00";
const sha = "a".repeat(40);
const ready = {
  body: winter, state: "OPEN", baseRefName: "main", isDraft: false, mergeStateStatus: "CLEAN",
  reviewDecision: "", headRefOid: sha,
  statusCheckRollup: [{ __typename: "CheckRun", name: "Lint, test and build", workflowName: "CI", status: "COMPLETED", conclusion: "SUCCESS" }],
};

function harness({ body = winter, pr = ready, now = Date.parse("2026-12-07T13:05:00Z"), deployFails = false } = {}) {
  const calls = [];
  return {
    calls,
    options: {
      now,
      list: () => [{ number: 42, body }],
      inspect: () => { calls.push("inspect"); return pr; },
      removeLabel: () => { calls.push("remove-label"); },
      merge: (number, head) => { calls.push(["merge", number, head]); },
      deploy: () => { calls.push("deploy"); if (deployFails) throw new Error("dispatch failed"); },
      comment: (number, message) => { calls.push(["comment", number, message]); },
    },
  };
}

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

test("no fusiona antes de la hora y consume la etiqueta antes de fusionar una PR lista", async () => {
  const future = harness({ now: Date.parse("2026-12-07T13:04:59Z") });
  await processScheduledPullRequests(future.options);
  assert.deepEqual(future.calls, []);
  const due = harness();
  await processScheduledPullRequests(due.options);
  assert.deepEqual(due.calls.slice(0, 5), ["remove-label", "inspect", "inspect", ["merge", 42, sha], "deploy"]);
  assert.match(due.calls[5][2], /solicitado el despliegue/);
});

test("si la PR no está lista, falla sin merge y no conserva la etiqueta para reintentos", async () => {
  const checks = [
    { ...ready, mergeStateStatus: "BLOCKED" },
    { ...ready, reviewDecision: "CHANGES_REQUESTED" },
    { ...ready, isDraft: true },
    { ...ready, statusCheckRollup: [] },
    { ...ready, statusCheckRollup: [{ ...ready.statusCheckRollup[0], conclusion: "FAILURE" }] },
    { ...ready, statusCheckRollup: [...ready.statusCheckRollup, { __typename: "StatusContext", context: "other", state: "PENDING" }] },
  ];
  for (const pr of checks) {
    assert.ok(readiness(pr));
    const h = harness({ pr });
    await assert.rejects(processScheduledPullRequests(h.options), /PR #42/);
    assert.deepEqual(h.calls.slice(0, 2), ["remove-label", "inspect"]);
    assert.equal(h.calls.some((call) => Array.isArray(call) && call[0] === "merge"), false);
    assert.match(h.calls.at(-1)[2], /cancelado/);
  }
});

test("cancela una fecha modificada o inválida y no ejecuta el merge", async () => {
  const changed = harness({ pr: { ...ready, body: "Merge programado: 2026-12-07T14:10:00+01:00" } });
  await assert.rejects(processScheduledPullRequests(changed.options), /programación cambió/);
  assert.equal(changed.calls.some((call) => Array.isArray(call) && call[0] === "merge"), false);
  const invalid = harness({ body: "fecha incorrecta" });
  await assert.rejects(processScheduledPullRequests(invalid.options), /única línea/);
  assert.equal(invalid.calls[0], "remove-label");
  assert.equal(invalid.calls.includes("inspect"), false);
});

test("no fusiona si cambia la revisión entre la comprobación y el merge", async () => {
  const h = harness();
  let count = 0;
  h.options.inspect = () => ++count === 1 ? ready : { ...ready, headRefOid: "b".repeat(40) };
  await assert.rejects(processScheduledPullRequests(h.options), /revisión o la programación cambió/);
  assert.equal(h.calls.some((call) => Array.isArray(call) && call[0] === "merge"), false);
});

test("notifica cuando el merge tuvo éxito pero no se pudo solicitar el despliegue", async () => {
  const h = harness({ deployFails: true });
  await assert.rejects(processScheduledPullRequests(h.options), /merge se completó/);
  assert.match(h.calls.at(-1)[2], /Ejecuta Deploy manualmente/);
});

test("duerme hasta la hora programada en una sola espera y luego ejecuta", async () => {
  let clock = Date.parse("2026-12-07T12:50:00Z");
  const sleeps = [];
  const runs = [];
  await waitForScheduledPullRequest({
    number: 42,
    now: () => clock,
    inspect: () => ({ state: "OPEN", labels: [{ name: "merge-programado" }], body: winter }),
    sleep: async (ms) => { sleeps.push(ms); clock += ms; },
    redispatch: () => assert.fail("no debe reprogramarse"),
    run: (pr) => runs.push(pr.body),
  });
  assert.deepEqual(sleeps, [15 * 60 * 1000]);
  assert.equal(clock, Date.parse("2026-12-07T13:05:00Z"));
  assert.deepEqual(runs, [winter]);
});

test("si cambia la hora mientras duerme vuelve a dormir hasta la nueva", async () => {
  let clock = Date.parse("2026-12-07T12:50:00Z");
  let inspections = 0;
  const sleeps = [];
  const runs = [];
  await waitForScheduledPullRequest({
    number: 42,
    now: () => clock,
    inspect: () => (++inspections === 1
      ? { state: "OPEN", labels: [{ name: "merge-programado" }], body: winter }
      : { state: "OPEN", labels: [{ name: "merge-programado" }], body: "Merge programado: 2026-12-07T14:30:00+01:00" }),
    sleep: async (ms) => { sleeps.push(ms); clock += ms; },
    redispatch: () => assert.fail("no debe reprogramarse"),
    run: (pr) => runs.push(pr.body),
  });
  assert.deepEqual(sleeps, [15 * 60 * 1000, 25 * 60 * 1000]);
  assert.deepEqual(runs, ["Merge programado: 2026-12-07T14:30:00+01:00"]);
});

test("sale sin ejecutar si se cancela retirando la etiqueta", async () => {
  let inspections = 0;
  const runs = [];
  await waitForScheduledPullRequest({
    number: 42,
    now: () => Date.parse("2026-12-07T13:00:00Z"),
    inspect: () => (++inspections === 1
      ? { state: "OPEN", labels: [{ name: "merge-programado" }], body: winter }
      : { state: "OPEN", labels: [], body: winter }),
    sleep: async () => {},
    redispatch: () => assert.fail("no debe reprogramarse"),
    run: () => runs.push("run"),
  });
  assert.equal(inspections, 2);
  assert.deepEqual(runs, []);
});

test("si la hora queda lejos reprograma una ejecución nueva en lugar de esperar indefinidamente", async () => {
  let clock = Date.parse("2026-12-07T13:00:00Z");
  let redispatched = 0;
  await waitForScheduledPullRequest({
    number: 42,
    now: () => clock,
    maxWaitMs: 10 * 60 * 1000,
    inspect: () => ({ state: "OPEN", labels: [{ name: "merge-programado" }], body: "Merge programado: 2026-12-13T10:00:00+01:00" }),
    sleep: async (ms) => { clock += ms; },
    redispatch: () => { redispatched += 1; },
    run: () => assert.fail("no debe ejecutar antes de la hora"),
  });
  assert.equal(redispatched, 1);
});

test("una fecha inválida se entrega a la ejecución para que cancele y comente", async () => {
  const runs = [];
  await waitForScheduledPullRequest({
    number: 42,
    now: () => Date.parse("2026-12-07T13:00:00Z"),
    inspect: () => ({ state: "OPEN", labels: [{ name: "merge-programado" }], body: "fecha incorrecta" }),
    sleep: async () => assert.fail("no debe esperar"),
    redispatch: () => assert.fail("no debe reprogramarse"),
    run: (pr) => runs.push(pr.body),
  });
  assert.deepEqual(runs, ["fecha incorrecta"]);
});
