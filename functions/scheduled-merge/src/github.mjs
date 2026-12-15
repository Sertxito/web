const apiUrl = "https://api.github.com";
const owner = process.env.REPOSITORY_OWNER;
const repo = process.env.REPOSITORY_NAME;

async function request(method, path, body) {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json",
      "user-agent": "scheduled-merge",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`GitHub ${method} ${path} failed with HTTP ${response.status}`);
  return response.status === 204 ? null : response.json();
}

const pullRequestQuery = `
query ($owner: String!, $repo: String!, $number: Int!) {
  repository(owner: $owner, name: $repo) {
    pullRequest(number: $number) {
      body state baseRefName isDraft mergeStateStatus reviewDecision headRefOid
      labels(first: 20) { nodes { name } }
      commits(last: 1) { nodes { commit { statusCheckRollup { contexts(first: 100) { nodes {
        __typename
        ... on CheckRun { name status conclusion checkSuite { workflowRun { workflow { name } } } }
        ... on StatusContext { context state }
      } } } } } }
    }
  }
}`;

// Flattens GraphQL nodes into the shape readiness() reads from `gh pr view --json`.
function toCheck(node) {
  if (node.__typename !== "CheckRun") return node;
  return { __typename: "CheckRun", name: node.name, status: node.status, conclusion: node.conclusion, workflowName: node.checkSuite?.workflowRun?.workflow?.name ?? null };
}

// Same shape as `gh pr view --json`, which scripts/scheduled-merge.mjs used to read.
async function graphql(query, variables) {
  const response = await fetch(`${apiUrl}/graphql`, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json", "user-agent": "scheduled-merge" },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json();
  if (!response.ok || errors) throw new Error(`GitHub GraphQL failed: ${errors?.[0]?.message ?? response.status}`);
  return data;
}

export async function inspectPullRequest(number) {
  const data = await graphql(pullRequestQuery, { owner, repo, number });
  const pr = data.repository.pullRequest;
  const rollup = pr.commits.nodes[0]?.commit.statusCheckRollup;
  return {
    body: pr.body ?? "",
    state: pr.state,
    baseRefName: pr.baseRefName,
    isDraft: pr.isDraft,
    mergeStateStatus: pr.mergeStateStatus,
    reviewDecision: pr.reviewDecision ?? "",
    headRefOid: pr.headRefOid,
    labels: pr.labels.nodes.map(({ name }) => name),
    statusCheckRollup: rollup ? rollup.contexts.nodes.map(toCheck) : null,
  };
}

export function mergePullRequest(number, sha) {
  return request("PUT", `/repos/${owner}/${repo}/pulls/${number}/merge`, { sha, merge_method: "merge" });
}

export function removeLabel(number, name) {
  return request("DELETE", `/repos/${owner}/${repo}/issues/${number}/labels/${encodeURIComponent(name)}`);
}

export function comment(number, body) {
  return request("POST", `/repos/${owner}/${repo}/issues/${number}/comments`, { body });
}

export function dispatchWorkflow(file, ref, inputs) {
  return request("POST", `/repos/${owner}/${repo}/actions/workflows/${file}/dispatches`, { ref, inputs });
}

// Open PRs with the scheduling label; used to recover from lost webhooks.
export async function listScheduledPullRequests(label) {
  const data = await graphql(`
query ($query: String!) {
  search(query: $query, type: ISSUE, first: 100) { nodes { ... on PullRequest { number } } }
}`, { query: `repo:${owner}/${repo} is:pr is:open label:"${label}"` });
  return data.search.nodes.map(({ number }) => number);
}
