import assert from "node:assert/strict";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:3000";

const health = await fetch(`${baseUrl}/health`);
assert.equal(health.status, 200);
const healthBody = await health.json();
assert.equal(healthBody.status, "ok");
assert.equal(healthBody.roll_no, "2503201001111");
assert.equal(healthBody.rollNumber, "2503201001111");
assert.equal(healthBody.problem, 2);
assert.ok(healthBody.commit);

const sample = { users: 800, storageGB: 100, dataOutGB: 50, osControl: true, dataOnCampus: false };
const estimate = await fetch(`${baseUrl}/api/estimate`, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sample)
});
assert.equal(estimate.status, 200);
const estimateBody = await estimate.json();
assert.equal(estimateBody.recommendation.serviceModel, "IaaS");
assert.equal(estimateBody.recommendation.deploymentModel, "Public");
assert.equal(estimateBody.workload.traffic.length, 24);
for (const key of ["onDemand", "reserved", "paas", "saas", "onPremise"]) {
  assert.equal(typeof estimateBody.costs[key], "number");
}

const campus = await fetch(`${baseUrl}/api/estimate`, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ ...sample, dataOnCampus: true, osControl: false, publicTraffic: true })
});
assert.equal((await campus.json()).recommendation.deploymentModel, "Hybrid");

for (const body of [
  { ...sample, users: -1 },
  { ...sample, storageGB: "100" },
  { ...sample, dataOutGB: undefined },
  { ...sample, trafficCurve: [1, 2] }
]) {
  const response = await fetch(`${baseUrl}/api/estimate`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).error);
}

const invalidJson = await fetch(`${baseUrl}/api/estimate`, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: "{"
});
assert.equal(invalidJson.status, 400);
assert.ok((await invalidJson.json()).error);
console.log("HTTP API smoke checks passed: /health and estimate success/validation cases.");

const savedResponse = await fetch(`${baseUrl}/api/scenarios`);
if (savedResponse.status === 200) {
  const saved = await savedResponse.json();
  if (saved.length > 0) {
    const detailApi = await fetch(`${baseUrl}/api/scenarios/${saved[0].id}`);
    assert.equal(detailApi.status, 200);
    const detail = await detailApi.json();
    assert.ok(detail.result.recommendation);
    assert.ok(detail.result.costs.onDemand);

    const detailPage = await fetch(`${baseUrl}/scenario/${saved[0].id}`);
    assert.equal(detailPage.status, 200);

    const missingApi = await fetch(`${baseUrl}/api/scenarios/unknown-id`);
    assert.equal(missingApi.status, 404);
    const missingPage = await fetch(`${baseUrl}/scenario/unknown-id`);
    assert.equal(missingPage.status, 404);
  }
  if (saved.length > 1) {
    const comparePage = await fetch(`${baseUrl}/compare?a=${saved[0].id}&b=${saved[1].id}`);
    assert.equal(comparePage.status, 200);
    console.log("Saved-scenario API/detail/404 and comparison route checks passed.");
  }
} else {
  assert.equal(savedResponse.status, 503, "Scenario API should succeed or report an unconfigured database.");
  console.log("Scenario checks skipped: DATABASE_URL is not configured.");
}
