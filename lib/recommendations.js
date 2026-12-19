export function recommend(workload) {
  const reasons = [];
  let serviceModel;
  if (workload.osControl) {
    serviceModel = "IaaS";
    reasons.push("OS-level control is required, so infrastructure you can configure is recommended.");
  } else if (workload.customCode === false && workload.readyMadeSoftware === true) {
    serviceModel = "SaaS";
    reasons.push("You selected a ready-made product and indicated that custom application code is not needed.");
  } else {
    serviceModel = "PaaS";
    reasons.push("Without an OS-control requirement or a ready-made product fit, a managed application platform is recommended.");
  }

  let deploymentModel;
  if (workload.dataOnCampus && workload.publicTraffic) {
    deploymentModel = "Hybrid";
    reasons.push("Campus data must remain local while public traffic is expected, so a hybrid deployment fits both needs.");
  } else if (workload.dataOnCampus) {
    deploymentModel = "Private";
    reasons.push("Data must stay on campus and public traffic is not expected, so a private deployment is recommended.");
  } else {
    deploymentModel = "Public";
    reasons.push("No campus-only data restriction was selected, so public cloud deployment is suitable.");
  }

  if (workload.sharedInstitutions) {
    reasons.push("You selected sharing with other institutions; a community deployment can be considered alongside the primary recommendation.");
  } else {
    reasons.push("Community cloud is not selected because sharing with other institutions was not requested.");
  }
  return { serviceModel, deploymentModel, reasons };
}
