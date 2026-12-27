import { ABES_RATE_CARD, ABES_SYSTEM_PARAMS } from "@/config/cloud-config";
import type {
  BreakEvenPoint,
  BreakEvenResult,
  CostComparisonResult,
  WorkloadInput,
} from "./types";

/**
 * Bonus A: Break-Even Analysis comparing cumulative cloud cost vs
 * cumulative on-premise cost (upfront hardware CapEx + monthly maintenance +
 * simulated storage & transfer).
 */
export function calculateBreakEvenAnalysis(
  workload: WorkloadInput,
  costComparison: CostComparisonResult,
  horizonMonths = 48
): BreakEvenResult {
  const cloudOptions = costComparison.options.filter(
    (o) => o.id !== "on_premise"
  );
  const bestCloud = cloudOptions.reduce((best, curr) =>
    curr.totalMonthlyInr < best.totalMonthlyInr ? curr : best
  );

  const onPremOption = costComparison.options.find(
    (o) => o.id === "on_premise"
  );
  const onPremServersCount = onPremOption?.instancesOrUnits ?? 1;

  const onPremUpfrontCapexInr =
    onPremServersCount * ABES_RATE_CARD.onPremise.oneTimeCapexInr;
  const storageInr = Math.round(
    workload.storageGb * ABES_RATE_CARD.storagePerGbMonthInr
  );
  const transferInr = Math.round(
    workload.dataOutGb * ABES_RATE_CARD.dataTransferOutPerGbInr
  );
  const onPremMonthlyRecurringInr =
    onPremServersCount * ABES_RATE_CARD.onPremise.monthlyMaintenanceInr +
    storageInr +
    transferInr;

  const series: BreakEvenPoint[] = [];
  let breakEvenMonth: number | null = null;

  for (let month = 0; month <= horizonMonths; month++) {
    const cloudCumulativeInr = month * bestCloud.totalMonthlyInr;
    const onPremCumulativeInr =
      onPremUpfrontCapexInr + month * onPremMonthlyRecurringInr;

    if (
      month > 0 &&
      breakEvenMonth === null &&
      onPremCumulativeInr <= cloudCumulativeInr
    ) {
      breakEvenMonth = month;
    }

    series.push({
      month,
      cloudCumulativeInr,
      onPremCumulativeInr,
    });
  }

  const summary =
    breakEvenMonth !== null
      ? `On-premise (${onPremServersCount} server${onPremServersCount > 1 ? "s" : ""}) breaks even against ${bestCloud.label} at Month ${breakEvenMonth} (within the ${ABES_SYSTEM_PARAMS.ON_PREM_AMORTISATION_MONTHS}-month hardware lifecycle if ≤ 36).`
      : `On-premise does not break even against ${bestCloud.label} within ${horizonMonths} months because monthly cloud OpEx (₹${bestCloud.totalMonthlyInr.toLocaleString("en-IN")}/mo) is close to or below on-premise recurring maintenance & egress (₹${onPremMonthlyRecurringInr.toLocaleString("en-IN")}/mo).`;

  return {
    breakEvenMonth,
    cloudMonthlyInr: bestCloud.totalMonthlyInr,
    cloudLabel: bestCloud.label,
    onPremUpfrontCapexInr,
    onPremMonthlyRecurringInr,
    onPremServersCount,
    horizonMonths,
    series,
    summary,
  };
}
