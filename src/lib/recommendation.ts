import { ABES_RATE_CARD, ABES_SYSTEM_PARAMS } from "@/config/cloud-config";
import type {
  DeploymentModel,
  ModelDecisionDetail,
  RecommendationResult,
  ServiceModel,
  WorkloadInput,
} from "./types";

const STANDARDIZED_WORKLOAD_TYPES = new Set([
  "College ERP",
  "Campus Portal",
]);

export function recommendCloudModels(
  workload: WorkloadInput
): RecommendationResult {
  const peakTrafficRps = Math.max(...workload.trafficCurve);
  const sumTraffic = workload.trafficCurve.reduce((acc, v) => acc + v, 0);
  const averageTrafficRps = Number(
    (sumTraffic / workload.trafficCurve.length).toFixed(2)
  );
  const minTrafficRps = Math.min(...workload.trafficCurve);

  const serviceModel = evaluateServiceModel(workload, peakTrafficRps, averageTrafficRps);
  const deploymentModel = evaluateDeploymentModel(workload, peakTrafficRps);

  return {
    serviceModel,
    deploymentModel,
    peakTrafficRps,
    averageTrafficRps,
    minTrafficRps,
  };
}

function evaluateServiceModel(
  workload: WorkloadInput,
  peakTrafficRps: number,
  averageTrafficRps: number
): ModelDecisionDetail<ServiceModel> {
  const paasInstances = Math.max(
    ABES_SYSTEM_PARAMS.MIN_INSTANCES,
    Math.ceil(peakTrafficRps / ABES_RATE_CARD.paas.effectiveCapacityReqPerSec)
  );
  const paasMonthlyCompute =
    paasInstances *
    ABES_RATE_CARD.paas.hourlyPriceInr *
    ABES_SYSTEM_PARAMS.MONTHLY_HOURS;
  const saasMonthlyCompute =
    workload.users * ABES_RATE_CARD.saas.monthlyPricePerUserInr;

  // Rule 1: OS-level control required -> IaaS
  if (workload.osControlRequired) {
    return {
      recommendedModel: "IaaS",
      reason: `OS-level control is required for ${workload.workloadName} (peak ${peakTrafficRps} req/s, avg ${averageTrafficRps} req/s). IaaS provides full root access, custom kernel/runtime tuning, and VM-level isolation.`,
      inputFactors: [
        "OS-level control required = Yes",
        `Peak traffic: ${peakTrafficRps} req/s (avg ${averageTrafficRps} req/s)`,
        `Workload type: ${workload.workloadType}`,
        `Active users: ${workload.users.toLocaleString("en-IN")}`,
      ],
      advantages: [
        "Full root/OS access for custom binaries, system packages, and network tuning",
        "Supports Reserved pricing (40% discount) for predictable base-load capacity",
        "Scales across Small (100 req/s), Medium (200 req/s), and Large (400 req/s) VM tiers",
      ],
      limitations: [
        "Team must manage OS patching, security updates, and runtime configuration",
        "Higher operational overhead than PaaS or SaaS for small startup teams",
      ],
      alternativeModel: "PaaS",
      alternativeWhyNotSelected:
        "PaaS abstracts away the underlying operating system and does not permit custom OS-level or kernel-level control.",
    };
  }

  // Rule 2: Standardized application with user-based consumption & minimal customization -> SaaS
  const isStandardizedType = STANDARDIZED_WORKLOAD_TYPES.has(
    workload.workloadType
  );
  const isSaasEconomical =
    saasMonthlyCompute <= paasMonthlyCompute * 1.25 || workload.users <= 120;

  if (isStandardizedType && isSaasEconomical && peakTrafficRps <= 250) {
    return {
      recommendedModel: "SaaS",
      reason: `${workload.workloadType} is a standardized, user-centric application (${workload.users.toLocaleString("en-IN")} users) that does not require OS-level control. SaaS eliminates infrastructure management while keeping per-user costs predictable at ₹${ABES_RATE_CARD.saas.monthlyPricePerUserInr}/user/month.`,
      inputFactors: [
        `Workload type: ${workload.workloadType} (standardized domain)`,
        "OS-level control required = No",
        `User count: ${workload.users.toLocaleString("en-IN")} (SaaS compute ₹${saasMonthlyCompute.toLocaleString("en-IN")}/mo vs PaaS ₹${paasMonthlyCompute.toLocaleString("en-IN")}/mo)`,
        `Peak traffic: ${peakTrafficRps} req/s (handled under SaaS unlimited capacity)`,
      ],
      advantages: [
        "Zero server, OS, or runtime maintenance — immediate time-to-market",
        "Unlimited request capacity without manual instance sizing or scaling delays",
        "Predictable per-user monthly billing (₹150/user/month)",
      ],
      limitations: [
        "Limited architectural customization compared to custom PaaS/IaaS builds",
        "Per-user pricing can grow rapidly if user count scales much faster than traffic",
      ],
      alternativeModel: "PaaS",
      alternativeWhyNotSelected:
        "PaaS would require building and maintaining custom application code for a standardized workflow where turnkey SaaS is more operational-efficient.",
    };
  }

  // Rule 3: No OS control and managed application infrastructure preferred -> PaaS
  return {
    recommendedModel: "PaaS",
    reason: `${workload.workloadName} does not require OS-level control and benefits from managed application hosting at ${peakTrafficRps} req/s peak (${paasInstances} PaaS instance${paasInstances > 1 ? "s" : ""} at 70% target utilisation). PaaS balances custom application flexibility with elastic scaling and zero OS maintenance.`,
    inputFactors: [
      "OS-level control required = No",
      `Workload type: ${workload.workloadType}`,
      `Peak traffic: ${peakTrafficRps} req/s (requires ${paasInstances} × 150 req/s PaaS instance${paasInstances > 1 ? "s" : ""} at 70% utilisation)`,
      `User count: ${workload.users.toLocaleString("en-IN")} (PaaS compute ₹${paasMonthlyCompute.toLocaleString("en-IN")}/mo vs SaaS ₹${saasMonthlyCompute.toLocaleString("en-IN")}/mo)`,
    ],
    advantages: [
      "Managed runtime, automated OS patching, and built-in elastic scaling",
      "Lower monthly compute cost than SaaS at higher user counts",
      "Supports custom business logic for APIs, storefronts, and portals",
    ],
    limitations: [
      "Subject to 1-hour scale-up provisioning delay during sudden traffic spikes",
      "No root OS access for custom kernel modules or low-level drivers",
    ],
    alternativeModel: isStandardizedType ? "SaaS" : "IaaS",
    alternativeWhyNotSelected: isStandardizedType
      ? `At ${workload.users.toLocaleString("en-IN")} users, SaaS per-user licensing (₹${saasMonthlyCompute.toLocaleString("en-IN")}/mo) is less cost-effective than managed PaaS compute (₹${paasMonthlyCompute.toLocaleString("en-IN")}/mo).`
      : "IaaS requires manual OS management and patching without providing any needed OS-level control benefit for this workload.",
  };
}

function evaluateDeploymentModel(
  workload: WorkloadInput,
  peakTrafficRps: number
): ModelDecisionDetail<DeploymentModel> {
  const isPublicFacingWorkload =
    workload.workloadType === "Food Delivery" ||
    workload.workloadType === "E-commerce" ||
    workload.workloadType === "Video Streaming";

  // Rule 1: Campus-only data + public/bursty workload -> Hybrid
  if (
    workload.campusDataRequired &&
    (isPublicFacingWorkload || peakTrafficRps > 280 || workload.dataOutGb >= 500)
  ) {
    return {
      recommendedModel: "Hybrid",
      reason: `Data must remain on campus, yet the workload exhibits public-facing or high-burst demand (${peakTrafficRps} req/s peak, ${workload.dataOutGb} GB egress). A Hybrid model keeps sensitive databases on campus while bursting stateless compute to the public cloud.`,
      inputFactors: [
        "Must data remain on campus = Yes",
        `Peak traffic: ${peakTrafficRps} req/s`,
        `Monthly egress: ${workload.dataOutGb} GB`,
        `Workload type: ${workload.workloadType}`,
      ],
      advantages: [
        "Satisfies campus data-residency requirements for sensitive records",
        "Leverages public cloud elasticity for traffic peaks without buying extra campus hardware",
      ],
      limitations: [
        "Requires secure VPN/interconnect and split-architecture governance",
        "Cross-environment latency between campus data and cloud compute",
      ],
      alternativeModel: "Private",
      alternativeWhyNotSelected:
        "A purely Private deployment would force provisioning peak campus hardware for occasional bursts, increasing upfront capital expenditure.",
    };
  }

  // Rule 2: Campus-only data requirement -> Private
  if (workload.campusDataRequired) {
    return {
      recommendedModel: "Private",
      reason: `Campus data residency is mandatory for ${workload.workloadName}, and peak demand (${peakTrafficRps} req/s) can be served within dedicated campus-hosted infrastructure without external data exposure.`,
      inputFactors: [
        "Must data remain on campus = Yes",
        `Peak traffic: ${peakTrafficRps} req/s`,
        `Storage required: ${workload.storageGb} GB`,
      ],
      advantages: [
        "Complete physical and network isolation on campus premises",
        "Full compliance with institutional data-residency policies",
      ],
      limitations: [
        "No instant public cloud burst capacity during unexpected spikes",
        "Requires upfront hardware investment (₹2,40,000/server) and ₹3,000/mo maintenance",
      ],
      alternativeModel: "Hybrid",
      alternativeWhyNotSelected:
        "Hybrid introduces multi-environment networking complexity that is unnecessary when peak load fits comfortably within campus capacity.",
    };
  }

  // Rule 3: Shared multi-organization academic/campus workload without strict isolation -> Community
  if (STANDARDIZED_WORKLOAD_TYPES.has(workload.workloadType)) {
    return {
      recommendedModel: "Community",
      reason: `${workload.workloadType} serves common academic and institutional workflows shared across multiple departments or partner colleges, making a Community cloud ideal for shared compliance and pooled infrastructure costs.`,
      inputFactors: [
        "Must data remain on campus = No",
        `Workload type: ${workload.workloadType} (multi-department/institutional pattern)`,
        `Active users: ${workload.users.toLocaleString("en-IN")}`,
      ],
      advantages: [
        "Shared governance, academic compliance, and pooled operational costs",
        "Tailored templates and integrations across partner institutions",
      ],
      limitations: [
        "Slightly less global edge availability than hyperscale Public cloud",
        "Requires coordination on shared maintenance windows",
      ],
      alternativeModel: "Public",
      alternativeWhyNotSelected:
        "Public cloud lacks the shared institutional governance and pooled academic cost structure offered by a Community deployment.",
    };
  }

  // Rule 4: No campus restriction and no special isolation requirement -> Public
  return {
    recommendedModel: "Public",
    reason: `${workload.workloadName} has no campus data restriction and requires fast, elastic reach for ${workload.users.toLocaleString("en-IN")} users (peak ${peakTrafficRps} req/s). Public cloud provides instant scale-out and pay-as-you-go pricing.`,
    inputFactors: [
      "Must data remain on campus = No",
      `Workload type: ${workload.workloadType}`,
      `Peak traffic: ${peakTrafficRps} req/s`,
    ],
    advantages: [
      "Zero upfront hardware CapEx and pay-per-hour elastic scaling",
      "Fastest deployment and broadest managed PaaS/IaaS/SaaS ecosystem",
    ],
    limitations: [
      "Ongoing monthly OpEx can exceed on-premise over multi-year steady loads",
      "Data egress charges (₹5/GB) apply for high outbound traffic",
    ],
    alternativeModel: "Hybrid",
    alternativeWhyNotSelected:
      "Hybrid adds on-premise integration overhead when there is no campus-only data requirement.",
  };
}
