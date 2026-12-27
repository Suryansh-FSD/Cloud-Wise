import { ABES_RATE_CARD, ABES_SYSTEM_PARAMS } from "@/config/cloud-config";
import type { ElasticityHourPoint, ElasticityResult } from "./types";

export interface ElasticityOptions {
  scheduled?: boolean;
  instanceCapacityReqPerSec?: number;
  hourlyInstancePriceInr?: number;
}

/**
 * Simulates 24-hour elastic scaling with the official ABES 70% target
 * utilisation, minimum 1 instance, and 1-hour scale-up provisioning delay.
 *
 * A newly requested instance cannot serve traffic until the next hour.
 */
export function runElasticitySimulation(
  trafficCurve: readonly number[],
  options: ElasticityOptions = {},
): ElasticityResult {
  const instanceCapacityReqPerSec =
    options.instanceCapacityReqPerSec ?? ABES_RATE_CARD.paas.capacityReqPerSec;
  const hourlyInstancePriceInr =
    options.hourlyInstancePriceInr ?? ABES_RATE_CARD.paas.hourlyPriceInr;
  const effectiveCapacityReqPerSec =
    instanceCapacityReqPerSec * ABES_SYSTEM_PARAMS.TARGET_UTILISATION;

  const requiredPerHour = trafficCurve.map((rps) => {
    if (rps <= 0) return ABES_SYSTEM_PARAMS.MIN_INSTANCES;
    return Math.max(
      ABES_SYSTEM_PARAMS.MIN_INSTANCES,
      Math.ceil(rps / effectiveCapacityReqPerSec),
    );
  });

  const fixedPeakInstances = Math.max(...requiredPerHour);
  const peakTrafficRps = Math.max(...trafficCurve);

  // In steady state the preceding day supplies the midnight request.
  const delay = ABES_SYSTEM_PARAMS.SCALE_UP_DELAY_HOURS;
  const ready = requiredPerHour.map((need, h) => {
    const lagged =
      requiredPerHour[
        (h + trafficCurve.length - (delay % trafficCurve.length)) %
          trafficCurve.length
      ];
    return options.scheduled ? need : Math.min(need, lagged);
  });
  const hourly: ElasticityHourPoint[] = [];
  let totalElasticInstanceHours24h = 0;
  let totalRequiredInstanceHours24h = 0;
  let slaBreachHours24h = 0;
  let totalUnservedTrafficRps24h = 0;

  for (let hour = 0; hour < trafficCurve.length; hour++) {
    const trafficRps = trafficCurve[hour];
    const requiredInstances = requiredPerHour[hour];

    const availableInstances = ready[hour];
    const previous = ready[(hour + ready.length - 1) % ready.length];
    const provisionedInstances = options.scheduled
      ? requiredPerHour[(hour + delay) % ready.length]
      : requiredInstances;
    const scalingEvent: ElasticityHourPoint["scalingEvent"] =
      provisionedInstances > availableInstances
        ? "scale-up-requested"
        : availableInstances > previous
          ? "scaled-up"
          : availableInstances < previous
            ? "scaled-down"
            : "steady";
    const targetMiss = availableInstances < requiredInstances;
    const servedCapacityRps = Number(
      (availableInstances * instanceCapacityReqPerSec).toFixed(2),
    );
    const slaBreach = trafficRps > servedCapacityRps;
    const unservedTrafficRps = slaBreach
      ? Number(Math.max(0, trafficRps - servedCapacityRps).toFixed(2))
      : 0;

    if (slaBreach) {
      slaBreachHours24h += 1;
      totalUnservedTrafficRps24h += unservedTrafficRps;
    }

    totalElasticInstanceHours24h += availableInstances;
    totalRequiredInstanceHours24h += requiredInstances;

    hourly.push({
      hour,
      hourLabel: `${String(hour).padStart(2, "0")}:00`,
      trafficRps,
      requiredInstances,
      availableInstances,
      provisionedInstances,
      fixedPeakInstances,
      servedCapacityRps,
      unservedTrafficRps,
      slaBreach,
      targetMiss,
      scalingEvent,
      hourlyElasticCostInr: availableInstances * hourlyInstancePriceInr,
      hourlyFixedCostInr: fixedPeakInstances * hourlyInstancePriceInr,
    });
  }

  const totalFixedInstanceHours24h = fixedPeakInstances * trafficCurve.length;

  const fixedProvisioningMonthlyCostInr = Math.round(
    totalFixedInstanceHours24h *
      hourlyInstancePriceInr *
      ABES_SYSTEM_PARAMS.MONTHLY_DAYS,
  );
  const elasticProvisioningMonthlyCostInr = Math.round(
    totalElasticInstanceHours24h *
      hourlyInstancePriceInr *
      ABES_SYSTEM_PARAMS.MONTHLY_DAYS,
  );
  const monthlySavingsInr =
    fixedProvisioningMonthlyCostInr - elasticProvisioningMonthlyCostInr;
  const savingsPct =
    fixedProvisioningMonthlyCostInr > 0
      ? Number(
          ((monthlySavingsInr / fixedProvisioningMonthlyCostInr) * 100).toFixed(
            1,
          ),
        )
      : 0;

  // Over-provisioning waste % = ((total provisioned capacity - total required capacity) / total provisioned capacity) * 100
  const totalFixedCapacity =
    totalFixedInstanceHours24h * effectiveCapacityReqPerSec;
  const totalRequiredCapacity =
    totalRequiredInstanceHours24h * effectiveCapacityReqPerSec;
  const totalElasticCapacity =
    totalElasticInstanceHours24h * effectiveCapacityReqPerSec;

  const fixedOverProvisioningWastePct =
    totalFixedCapacity > 0
      ? Number(
          (
            ((totalFixedCapacity - totalRequiredCapacity) /
              totalFixedCapacity) *
            100
          ).toFixed(1),
        )
      : 0;

  const elasticOverProvisioningWastePct =
    totalElasticCapacity > 0
      ? Number(
          Math.max(
            0,
            ((totalElasticCapacity - totalRequiredCapacity) /
              totalElasticCapacity) *
              100,
          ).toFixed(1),
        )
      : 0;

  return {
    hourly,
    instanceCapacityReqPerSec,
    effectiveCapacityReqPerSec,
    hourlyInstancePriceInr,
    peakTrafficRps,
    fixedPeakInstances,
    totalRequiredInstanceHours24h,
    totalElasticInstanceHours24h,
    totalFixedInstanceHours24h,
    fixedProvisioningMonthlyCostInr,
    elasticProvisioningMonthlyCostInr,
    monthlySavingsInr,
    savingsPct,
    fixedOverProvisioningWastePct,
    elasticOverProvisioningWastePct,
    slaBreachHours24h,
    totalUnservedTrafficRps24h: Number(totalUnservedTrafficRps24h.toFixed(2)),
    assumptions: [
      `Instance capacity: ${instanceCapacityReqPerSec} req/s raw (${effectiveCapacityReqPerSec} req/s at ${ABES_SYSTEM_PARAMS.TARGET_UTILISATION * 100}% target utilisation), ₹${hourlyInstancePriceInr}/hour.`,
      `Minimum ${ABES_SYSTEM_PARAMS.MIN_INSTANCES} instance always running; scale-up delay: ${delay} h. Scale-down is immediate.`,
      options.scheduled
        ? "Perfect forecast, capacity requested in advance."
        : "Reactive, available hours billed. Midnight follows the preceding day.",
      "SLA breach means demand exceeds raw available capacity. Target misses are tracked separately.",
      `30-day monthly totals repeat the 24-hour traffic pattern ${ABES_SYSTEM_PARAMS.MONTHLY_DAYS} times (${ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hours).`,
      `Over-provisioning waste % = ((provisioned capacity - required capacity) / provisioned capacity) × 100.`,
    ],
  };
}
