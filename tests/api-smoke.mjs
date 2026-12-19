import assert from "node:assert/strict";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:3000";

const health = await fetch(`${baseUrl}/health`);
assert.equal(health.status, 200);
const healthBody = await health.json();
assert.equal(healthBody.status, "ok");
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
