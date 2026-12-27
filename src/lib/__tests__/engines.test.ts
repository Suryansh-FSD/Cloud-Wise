import { describe, expect, it } from "vitest";
import {
  ABES_SYSTEM_PARAMS,
  WORKLOAD_TEMPLATES,
  WORKLOAD_TYPES,
} from "@/config/cloud-config";
import { calculateBreakEvenAnalysis } from "@/lib/breakeven";
import {
  calculateMonthlyCosts,
  calculateRequiredInstances,
  selectIaasVmForPeak,
} from "@/lib/cost-engine";
import { runElasticitySimulation } from "@/lib/elasticity";
import { evaluateWorkload } from "@/lib/estimate";
import { optimizeMixedIaasPlan } from "@/lib/mixed-optimizer";
import { recommendCloudModels } from "@/lib/recommendation";
import type { WorkloadInput } from "@/lib/types";
import { validateWorkloadInput } from "@/lib/validation";

function makeWorkload(overrides: Partial<WorkloadInput> = {}): WorkloadInput {
  return {
    workloadName: "Test Workload",
    users: 500,
    workloadType: "Custom Workload",
    trafficCurve: Array(24).fill(70),
    storageGb: 100,
    dataOutGb: 50,
    osControlRequired: false,
    campusDataRequired: false,
    ...overrides,
  };
}

describe("Central ABES Configuration & Templates", () => {
  it("matches official ABES system parameters", () => {
    expect(ABES_SYSTEM_PARAMS.TARGET_UTILISATION).toBe(0.7);
    expect(ABES_SYSTEM_PARAMS.MIN_INSTANCES).toBe(1);
    expect(ABES_SYSTEM_PARAMS.SCALE_UP_DELAY_HOURS).toBe(1);
    expect(ABES_SYSTEM_PARAMS.MONTHLY_HOURS).toBe(720);
    expect(ABES_SYSTEM_PARAMS.MONTHLY_DAYS).toBe(30);
    expect(ABES_SYSTEM_PARAMS.ON_PREM_AMORTISATION_MONTHS).toBe(36);
  });

  it("provides 24 non-negative hourly values for every workload template", () => {
    for (const type of WORKLOAD_TYPES) {
      const tpl = WORKLOAD_TEMPLATES[type];
      expect(tpl.trafficCurve).toHaveLength(24);
      for (const val of tpl.trafficCurve) {
        expect(val).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe("Workload Input Validation", () => {
  it("accepts a valid workload input", () => {
    const res = validateWorkloadInput(makeWorkload());
    expect(res.success).toBe(true);
  });

  it("rejects traffic curves with fewer or more than 24 values", () => {
    const shortRes = validateWorkloadInput(
      makeWorkload({ trafficCurve: Array(23).fill(50) }),
    );
    expect(shortRes.success).toBe(false);

    const longRes = validateWorkloadInput(
      makeWorkload({ trafficCurve: Array(25).fill(50) }),
    );
    expect(longRes.success).toBe(false);
  });

  it("rejects negative traffic, storage, transfer, and invalid users", () => {
    const negTraffic = validateWorkloadInput(
      makeWorkload({ trafficCurve: [-1, ...Array(23).fill(10)] }),
    );
    expect(negTraffic.success).toBe(false);

    const zeroUsers = validateWorkloadInput(makeWorkload({ users: 0 }));
    expect(zeroUsers.success).toBe(false);

    const negStorage = validateWorkloadInput(makeWorkload({ storageGb: -5 }));
    expect(negStorage.success).toBe(false);

    const negTransfer = validateWorkloadInput(makeWorkload({ dataOutGb: -10 }));
    expect(negTransfer.success).toBe(false);
  });
});

describe("Cost Comparison Engine", () => {
  it("enforces 70% target utilisation and minimum 1 instance", () => {
    expect(calculateRequiredInstances(0, 100)).toBe(1);
    expect(calculateRequiredInstances(70, 100)).toBe(1);
    expect(calculateRequiredInstances(71, 100)).toBe(2);
    expect(calculateRequiredInstances(105, 150)).toBe(1);
    expect(calculateRequiredInstances(106, 150)).toBe(2);
  });

  it("selects smallest IaaS VM capable of meeting peak at 70% utilisation", () => {
    expect(selectIaasVmForPeak(70).vm.id).toBe("small");
    expect(selectIaasVmForPeak(70).instances).toBe(1);

    expect(selectIaasVmForPeak(140).vm.id).toBe("medium");
    expect(selectIaasVmForPeak(140).instances).toBe(1);

    expect(selectIaasVmForPeak(280).vm.id).toBe("large");
    expect(selectIaasVmForPeak(280).instances).toBe(1);

    expect(selectIaasVmForPeak(560).vm.id).toBe("large");
    expect(selectIaasVmForPeak(560).instances).toBe(2);
  });

  it("computes exact ABES monthly costs for all 5 options", () => {
    const workload = makeWorkload({
      users: 100,
      trafficCurve: Array(24).fill(70), // 1 Small IaaS (₹4/hr), 1 PaaS (₹6/hr), 1 On-prem server
      storageGb: 50, // 50 * 2 = 100
      dataOutGb: 20, // 20 * 5 = 100
    });

    const costs = calculateMonthlyCosts(workload);
    const byId = Object.fromEntries(costs.options.map((o) => [o.id, o]));

    // On-Demand IaaS: 1 * 4 * 720 = 2880 + 100 + 100 = 3080
    expect(byId.on_demand_iaas.computeInr).toBe(2880);
    expect(byId.on_demand_iaas.storageInr).toBe(100);
    expect(byId.on_demand_iaas.transferInr).toBe(100);
    expect(byId.on_demand_iaas.totalMonthlyInr).toBe(3080);

    // Reserved IaaS: 2880 * 0.60 = 1728 + 200 = 1928
    expect(byId.reserved_iaas.computeInr).toBe(1728);
    expect(byId.reserved_iaas.totalMonthlyInr).toBe(1928);

    // PaaS: 1 * 6 * 720 = 4320 + 200 = 4520
    expect(byId.paas_fixed.computeInr).toBe(4320);
    expect(byId.paas_fixed.totalMonthlyInr).toBe(4520);

    // SaaS: 100 * 150 = 15000 + 200 = 15200
    expect(byId.saas.computeInr).toBe(15000);
    expect(byId.saas.totalMonthlyInr).toBe(15200);

    // On-Premise: (240000 / 36) + 3000 = 9666.67 -> 9667 + 200 = 9867
    expect(byId.on_premise.computeInr).toBe(9667);
    expect(byId.on_premise.totalMonthlyInr).toBe(9867);

    expect(costs.cheapestOptionId).toBe("reserved_iaas");
  });
});

describe("Deterministic Recommendation Engine", () => {
  it("recommends IaaS when OS-level control is required", () => {
    const rec = recommendCloudModels(
      makeWorkload({ osControlRequired: true, campusDataRequired: false }),
    );
    expect(rec.serviceModel.recommendedModel).toBe("IaaS");
    expect(rec.deploymentModel.recommendedModel).toBe("Public");
  });

  it("recommends SaaS for standardized low-user campus workloads without OS control", () => {
    const rec = recommendCloudModels(
      makeWorkload({
        workloadType: "Campus Portal",
        users: 50,
        trafficCurve: Array(24).fill(60),
        osControlRequired: false,
        campusDataRequired: false,
      }),
    );
    expect(rec.serviceModel.recommendedModel).toBe("SaaS");
    expect(rec.deploymentModel.recommendedModel).toBe("Community");
  });

  it("recommends PaaS for custom non-OS workloads", () => {
    const rec = recommendCloudModels(
      makeWorkload({
        workloadType: "Food Delivery",
        users: 850,
        osControlRequired: false,
        campusDataRequired: false,
      }),
    );
    expect(rec.serviceModel.recommendedModel).toBe("PaaS");
    expect(rec.deploymentModel.recommendedModel).toBe("Public");
  });

  it("recommends Private for campus-only internal workloads and Hybrid for campus + high burst", () => {
    const priv = recommendCloudModels(
      makeWorkload({
        workloadType: "College ERP",
        campusDataRequired: true,
        trafficCurve: Array(24).fill(100),
        dataOutGb: 100,
      }),
    );
    expect(priv.deploymentModel.recommendedModel).toBe("Private");

    const hyb = recommendCloudModels(
      makeWorkload({
        workloadType: "E-commerce",
        campusDataRequired: true,
        trafficCurve: Array(24).fill(350),
        dataOutGb: 600,
      }),
    );
    expect(hyb.deploymentModel.recommendedModel).toBe("Hybrid");
  });
});

describe("Elasticity Simulator (1-hour scale-up delay & SLA breaches)", () => {
  it("handles zero traffic by keeping minimum 1 instance and 0 SLA breaches", () => {
    const sim = runElasticitySimulation(Array(24).fill(0));
    expect(sim.fixedPeakInstances).toBe(1);
    expect(sim.totalElasticInstanceHours24h).toBe(24);
    expect(sim.slaBreachHours24h).toBe(0);
    expect(sim.monthlySavingsInr).toBe(0);
  });

  it("detects SLA breach on sudden traffic spike due to 1-hour scale-up delay", () => {
    // PaaS effective capacity = 105 req/s.
    // Hours 0..4 = 50 req/s (1 instance), Hour 5 = 300 req/s (needs 3 instances)
    // At Hour 5, available = 1, required = 3 -> SLA breach! Scale-up requested for Hour 6.
    // At Hour 6, available = 3 -> no breach!
    const curve = Array(24).fill(50);
    curve[5] = 300;
    curve[6] = 300;

    const sim = runElasticitySimulation(curve);
    expect(sim.hourly[5].requiredInstances).toBe(3);
    expect(sim.hourly[5].availableInstances).toBe(1);
    expect(sim.hourly[5].slaBreach).toBe(true);
    expect(sim.hourly[5].scalingEvent).toBe("scale-up-requested");

    expect(sim.hourly[6].availableInstances).toBe(3);
    expect(sim.hourly[6].slaBreach).toBe(false);
    expect(sim.hourly[6].scalingEvent).toBe("scaled-up");

    expect(sim.slaBreachHours24h).toBe(1);
    expect(sim.monthlySavingsInr).toBeGreaterThan(0);
    expect(sim.fixedOverProvisioningWastePct).toBeGreaterThan(0);
  });
});

describe("Bonus Engines & Full Estimate Pipeline", () => {
  it("computes break-even month and mixed reserved/on-demand plan", () => {
    const workload = makeWorkload({
      workloadType: "E-commerce",
      users: 1000,
      trafficCurve: WORKLOAD_TEMPLATES["E-commerce"].trafficCurve as number[],
      storageGb: 400,
      dataOutGb: 650,
    });
    const full = evaluateWorkload(workload);
    expect(full.valid).toBe(true);
    expect(full.breakEven.series).toHaveLength(49); // Month 0..48
    expect(full.mixedPlan.monthlyMixedComputeInr).toBeLessThanOrEqual(
      full.mixedPlan.monthlyAllOnDemandComputeInr,
    );

    const be = calculateBreakEvenAnalysis(workload, full.costComparison);
    expect(be.onPremUpfrontCapexInr).toBeGreaterThan(0);

    const mixed = optimizeMixedIaasPlan(workload.trafficCurve);
    expect(mixed.optimalReservedInstances).toBeGreaterThanOrEqual(0);
    for (const h of mixed.hourlyBreakdown) {
      expect(h.reservedInstances + h.onDemandInstances).toBeGreaterThanOrEqual(
        h.requiredInstances,
      );
    }
  });

  it("selects 100% reserved for flat high load and mixed for spiky load", () => {
    const flatCurve = Array(24).fill(500); // 2 Large VMs every hour
    const flatMixed = optimizeMixedIaasPlan(flatCurve);
    expect(flatMixed.optimalReservedInstances).toBe(2);
    expect(flatMixed.peakOnDemandInstances).toBe(0);
    expect(flatMixed.monthlyMixedComputeInr).toBe(
      flatMixed.monthlyAllReservedComputeInr,
    );

    // 22 hours at 100 req/s (1 Large VM) and 2 hours at 500 req/s (2 Large VMs)
    const spikyCurve = Array(24).fill(100);
    spikyCurve[12] = 500;
    spikyCurve[13] = 500;
    const spikyMixed = optimizeMixedIaasPlan(spikyCurve);
    expect(spikyMixed.optimalReservedInstances).toBe(1);
    expect(spikyMixed.peakOnDemandInstances).toBe(1);
    expect(spikyMixed.monthlyMixedComputeInr).toBeLessThan(
      spikyMixed.monthlyAllOnDemandComputeInr,
    );
    expect(spikyMixed.monthlyMixedComputeInr).toBeLessThan(
      spikyMixed.monthlyAllReservedComputeInr,
    );
  });
});

describe("Capacity planning", () => {
  it("uses the previous evening for midnight capacity", () => {
    const curve = Array(24).fill(300);
    expect(runElasticitySimulation(curve).slaBreachHours24h).toBe(0);
  });
  it("separates utilisation headroom from actual shortfalls", () => {
    const curve = Array(24).fill(10);
    curve[5] = 106;
    const point = runElasticitySimulation(curve).hourly[5];
    expect(point.targetMiss).toBe(true);
    expect(point.slaBreach).toBe(false);
    expect(point.unservedTrafficRps).toBe(0);
  });
  it("prices a scheduled instance before an isolated result-day surge", () => {
    const curve = Array(24).fill(10);
    curve[10] = 300;
    const now = runElasticitySimulation(curve);
    const early = runElasticitySimulation(curve, { scheduled: true });
    expect(now.hourly[10].unservedTrafficRps).toBe(150);
    expect(early.slaBreachHours24h).toBe(0);
    expect(
      early.elasticProvisioningMonthlyCostInr -
        now.elasticProvisioningMonthlyCostInr,
    ).toBe(360);
  });
});
