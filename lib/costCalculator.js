import { CONFIG } from "./config.js";

export function getInstanceCount(peakReqPerSec, capacity) {
  return Math.max(CONFIG.minimumInstances, Math.ceil(Math.max(0, peakReqPerSec) / (capacity * CONFIG.targetUtilisation)));
}

function lineItem(compute, storage, transfer, details = {}) {
  return { ...details, compute, storage, transfer, total: compute + storage + transfer, cheapest: false };
}

export function calculateCosts(workload) {
  const peak = Math.max(...workload.traffic);
  const storage = workload.storageGB * CONFIG.storagePerGB;
  const transfer = workload.dataOutGB * CONFIG.transferPerGB;
  const vmChoices = CONFIG.vm.map(vm => {
    const instances = getInstanceCount(peak, vm.capacity);
    const compute = instances * vm.hourly * CONFIG.monthHours;
    return { vm, instances, compute };
  });
  const bestVm = vmChoices.reduce((best, item) => item.compute < best.compute ? item : best);
  const onDemand = lineItem(bestVm.compute, storage, transfer, {
    name: `On-demand IaaS (${bestVm.vm.name})`, instances: bestVm.instances, vmSize: bestVm.vm.name
  });
  const reservedCompute = bestVm.compute * (1 - CONFIG.reservedDiscount);
  const reserved = lineItem(reservedCompute, storage, transfer, {
    name: `Reserved IaaS (${bestVm.vm.name})`, instances: bestVm.instances, vmSize: bestVm.vm.name
  });

  const paasInstances = getInstanceCount(peak, CONFIG.paas.capacity);
  const paas = lineItem(paasInstances * CONFIG.paas.hourly * CONFIG.monthHours, storage, transfer, {
    name: "PaaS", instances: paasInstances
  });
  const saas = lineItem(workload.users * CONFIG.saasPerUser, storage, transfer, {
    name: "SaaS", instances: null
  });
  const onPremServers = getInstanceCount(peak, CONFIG.onPrem.capacity);
  const onPrem = lineItem(onPremServers * (CONFIG.onPrem.purchase / CONFIG.onPrem.months + CONFIG.onPrem.upkeep), storage, transfer, {
    name: "On-premise", instances: onPremServers
  });

  const options = { onDemand, reserved, paas, saas, onPremise: onPrem };
  const cheapest = Object.entries(options).reduce((best, entry) => entry[1].total < best[1].total ? entry : best);
  cheapest[1].cheapest = true;
  return { ...options, onPrem, cheapest: { key: cheapest[0], ...cheapest[1] } };
}
