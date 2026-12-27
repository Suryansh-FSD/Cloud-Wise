import type { IaasVmSize, WorkloadType } from "@/config/cloud-config";

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";
export type DeploymentModel = "Public" | "Private" | "Hybrid" | "Community";

export interface WorkloadInput {
  workloadName: string;
  users: number;
  workloadType: WorkloadType;
  trafficCurve: number[];
  storageGb: number;
  dataOutGb: number;
  osControlRequired: boolean;
  campusDataRequired: boolean;
}

export interface ModelDecisionDetail<T extends string> {
  recommendedModel: T;
  reason: string;
  inputFactors: string[];
  advantages: string[];
  limitations: string[];
  alternativeModel: T;
  alternativeWhyNotSelected: string;
}

export interface RecommendationResult {
  serviceModel: ModelDecisionDetail<ServiceModel>;
  deploymentModel: ModelDecisionDetail<DeploymentModel>;
  peakTrafficRps: number;
  averageTrafficRps: number;
  minTrafficRps: number;
}

export type CostOptionId =
  "on_demand_iaas" | "reserved_iaas" | "paas_fixed" | "saas" | "on_premise";

export interface CostOptionBreakdown {
  id: CostOptionId;
  label: string;
  serviceCategory: ServiceModel | "On-Premise";
  computeInr: number;
  storageInr: number;
  transferInr: number;
  totalMonthlyInr: number;
  instancesOrUnits: number;
  unitLabel: string;
  notes: string;
  isCheapest: boolean;
  savingsVsMostExpensivePct: number;
}

export interface CostComparisonResult {
  options: CostOptionBreakdown[];
  cheapestOptionId: CostOptionId;
  cheapestOptionLabel: string;
  cheapestMonthlyInr: number;
  mostExpensiveMonthlyInr: number;
  maxSavingsInr: number;
  maxSavingsPct: number;
  selectedIaasVm: {
    size: IaasVmSize;
    label: string;
    hourlyPriceInr: number;
    capacityReqPerSec: number;
    effectiveCapacityReqPerSec: number;
    peakInstances: number;
  };
  assumptions: string[];
  calculationExplanations: string[];
}

export interface ElasticityHourPoint {
  hour: number;
  hourLabel: string;
  trafficRps: number;
  requiredInstances: number;
  availableInstances: number;
  provisionedInstances: number;
  fixedPeakInstances: number;
  servedCapacityRps: number;
  unservedTrafficRps: number;
  slaBreach: boolean;
  targetMiss: boolean;
  scalingEvent: "scale-up-requested" | "scaled-up" | "scaled-down" | "steady";
  hourlyElasticCostInr: number;
  hourlyFixedCostInr: number;
}

export interface ElasticityResult {
  hourly: ElasticityHourPoint[];
  instanceCapacityReqPerSec: number;
  effectiveCapacityReqPerSec: number;
  hourlyInstancePriceInr: number;
  peakTrafficRps: number;
  fixedPeakInstances: number;
  totalRequiredInstanceHours24h: number;
  totalElasticInstanceHours24h: number;
  totalFixedInstanceHours24h: number;
  fixedProvisioningMonthlyCostInr: number;
  elasticProvisioningMonthlyCostInr: number;
  monthlySavingsInr: number;
  savingsPct: number;
  fixedOverProvisioningWastePct: number;
  elasticOverProvisioningWastePct: number;
  slaBreachHours24h: number;
  totalUnservedTrafficRps24h: number;
  assumptions: string[];
}

export interface BreakEvenPoint {
  month: number;
  cloudCumulativeInr: number;
  onPremCumulativeInr: number;
}

export interface BreakEvenResult {
  breakEvenMonth: number | null;
  cloudMonthlyInr: number;
  cloudLabel: string;
  onPremUpfrontCapexInr: number;
  onPremMonthlyRecurringInr: number;
  onPremServersCount: number;
  horizonMonths: number;
  series: BreakEvenPoint[];
  summary: string;
}

export interface MixedPlanResult {
  vmSize: IaasVmSize;
  vmLabel: string;
  optimalReservedInstances: number;
  peakOnDemandInstances: number;
  totalHourlyReservedCost24h: number;
  totalHourlyOnDemandCost24h: number;
  monthlyMixedComputeInr: number;
  monthlyAllOnDemandComputeInr: number;
  monthlyAllReservedComputeInr: number;
  savingsVsAllOnDemandInr: number;
  savingsVsAllReservedInr: number;
  hourlyBreakdown: Array<{
    hour: number;
    requiredInstances: number;
    reservedInstances: number;
    onDemandInstances: number;
  }>;
}

export interface EstimateResponse {
  valid: true;
  workload: WorkloadInput;
  recommendation: RecommendationResult;
  costComparison: CostComparisonResult;
  elasticity: ElasticityResult;
  breakEven: BreakEvenResult;
  mixedPlan: MixedPlanResult;
}

export interface SavedScenarioDTO {
  editable: boolean;
  shareId: string | null;
  id: string;
  name: string;
  workloadName: string;
  users: number;
  workloadType: WorkloadType;
  trafficCurve: number[];
  storageGb: number;
  dataOutGb: number;
  osControlRequired: boolean;
  campusDataRequired: boolean;
  recommendation: RecommendationResult;
  costBreakdown: CostComparisonResult;
  elasticityResults: ElasticityResult;
  createdAt: string;
  updatedAt: string;
}
