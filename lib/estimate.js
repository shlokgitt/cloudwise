import { CONFIG, DEFAULT_TRAFFIC } from "./config.js";
import { calculateCosts } from "./costCalculator.js";
import { recommend } from "./recommendations.js";
import { simulateScaling } from "./scalingSimulator.js";

export function validateEstimateInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Request body must be a JSON object.";
  for (const field of ["users", "storageGB", "dataOutGB"]) {
    if (typeof body[field] !== "number" || !Number.isFinite(body[field]) || body[field] < 0) {
      return `${field} must be a non-negative number.`;
    }
  }
  for (const field of ["osControl", "dataOnCampus"]) {
    if (typeof body[field] !== "boolean") return `${field} must be true or false.`;
  }
  const curve = body.trafficCurve ?? body.traffic;
  if (curve !== undefined && (!Array.isArray(curve) || curve.length !== 24
    || curve.some(value => typeof value !== "number" || !Number.isFinite(value) || value < 0))) {
    return "trafficCurve must contain exactly 24 non-negative numbers.";
  }
  for (const field of ["publicTraffic", "customCode", "readyMadeSoftware", "sharedInstitutions"]) {
    if (body[field] !== undefined && typeof body[field] !== "boolean") {
      return `${field} must be true or false.`;
    }
    if (body.instanceCapacity !== undefined
      && !CONFIG.vm.some(vm => vm.capacity === body.instanceCapacity)) {
      return `instanceCapacity must match a configured VM capacity (${CONFIG.vm.map(vm => vm.capacity).join(", ")}).`;
    }
  }
  if (body.appName !== undefined && typeof body.appName !== "string") return "appName must be text.";
  return null;
}

export function buildEstimate(body) {
  const traffic = body.trafficCurve ?? body.traffic ?? DEFAULT_TRAFFIC;
  const workload = {
    appName: body.appName ?? "CloudWise estimate",
    users: body.users,
    storageGB: body.storageGB,
    dataOutGB: body.dataOutGB,
    osControl: body.osControl,
    dataOnCampus: body.dataOnCampus,
    publicTraffic: body.publicTraffic ?? true,
    customCode: body.customCode ?? true,
    readyMadeSoftware: body.readyMadeSoftware ?? false,
    sharedInstitutions: body.sharedInstitutions ?? false,
    instanceCapacity: body.instanceCapacity ?? CONFIG.defaultSimulatorCapacity,
    traffic
  };
  const costs = calculateCosts(workload);
  const recommendation = recommend(workload);
  const capacity = body.instanceCapacity ?? CONFIG.defaultSimulatorCapacity;
  const scaling = simulateScaling(traffic, capacity);
  return { workload, recommendation, costs, scaling };
}

export function apiEstimateShape(estimate) {
  const { costs, ...rest } = estimate;
  const breakdown = {};
  const totals = {};
  for (const key of ["onDemand", "reserved", "paas", "saas", "onPremise"]) {
    breakdown[key] = {
      compute: costs[key].compute,
      storage: costs[key].storage,
      transfer: costs[key].transfer,
      total: costs[key].total,
      instances: costs[key].instances,
      vmSize: costs[key].vmSize
    };
    totals[key] = costs[key].total;
  }
  return {
    ...rest,
    costs: totals,
    breakdown,
    cheapest: costs.cheapest.key
  };
}
