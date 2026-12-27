import { ABES_RATE_CARD, ABES_SYSTEM_PARAMS } from "@/config/cloud-config";
import type { ElasticityHourPoint, ElasticityResult } from "./types";

export interface ElasticityOptions {
  scheduled?: boolean;
  instanceCapacityReqPerSec?: number;
  hourlyInstancePriceInr?: number;
}

/**
 * Simulates 24-hour elastic scaling with the official ABES 70% target
 * utilisation, minimum 1 instance, 1-hour scale-up provisioning delay,
 * and one-instance-at-a-time PaaS scale-up.
 *
 * Reactive mode:
 * - Scales up by at most +1 instance per hour after a 1-hour provisioning delay.
 * - Scales down immediately when required instances drop below available.
 * - Runs a 24-hour warm-up pass so midnight (00:00) continues from 23:00.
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
  const delay = ABES_SYSTEM_PARAMS.SCALE_UP_DELAY_HOURS;

  // Compute reactive availability: +1 instance at a time after 1-hour delay,
  // immediate scale-down, converged across midnight via a 24h warm-up pass.
  const n = trafficCurve.length;
  const availableArr = new Array<number>(n).fill(ABES_SYSTEM_PARAMS.MIN_INSTANCES);
  const provisionedArr = new Array<number>(n).fill(ABES_SYSTEM_PARAMS.MIN_INSTANCES);
  const eventArr = new Array<ElasticityHourPoint["scalingEvent"]>(n).fill("steady");

  if (options.scheduled) {
    for (let h = 0; h < n; h++) {
      const need = requiredPerHour[h];
      const prev = requiredPerHour[(h + n - 1) % n];
      const next = requiredPerHour[(h + delay) % n];
      availableArr[h] = need;
      provisionedArr[h] = next;
      eventArr[h] =
        next > need
          ? "scale-up-requested"
          : need > prev
            ? "scaled-up"
            : need < prev
              ? "scaled-down"
              : "steady";
    }
  } else {
    let available = requiredPerHour[n - 1];
    let pendingAdd = false;

    for (let pass = 0; pass < 2; pass++) {
      for (let h = 0; h < n; h++) {
        const prevAvailable = available;
        const need = requiredPerHour[h];
        let arrived = false;

        if (pendingAdd) {
          available += 1;
          pendingAdd = false;
          arrived = true;
        }

        let scaledDown = false;
        if (need < available) {
          available = need;
          scaledDown = true;
        }

        let requested = false;
        let provisioned = available;
        if (need > available) {
          pendingAdd = true;
          provisioned = available + 1;
          requested = true;
        }

        if (pass === 1) {
          availableArr[h] = available;
          provisionedArr[h] = provisioned;
          eventArr[h] = requested
            ? "scale-up-requested"
            : scaledDown && available < prevAvailable
              ? "scaled-down"
              : arrived && available > prevAvailable
                ? "scaled-up"
                : "steady";
        }
      }
    }
  }

  const hourly: ElasticityHourPoint[] = [];
  let totalElasticInstanceHours24h = 0;
  let totalRequiredInstanceHours24h = 0;
  let slaBreachHours24h = 0;
  let totalUnservedTrafficRps24h = 0;

  for (let hour = 0; hour < n; hour++) {
    const trafficRps = trafficCurve[hour];
    const requiredInstances = requiredPerHour[hour];
    const availableInstances = availableArr[hour];
    const provisionedInstances = provisionedArr[hour];
    const scalingEvent = eventArr[hour];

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

  const totalFixedInstanceHours24h = fixedPeakInstances * n;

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
      `Minimum ${ABES_SYSTEM_PARAMS.MIN_INSTANCES} instance always running; PaaS scales up by 1 instance at a time with a ${delay}-hour provisioning delay. Scale-down is immediate.`,
      options.scheduled
        ? "Theoretical benchmark (ideal forecast): requests capacity in advance without the +1 instance/hour constraint."
        : "Reactive mode: available hours billed; 00:00 continues from 23:00 across midnight.",
      "SLA breach means demand exceeds raw available capacity. Target utilisation misses (above 70%) are tracked separately.",
      `30-day monthly totals repeat the 24-hour traffic pattern ${ABES_SYSTEM_PARAMS.MONTHLY_DAYS} times (${ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hours).`,
      `Over-provisioning waste % = ((provisioned capacity - required capacity) / provisioned capacity) × 100.`,
    ],
  };
}
