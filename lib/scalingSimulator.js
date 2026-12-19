import { CONFIG } from "./config.js";

export function simulateScaling(traffic, capacity = 200, hourlyPrice) {
  const required = traffic.map(value => Math.max(
    CONFIG.minimumInstances,
    Math.ceil(value / (capacity * CONFIG.targetUtilisation))
  ));
  const available = traffic.map((_, hour) => hour === 0
    ? required[0]
    : Math.max(CONFIG.minimumInstances, required[hour - CONFIG.scaleUpDelayHours]));
  const breaches = traffic.reduce((hours, value, hour) => {
    if (value > available[hour] * capacity) hours.push(hour);
    return hours;
  }, []);
  const fixedInstances = Math.max(...required);
  const fixedInstanceHours = fixedInstances * traffic.length;
  const elasticInstanceHours = available.reduce((sum, count) => sum + count, 0);
  const fixedCapacityHours = fixedInstances * capacity * traffic.length;
  const usedCapacityHours = traffic.reduce((sum, value) => sum + value, 0);
  const wastePercent = fixedCapacityHours === 0 ? 0
    : (fixedCapacityHours - usedCapacityHours) / fixedCapacityHours * 100;
  const price = hourlyPrice ?? CONFIG.vm.find(vm => vm.capacity === capacity)?.hourly;
  if (!Number.isFinite(price)) throw new Error(`No hourly price configured for capacity ${capacity}.`);

  const elasticDaily = elasticInstanceHours * price;
  const fixedDaily = fixedInstanceHours * price;
  const dailySavings = fixedDaily - elasticDaily;
  return {
    required,
    available,
    breaches,
    fixedInstances,
    peakInstances: fixedInstances,
    fixedInstanceHours,
    elasticInstanceHours,
    fixedCapacityHours,
    usedCapacityHours,
    wastePercent,
    elasticDaily,
    fixedDaily,
    dailySavings,
    monthlySavings: dailySavings * CONFIG.daysPerMonth,
    hourlyPrice: price,
    hours: traffic.map((value, hour) => ({
      hour, traffic: value, required: required[hour], available: available[hour],
      availableCapacity: available[hour] * capacity, breach: breaches.includes(hour)
    }))
  };
}
