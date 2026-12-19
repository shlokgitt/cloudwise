import { CONFIG } from "./config.js";

export function calculateMixedPlan(required, hourlyPrice) {
  const maximum = Math.max(...required);
  const candidates = Array.from({ length: maximum + 1 }, (_, reservedInstances) => {
    const dailyOnDemand = required.reduce((sum, count) => sum + Math.max(0, count - reservedInstances) * hourlyPrice, 0);
    const monthly = reservedInstances * hourlyPrice * (1 - CONFIG.reservedDiscount) * CONFIG.monthHours
      + dailyOnDemand * CONFIG.daysPerMonth;
    return { reservedInstances, monthly };
  });
  return candidates.reduce((best, current) => current.monthly < best.monthly ? current : best);
}
