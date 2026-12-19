import test from "node:test";
import assert from "node:assert/strict";
import { apiEstimateShape, buildEstimate, validateEstimateInput } from "../lib/estimate.js";
import { recommend } from "../lib/recommendations.js";
import { calculateMixedPlan } from "../lib/mixedPlan.js";
import { calculateBreakEven } from "../lib/breakEven.js";

const sample = { users: 800, storageGB: 100, dataOutGB: 50, osControl: true, dataOnCampus: false };

test("estimate API shape contains required totals and recommendation keys", () => {
  const response = apiEstimateShape(buildEstimate(sample));
  assert.equal(response.recommendation.serviceModel, "IaaS");
  assert.equal(response.recommendation.deploymentModel, "Public");
  for (const key of ["onDemand", "reserved", "paas", "saas", "onPremise"]) {
    assert.equal(typeof response.costs[key], "number");
    assert.equal(typeof response.breakdown[key].total, "number");
  }
});

test("estimate input rejects missing, negative, nonnumeric, and malformed curves", () => {
  assert.match(validateEstimateInput({ ...sample, users: -1 }), /users/);
  assert.match(validateEstimateInput({ ...sample, storageGB: "100" }), /storageGB/);
  assert.match(validateEstimateInput({ ...sample, dataOutGB: undefined }), /dataOutGB/);
  assert.match(validateEstimateInput({ ...sample, trafficCurve: [1, 2] }), /24/);
});

test("deployment rules distinguish private and hybrid campus workloads", () => {
  assert.equal(recommend({ ...sample, osControl: false, dataOnCampus: true, publicTraffic: false }).deploymentModel, "Private");
  assert.equal(recommend({ ...sample, osControl: false, dataOnCampus: true, publicTraffic: true }).deploymentModel, "Hybrid");
});

test("SaaS selection uses explicit ready-made and no-custom-code inputs", () => {
  const recommendation = recommend({
    ...sample, osControl: false, customCode: false, readyMadeSoftware: true
  });
  assert.equal(recommendation.serviceModel, "SaaS");
  assert.ok(recommendation.reasons.length >= 2);
});

test("mixed plan is no more expensive than either pure plan", () => {
  const required = [1, 1, 2, 2, 3, 3, 2, 1];
  const price = 8;
  const mixed = calculateMixedPlan(required, price);
  const allDemand = required.reduce((sum, count) => sum + count * price, 0) * 30;
  const allReserved = Math.max(...required) * price * 0.6 * 720;
  assert.ok(mixed.monthly <= Math.min(allDemand, allReserved));
});

test("break-even chart calculates a month or reports no crossing", () => {
  const costs = buildEstimate({ ...sample, trafficCurve: Array(24).fill(100) }).costs;
  const result = calculateBreakEven(costs);
  assert.equal(result.points.length, 61);
  assert.ok(result.breakEvenMonth === null || (result.breakEvenMonth >= 1 && result.breakEvenMonth <= 60));
});

test("break-even is marked at the first month on-premise becomes cheaper", () => {
  const costs = {
    onDemand: { total: 10000 },
    reserved: { total: 8000 },
    paas: { total: 11000 },
    saas: { total: 12000 },
    onPremise: { total: 3000, instances: 1, storage: 0, transfer: 0 }
  };
  assert.equal(calculateBreakEven(costs).breakEvenMonth, 48);
});
