import test from "node:test";
import assert from "node:assert/strict";
import { calculateCosts, getInstanceCount } from "../lib/costCalculator.js";
import { simulateScaling } from "../lib/scalingSimulator.js";

const oneVm = { users: 1, storageGB: 0, dataOutGB: 0, traffic: Array(24).fill(1) };

test("small on-demand and reserved reference prices are exact", () => {
  const costs = calculateCosts(oneVm);
  assert.equal(costs.onDemand.compute, 2880);
  assert.equal(costs.reserved.compute, 1728);
});

test("on-premises amortised monthly compute matches reference", () => {
  const costs = calculateCosts(oneVm);
  assert.equal(Number(costs.onPremise.compute.toFixed(2)), 9666.67);
});

test("storage, transfer, totals, and cheapest marker are consistent", () => {
  const costs = calculateCosts({ ...oneVm, storageGB: 100, dataOutGB: 50 });
  assert.equal(costs.onDemand.storage, 200);
  assert.equal(costs.onDemand.transfer, 250);
  const options = [costs.onDemand, costs.reserved, costs.paas, costs.saas, costs.onPremise];
  for (const option of options) {
    assert.equal(option.total, option.compute + option.storage + option.transfer);
  }
  assert.equal(options.filter(option => option.cheapest).length, 1);
});

test("instance sizing rounds up and preserves the minimum", () => {
  assert.equal(getInstanceCount(250, 200), 2);
  assert.equal(getInstanceCount(0, 200), 1);
  assert.equal(getInstanceCount(140, 200), 1);
});

test("one-hour elasticity delay, hard-cap breaches, and daily savings", () => {
  const curve = Array(24).fill(0);
  curve.splice(8, 8, 50, 100, 150, 250, 350, 400, 150, 50);
  const scaled = simulateScaling(curve, 200);
  assert.deepEqual(scaled.required.slice(8, 16), [1, 1, 2, 2, 3, 3, 2, 1]);
  assert.deepEqual(scaled.available.slice(8, 16), [1, 1, 1, 2, 2, 3, 3, 2]);
  assert.equal(scaled.breaches.length, 0);

  const spike = simulateScaling([100, 400], 200);
  assert.deepEqual(spike.required, [1, 3]);
  assert.deepEqual(spike.available, [1, 1]);
  assert.deepEqual(spike.breaches, [1]);

  assert.equal(scaled.fixedInstanceHours, Math.max(...scaled.required) * 24);
  assert.ok(scaled.elasticDaily <= scaled.fixedDaily);
  assert.equal(scaled.monthlySavings, scaled.dailySavings * 30);
});
