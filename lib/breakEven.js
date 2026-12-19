import { CONFIG } from "./config.js";

export function calculateBreakEven(costs, months = CONFIG.breakEvenMonths) {
  const cloudMonthly = Math.min(
    costs.onDemand.total, costs.reserved.total, costs.paas.total, costs.saas.total
  );
  const servers = costs.onPremise.instances ?? 1;
  const onPremMonthly = costs.onPremise.total;
  const points = Array.from({ length: months + 1 }, (_, month) => ({
    month,
    cloud: cloudMonthly * month,
    onPremise: servers * CONFIG.onPrem.purchase
      + (servers * CONFIG.onPrem.upkeep + costs.onPremise.storage + costs.onPremise.transfer) * month
  }));
  const breakEvenMonth = points.slice(1).find(point => point.onPremise <= point.cloud)?.month ?? null;
  return { points, breakEvenMonth, cloudMonthly, onPremMonthly };
}
