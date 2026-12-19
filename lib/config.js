// Simulated ABES Cloud rates and assumptions; this is not a real provider price list.
export const CONFIG = {
  targetUtilisation: 0.7,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  monthHours: 720,
  daysPerMonth: 30,
  defaultSimulatorCapacity: 200,
  breakEvenMonths: 60,
  storagePerGB: 2,
  transferPerGB: 5,
  vm: [
    { name: "Small VM", capacity: 100, hourly: 4 },
    { name: "Medium VM", capacity: 200, hourly: 8 },
    { name: "Large VM", capacity: 400, hourly: 16 }
  ],
  reservedDiscount: 0.4,
  paas: { name: "PaaS instance", capacity: 150, hourly: 6 },
  saasPerUser: 150,
  onPrem: { purchase: 240000, months: 36, upkeep: 3000, capacity: 400 },
  rollNumber: "2503201001111",
  problem: 2
};

export const DEFAULT_TRAFFIC = [20, 15, 12, 10, 10, 15, 35, 60, 90, 120, 160, 180, 200, 190, 170, 150, 130, 110, 90, 70, 55, 40, 30, 25];

export const WORKLOAD_TEMPLATES = {
  "College ERP": {
    name: "College ERP", users: 2500, storageGB: 500, dataOutGB: 300,
    osControl: false, dataOnCampus: true, publicTraffic: false,
    customCode: true, sharedInstitutions: false,
    traffic: [10, 8, 5, 5, 5, 12, 50, 100, 160, 220, 260, 240, 200, 180, 200, 240, 220, 160, 100, 60, 40, 30, 20, 15]
  },
  "Food delivery": {
    name: "Food delivery", users: 12000, storageGB: 800, dataOutGB: 1800,
    osControl: false, dataOnCampus: false, publicTraffic: true,
    customCode: true, sharedInstitutions: false,
    traffic: [15, 10, 8, 8, 10, 20, 45, 70, 90, 100, 160, 240, 300, 240, 180, 200, 280, 360, 420, 400, 320, 220, 120, 45]
  },
  "E-commerce": {
    name: "E-commerce", users: 20000, storageGB: 1500, dataOutGB: 3500,
    osControl: false, dataOnCampus: false, publicTraffic: true,
    customCode: true, sharedInstitutions: false,
    traffic: [30, 20, 15, 12, 15, 25, 50, 90, 140, 180, 230, 280, 320, 300, 280, 300, 360, 450, 520, 500, 420, 300, 160, 70]
  },
  "Student management system": {
    name: "Student management system", users: 5000, storageGB: 700, dataOutGB: 450,
    osControl: false, dataOnCampus: true, publicTraffic: true,
    customCode: false, readyMadeSoftware: true, sharedInstitutions: true,
    traffic: [8, 6, 5, 5, 6, 12, 35, 70, 120, 170, 210, 230, 200, 180, 190, 220, 210, 150, 100, 60, 35, 20, 12, 9]
  }
};
