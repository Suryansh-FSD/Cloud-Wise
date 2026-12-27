import { ABES_RATE_CARD, ABES_SYSTEM_PARAMS } from "@/config/cloud-config";
import { selectIaasVmForPeak } from "./cost-engine";
import type { MixedPlanResult } from "./types";

/**
 * Bonus B: Mixed Reserved + On-Demand IaaS Optimizer
 *
 * The objective is linear between distinct hourly counts. Check those endpoints
 * and pairs them with On-Demand instances for any remaining hourly demand,
 * returning the cheapest valid combination.
 */
export function optimizeMixedIaasPlan(
  trafficCurve: readonly number[],
): MixedPlanResult {
  const peakTrafficRps = Math.max(...trafficCurve);
  const { vm } = selectIaasVmForPeak(peakTrafficRps);

  const requiredPerHour = trafficCurve.map((rps) => {
    if (rps <= 0) return ABES_SYSTEM_PARAMS.MIN_INSTANCES;
    return Math.max(
      ABES_SYSTEM_PARAMS.MIN_INSTANCES,
      Math.ceil(rps / vm.effectiveCapacityReqPerSec),
    );
  });

  const maxInstances = Math.max(...requiredPerHour);
  const reservedHourlyPrice =
    vm.hourlyPriceInr * ABES_RATE_CARD.reservedIaasMultiplier;
  const onDemandHourlyPrice = vm.hourlyPriceInr;

  let bestReserved = 0;
  let bestDailyCost = Number.POSITIVE_INFINITY;

  for (const r of [...new Set([0, ...requiredPerHour])].sort((a, b) => a - b)) {
    let dailyCost = 0;
    for (const req of requiredPerHour) {
      const onDemandNeeded = Math.max(0, req - r);
      dailyCost +=
        r * reservedHourlyPrice + onDemandNeeded * onDemandHourlyPrice;
    }
    if (dailyCost < bestDailyCost) {
      bestDailyCost = dailyCost;
      bestReserved = r;
    }
  }

  const hourlyBreakdown = requiredPerHour.map((req, hour) => ({
    hour,
    requiredInstances: req,
    reservedInstances: bestReserved,
    onDemandInstances: Math.max(0, req - bestReserved),
  }));

  const totalHourlyReservedCost24h = Number(
    (bestReserved * reservedHourlyPrice * trafficCurve.length).toFixed(2),
  );
  const totalHourlyOnDemandCost24h = Number(
    hourlyBreakdown
      .reduce((acc, h) => acc + h.onDemandInstances * onDemandHourlyPrice, 0)
      .toFixed(2),
  );

  const monthlyMixedComputeInr = Math.round(
    bestDailyCost * ABES_SYSTEM_PARAMS.MONTHLY_DAYS,
  );
  const monthlyAllOnDemandComputeInr = Math.round(
    maxInstances * onDemandHourlyPrice * ABES_SYSTEM_PARAMS.MONTHLY_HOURS,
  );
  const monthlyAllReservedComputeInr = Math.round(
    maxInstances * reservedHourlyPrice * ABES_SYSTEM_PARAMS.MONTHLY_HOURS,
  );

  return {
    vmSize: vm.id,
    vmLabel: vm.label,
    optimalReservedInstances: bestReserved,
    peakOnDemandInstances: Math.max(0, maxInstances - bestReserved),
    totalHourlyReservedCost24h,
    totalHourlyOnDemandCost24h,
    monthlyMixedComputeInr,
    monthlyAllOnDemandComputeInr,
    monthlyAllReservedComputeInr,
    savingsVsAllOnDemandInr:
      monthlyAllOnDemandComputeInr - monthlyMixedComputeInr,
    savingsVsAllReservedInr:
      monthlyAllReservedComputeInr - monthlyMixedComputeInr,
    hourlyBreakdown,
  };
}
