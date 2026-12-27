import { calculateBreakEvenAnalysis } from "./breakeven";
import { calculateMonthlyCosts } from "./cost-engine";
import { runElasticitySimulation } from "./elasticity";
import { optimizeMixedIaasPlan } from "./mixed-optimizer";
import { recommendCloudModels } from "./recommendation";
import type { EstimateResponse, WorkloadInput } from "./types";

export function evaluateWorkload(workload: WorkloadInput): EstimateResponse {
  const recommendation = recommendCloudModels(workload);
  const costComparison = calculateMonthlyCosts(workload);
  const elasticity = runElasticitySimulation(workload.trafficCurve);
  const breakEven = calculateBreakEvenAnalysis(workload, costComparison);
  const mixedPlan = optimizeMixedIaasPlan(workload.trafficCurve);

  return {
    valid: true,
    workload,
    recommendation,
    costComparison,
    elasticity,
    breakEven,
    mixedPlan,
  };
}
