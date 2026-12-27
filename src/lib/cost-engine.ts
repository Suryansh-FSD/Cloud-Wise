import {
  ABES_RATE_CARD,
  ABES_SYSTEM_PARAMS,
  type IaasVmSpec,
} from "@/config/cloud-config";
import type {
  CostComparisonResult,
  CostOptionBreakdown,
  WorkloadInput,
} from "./types";

/**
 * Selects the smallest IaaS VM size capable of handling peak demand at 70% target
 * utilisation with a single instance, or scales out with Large VMs when peak > 280 req/s.
 */
export function selectIaasVmForPeak(peakRps: number): {
  vm: IaasVmSpec;
  instances: number;
} {
  const orderedVms: IaasVmSpec[] = [
    ABES_RATE_CARD.iaasVms.small,
    ABES_RATE_CARD.iaasVms.medium,
    ABES_RATE_CARD.iaasVms.large,
  ];

  for (const vm of orderedVms) {
    if (peakRps <= vm.effectiveCapacityReqPerSec) {
      return {
        vm,
        instances: ABES_SYSTEM_PARAMS.MIN_INSTANCES,
      };
    }
  }

  const large = ABES_RATE_CARD.iaasVms.large;
  const instances = Math.max(
    ABES_SYSTEM_PARAMS.MIN_INSTANCES,
    Math.ceil(peakRps / large.effectiveCapacityReqPerSec)
  );
  return { vm: large, instances };
}

export function calculateRequiredInstances(
  requestsPerSecond: number,
  instanceCapacityReqPerSec: number
): number {
  if (requestsPerSecond <= 0) {
    return ABES_SYSTEM_PARAMS.MIN_INSTANCES;
  }
  const effectiveCapacity =
    instanceCapacityReqPerSec * ABES_SYSTEM_PARAMS.TARGET_UTILISATION;
  return Math.max(
    ABES_SYSTEM_PARAMS.MIN_INSTANCES,
    Math.ceil(requestsPerSecond / effectiveCapacity)
  );
}

export function calculateMonthlyCosts(
  workload: WorkloadInput
): CostComparisonResult {
  const peakTrafficRps = Math.max(...workload.trafficCurve);
  const storageInr = Math.round(
    workload.storageGb * ABES_RATE_CARD.storagePerGbMonthInr
  );
  const transferInr = Math.round(
    workload.dataOutGb * ABES_RATE_CARD.dataTransferOutPerGbInr
  );

  // 1 & 2. IaaS (On-Demand & Reserved)
  const { vm, instances: iaasInstances } = selectIaasVmForPeak(peakTrafficRps);
  const onDemandIaasCompute = Math.round(
    iaasInstances * vm.hourlyPriceInr * ABES_SYSTEM_PARAMS.MONTHLY_HOURS
  );
  const reservedIaasCompute = Math.round(
    iaasInstances *
      vm.hourlyPriceInr *
      ABES_SYSTEM_PARAMS.MONTHLY_HOURS *
      ABES_RATE_CARD.reservedIaasMultiplier
  );

  // 3. PaaS Fixed-Capacity Baseline
  const paasInstances = calculateRequiredInstances(
    peakTrafficRps,
    ABES_RATE_CARD.paas.capacityReqPerSec
  );
  const paasCompute = Math.round(
    paasInstances *
      ABES_RATE_CARD.paas.hourlyPriceInr *
      ABES_SYSTEM_PARAMS.MONTHLY_HOURS
  );

  // 4. SaaS
  const saasCompute = Math.round(
    workload.users * ABES_RATE_CARD.saas.monthlyPricePerUserInr
  );

  // 5. On-Premise (amortised over 36 months + monthly maintenance)
  const onPremServers = calculateRequiredInstances(
    peakTrafficRps,
    ABES_RATE_CARD.onPremise.capacityReqPerSec
  );
  const onPremMonthlyPerServer =
    ABES_RATE_CARD.onPremise.oneTimeCapexInr /
      ABES_SYSTEM_PARAMS.ON_PREM_AMORTISATION_MONTHS +
    ABES_RATE_CARD.onPremise.monthlyMaintenanceInr;
  const onPremCompute = Math.round(onPremServers * onPremMonthlyPerServer);

  const rawOptions: Omit<
    CostOptionBreakdown,
    "isCheapest" | "savingsVsMostExpensivePct"
  >[] = [
    {
      id: "on_demand_iaas",
      label: "On-Demand IaaS",
      serviceCategory: "IaaS",
      computeInr: onDemandIaasCompute,
      storageInr,
      transferInr,
      totalMonthlyInr: onDemandIaasCompute + storageInr + transferInr,
      instancesOrUnits: iaasInstances,
      unitLabel: `${vm.label} × ${iaasInstances}`,
      notes: `${iaasInstances} × ₹${vm.hourlyPriceInr}/hr × ${ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hrs`,
    },
    {
      id: "reserved_iaas",
      label: "Reserved IaaS (40% Off)",
      serviceCategory: "IaaS",
      computeInr: reservedIaasCompute,
      storageInr,
      transferInr,
      totalMonthlyInr: reservedIaasCompute + storageInr + transferInr,
      instancesOrUnits: iaasInstances,
      unitLabel: `${vm.label} × ${iaasInstances} (Reserved)`,
      notes: `${iaasInstances} × ₹${vm.hourlyPriceInr}/hr × ${ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hrs × 0.60`,
    },
    {
      id: "paas_fixed",
      label: "PaaS (Fixed Peak Baseline)",
      serviceCategory: "PaaS",
      computeInr: paasCompute,
      storageInr,
      transferInr,
      totalMonthlyInr: paasCompute + storageInr + transferInr,
      instancesOrUnits: paasInstances,
      unitLabel: `PaaS Instance × ${paasInstances}`,
      notes: `Fixed peak capacity (${paasInstances} × ₹${ABES_RATE_CARD.paas.hourlyPriceInr}/hr × ${ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hrs). See Elasticity Simulator for dynamic scaling savings.`,
    },
    {
      id: "saas",
      label: "SaaS (Per-User)",
      serviceCategory: "SaaS",
      computeInr: saasCompute,
      storageInr,
      transferInr,
      totalMonthlyInr: saasCompute + storageInr + transferInr,
      instancesOrUnits: workload.users,
      unitLabel: `${workload.users.toLocaleString("en-IN")} users`,
      notes: `₹${ABES_RATE_CARD.saas.monthlyPricePerUserInr}/user/mo + simulated storage (₹${storageInr.toLocaleString("en-IN")}) & egress (₹${transferInr.toLocaleString("en-IN")})`,
    },
    {
      id: "on_premise",
      label: "On-Premise (Amortised)",
      serviceCategory: "On-Premise",
      computeInr: onPremCompute,
      storageInr,
      transferInr,
      totalMonthlyInr: onPremCompute + storageInr + transferInr,
      instancesOrUnits: onPremServers,
      unitLabel: `On-Prem Server × ${onPremServers}`,
      notes: `${onPremServers} × ((₹2,40,000 / 36) + ₹3,000/mo) + simulated storage & egress charges`,
    },
  ];

  const totals = rawOptions.map((o) => o.totalMonthlyInr);
  const cheapestTotal = Math.min(...totals);
  const mostExpensiveTotal = Math.max(...totals);
  const cheapestOption =
    rawOptions.find((o) => o.totalMonthlyInr === cheapestTotal) ?? rawOptions[0];

  const options: CostOptionBreakdown[] = rawOptions.map((opt) => {
    const savingsPct =
      mostExpensiveTotal > 0
        ? Number(
            (
              ((mostExpensiveTotal - opt.totalMonthlyInr) / mostExpensiveTotal) *
              100
            ).toFixed(1)
          )
        : 0;
    return {
      ...opt,
      isCheapest: opt.id === cheapestOption.id,
      savingsVsMostExpensivePct: savingsPct,
    };
  });

  const maxSavingsInr = mostExpensiveTotal - cheapestTotal;
  const maxSavingsPct =
    mostExpensiveTotal > 0
      ? Number(((maxSavingsInr / mostExpensiveTotal) * 100).toFixed(1))
      : 0;

  return {
    options,
    cheapestOptionId: cheapestOption.id,
    cheapestOptionLabel: cheapestOption.label,
    cheapestMonthlyInr: cheapestTotal,
    mostExpensiveMonthlyInr: mostExpensiveTotal,
    maxSavingsInr,
    maxSavingsPct,
    selectedIaasVm: {
      size: vm.id,
      label: vm.label,
      hourlyPriceInr: vm.hourlyPriceInr,
      capacityReqPerSec: vm.capacityReqPerSec,
      effectiveCapacityReqPerSec: vm.effectiveCapacityReqPerSec,
      peakInstances: iaasInstances,
    },
    assumptions: [
      `Billing period: ${ABES_SYSTEM_PARAMS.MONTHLY_DAYS} days (${ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hours/month).`,
      `Target utilisation: ${(ABES_SYSTEM_PARAMS.TARGET_UTILISATION * 100).toFixed(0)}% (effective capacity = raw req/s × 0.70, minimum ${ABES_SYSTEM_PARAMS.MIN_INSTANCES} instance).`,
      `On-premise server hardware (₹2,40,000) is amortised linearly over ${ABES_SYSTEM_PARAMS.ON_PREM_AMORTISATION_MONTHS} months (₹6,666.67/mo) plus ₹3,000/mo maintenance per server.`,
      `Simulated storage (₹${ABES_RATE_CARD.storagePerGbMonthInr}/GB-month) and outbound data transfer (₹${ABES_RATE_CARD.dataTransferOutPerGbInr}/GB) are shown explicitly across all 5 options for apples-to-apples comparison.`,
    ],
    calculationExplanations: [
      `Peak traffic = ${peakTrafficRps} req/s. Smallest IaaS VM fit: ${vm.label} (${vm.capacityReqPerSec} req/s raw, ${vm.effectiveCapacityReqPerSec} req/s at 70% utilisation) → ${iaasInstances} instance(s).`,
      `PaaS fixed baseline = ceil(${peakTrafficRps} / ${ABES_RATE_CARD.paas.effectiveCapacityReqPerSec}) = ${paasInstances} instance(s) × ₹${ABES_RATE_CARD.paas.hourlyPriceInr}/hr × 720 hrs = ₹${paasCompute.toLocaleString("en-IN")}.`,
      `Storage = ${workload.storageGb} GB × ₹${ABES_RATE_CARD.storagePerGbMonthInr} = ₹${storageInr.toLocaleString("en-IN")}; Data Transfer Out = ${workload.dataOutGb} GB × ₹${ABES_RATE_CARD.dataTransferOutPerGbInr} = ₹${transferInr.toLocaleString("en-IN")}.`,
    ],
  };
}
