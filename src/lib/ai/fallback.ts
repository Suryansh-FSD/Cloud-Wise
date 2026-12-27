import {
  WORKLOAD_TEMPLATES,
  type WorkloadType,
} from "@/config/cloud-config";
import type { EstimateResponse, WorkloadInput } from "@/lib/types";

export interface InferredFieldNote {
  field: string;
  value: string;
  assumption: string;
}

export interface WorkloadProposalResult {
  proposal: WorkloadInput;
  inferredFields: InferredFieldNote[];
  clarificationQuestions: string[];
  source: "groq-ai" | "deterministic-fallback";
  aiUsed: boolean;
  model?: string;
  notice: string;
}

export interface AssistantReply {
  answer: string;
  keyMetricsUsed: string[];
  optimizationSuggestions: string[];
  whatIfHint: string;
  source: "groq-ai" | "deterministic-fallback";
  aiUsed: boolean;
  model?: string;
  notice: string;
}

export function deterministicParseProposal(
  description: string,
  notice = "Rule-based fallback parser used (not live AI). Review assumptions before applying.",
): WorkloadProposalResult {
  const lower = description.toLowerCase();
  const inferredFields: InferredFieldNote[] = [];
  const clarificationQuestions: string[] = [];

  let workloadType: WorkloadType = "Custom Workload";
  if (lower.includes("erp") || lower.includes("attendance") || lower.includes("grading")) {
    workloadType = "College ERP";
  } else if (lower.includes("food") || lower.includes("delivery") || lower.includes("restaurant")) {
    workloadType = "Food Delivery";
  } else if (lower.includes("shop") || lower.includes("ecommerce") || lower.includes("e-commerce") || lower.includes("store")) {
    workloadType = "E-commerce";
  } else if (lower.includes("video") || lower.includes("stream") || lower.includes("media")) {
    workloadType = "Video Streaming";
  } else if (lower.includes("portal") || lower.includes("campus") || lower.includes("student")) {
    workloadType = "Campus Portal";
  }

  const template = WORKLOAD_TEMPLATES[workloadType];

  const userMatch = lower.match(/(\d[\d,]*)\s*(?:users?|students?|customers?)/);
  const users = userMatch
    ? Math.max(1, Math.min(1_000_000, Number(userMatch[1].replace(/,/g, ""))))
    : template.defaultUsers;
  if (!userMatch) {
    inferredFields.push({
      field: "users",
      value: `${users} users`,
      assumption: `Defaulted to ${workloadType} template user count because no user count was specified.`,
    });
    clarificationQuestions.push("How many monthly active users do you expect?");
  }

  const storageMatch = lower.match(/(\d[\d,]*)\s*(?:gb|tb)\s*(?:of\s*)?(?:storage|disk|data)?/);
  let storageGb = template.defaultStorageGb;
  if (storageMatch) {
    const raw = Number(storageMatch[1].replace(/,/g, ""));
    storageGb = storageMatch[0].includes("tb") ? raw * 1000 : raw;
  } else {
    inferredFields.push({
      field: "storageGb",
      value: `${storageGb} GB`,
      assumption: `Used ${workloadType} template storage baseline.`,
    });
    clarificationQuestions.push("Approximately how many GB of storage does the app need?");
  }

  const transferMatch = lower.match(/(\d[\d,]*)\s*(?:gb|tb)\s*(?:egress|transfer|bandwidth|out)/);
  let dataOutGb = template.defaultDataOutGb;
  if (transferMatch) {
    const raw = Number(transferMatch[1].replace(/,/g, ""));
    dataOutGb = transferMatch[0].includes("tb") ? raw * 1000 : raw;
  } else {
    inferredFields.push({
      field: "dataOutGb",
      value: `${dataOutGb} GB/mo`,
      assumption: `Used ${workloadType} template monthly egress baseline.`,
    });
  }

  const osMentioned =
    lower.includes("root") ||
    lower.includes("os control") ||
    lower.includes("kernel") ||
    lower.includes("ffmpeg") ||
    lower.includes("docker") ||
    lower.includes("custom vm");
  const osControlRequired = osMentioned || template.defaultOsControlRequired;
  if (!osMentioned) {
    inferredFields.push({
      field: "osControlRequired",
      value: osControlRequired ? "Yes" : "No",
      assumption: `Inferred from ${workloadType} template defaults.`,
    });
  }

  const campusMentioned =
    lower.includes("on campus") ||
    lower.includes("on-campus") ||
    lower.includes("campus only") ||
    lower.includes("campus-only") ||
    lower.includes("private") ||
    lower.includes("intranet");
  const campusDataRequired = campusMentioned || template.defaultCampusDataRequired;
  if (!campusMentioned) {
    inferredFields.push({
      field: "campusDataRequired",
      value: campusDataRequired ? "Yes" : "No",
      assumption: `Inferred from ${workloadType} template residency defaults.`,
    });
    clarificationQuestions.push("Must sensitive data remain strictly on campus?");
  }

  const peakMatch = lower.match(/(\d[\d,]*)\s*(?:req\/s|rps|requests)/);
  let trafficCurve = [...template.trafficCurve];
  if (peakMatch) {
    const desiredPeak = Math.max(10, Math.min(50_000, Number(peakMatch[1].replace(/,/g, ""))));
    const currentPeak = Math.max(...trafficCurve, 1);
    const scale = desiredPeak / currentPeak;
    trafficCurve = trafficCurve.map((v) => Math.max(1, Math.round(v * scale)));
  } else {
    inferredFields.push({
      field: "trafficCurve",
      value: `24h ${workloadType} curve (Peak ${Math.max(...trafficCurve)} req/s)`,
      assumption: `Scaled from ${workloadType} hourly traffic profile because no req/s peak was provided.`,
    });
  }

  const nameWords = description
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .join(" ");

  return {
    proposal: {
      workloadName: nameWords.length >= 2 ? nameWords : `${workloadType} App`,
      users,
      workloadType,
      trafficCurve,
      storageGb,
      dataOutGb,
      osControlRequired,
      campusDataRequired,
    },
    inferredFields,
    clarificationQuestions,
    source: "deterministic-fallback",
    aiUsed: false,
    notice,
  };
}

export function deterministicAssistantFallback(
  question: string,
  estimate: EstimateResponse,
  notice = "Rule-based deterministic summary (live AI unavailable). All figures come directly from the CloudWise engines.",
): AssistantReply {
  const { workload, recommendation, costComparison, elasticity, breakEven, mixedPlan } =
    estimate;
  const q = question.toLowerCase();

  let answer = `For ${workload.workloadName} (${workload.users.toLocaleString("en-IN")} users, peak ${recommendation.peakTrafficRps} req/s), CloudWise recommends ${recommendation.serviceModel.recommendedModel} on a ${recommendation.deploymentModel.recommendedModel} deployment. ${recommendation.serviceModel.reason} The lowest fixed monthly option is ${costComparison.cheapestOptionLabel} at ₹${costComparison.cheapestMonthlyInr.toLocaleString("en-IN")}/month.`;

  if (q.includes("scale") || q.includes("elastic") || q.includes("sla") || q.includes("breach")) {
    answer = `Under the 24-hour PaaS elasticity simulation (150 req/s per instance, 70% target = 105 req/s effective, +1 instance/hr scale-up delay), elastic scaling costs ₹${elasticity.elasticProvisioningMonthlyCostInr.toLocaleString("en-IN")}/mo vs ₹${elasticity.fixedProvisioningMonthlyCostInr.toLocaleString("en-IN")}/mo for ${elasticity.fixedPeakInstances} fixed peak instances — saving ₹${elasticity.monthlySavingsInr.toLocaleString("en-IN")}/mo (${elasticity.savingsPct}%), with ${elasticity.slaBreachHours24h} physical SLA breach hour(s) per day.`;
  } else if (q.includes("break") || q.includes("on-prem") || q.includes("premise")) {
    answer = breakEven.breakEvenMonth
      ? `On-Premise (₹2,40,000 server + ₹3,000/mo maintenance) breaks even against ${breakEven.cloudLabel} at Month ${breakEven.breakEvenMonth}.`
      : `On-Premise does not break even within 48 months against ${breakEven.cloudLabel} (${breakEven.summary}).`;
  }

  return {
    answer,
    keyMetricsUsed: [
      `Recommended: ${recommendation.serviceModel.recommendedModel} • ${recommendation.deploymentModel.recommendedModel}`,
      `Cheapest Fixed: ${costComparison.cheapestOptionLabel} (₹${costComparison.cheapestMonthlyInr.toLocaleString("en-IN")}/mo)`,
      `Elastic Savings: ₹${elasticity.monthlySavingsInr.toLocaleString("en-IN")}/mo (${elasticity.slaBreachHours24h} SLA breach hrs/day)`,
      `Mixed IaaS Plan: ${mixedPlan.optimalReservedInstances} Reserved + up to ${mixedPlan.peakOnDemandInstances} On-Demand (₹${mixedPlan.monthlyMixedComputeInr.toLocaleString("en-IN")}/mo compute)`,
    ],
    optimizationSuggestions: [
      `Consider Reserved IaaS (40% discount) for steady baseline load: ₹${mixedPlan.monthlyMixedComputeInr.toLocaleString("en-IN")}/mo mixed compute plan.`,
      elasticity.slaBreachHours24h > 0
        ? `Test a 1-hour pre-scaling schedule in the Simulator to eliminate ${elasticity.slaBreachHours24h} daily SLA breach hour(s).`
        : "Current reactive scaling avoids physical SLA breaches at baseline traffic.",
    ],
    whatIfHint:
      "Adjust the Traffic Surge Multiplier in the Elasticity Simulator or edit hourly traffic in Configure Workload to test peak spikes.",
    source: "deterministic-fallback",
    aiUsed: false,
    notice,
  };
}
