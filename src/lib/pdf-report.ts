import type { EstimateResponse } from "./types";

export async function downloadScenarioPdf(
  estimate: EstimateResponse,
  scenarioTitle?: string,
) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const title = scenarioTitle || estimate.workload.workloadName;
  let y = 48;

  const line = (
    text: string,
    size = 10,
    bold = false,
    color = [30, 41, 59],
  ) => {
    if (y > 760) {
      doc.addPage();
      y = 48;
    }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const wrapped = doc.splitTextToSize(text.replaceAll("₹", "INR "), 500);
    doc.text(wrapped, 48, y);
    y += wrapped.length * (size + 4) + 4;
  };

  line(
    "CloudWise — ABES Cloud Infrastructure & Cost Report",
    16,
    true,
    [15, 23, 42],
  );
  line(`Scenario: ${title}`, 12, true, [37, 99, 235]);
  line(
    `Workload Type: ${estimate.workload.workloadType} | Users: ${estimate.workload.users.toLocaleString("en-IN")} | Storage: ${estimate.workload.storageGb} GB | Egress: ${estimate.workload.dataOutGb} GB`,
    10,
  );
  line(
    `OS Control: ${estimate.workload.osControlRequired ? "Yes" : "No"} | Campus-Only Data: ${estimate.workload.campusDataRequired ? "Yes" : "No"}`,
    10,
  );
  y += 6;

  line("1. Cloud Recommendation", 13, true, [15, 23, 42]);
  line(
    `Service Model: ${estimate.recommendation.serviceModel.recommendedModel} — ${estimate.recommendation.serviceModel.reason}`,
    10,
  );
  line(
    `Deployment Model: ${estimate.recommendation.deploymentModel.recommendedModel} — ${estimate.recommendation.deploymentModel.reason}`,
    10,
  );
  y += 6;

  line(
    "2. Monthly Cost Comparison (30 Days / 720 Hours)",
    13,
    true,
    [15, 23, 42],
  );
  for (const opt of estimate.costComparison.options) {
    line(
      `• ${opt.label}: INR ${opt.totalMonthlyInr.toLocaleString("en-IN")}/mo (Compute: ${opt.computeInr.toLocaleString("en-IN")}, Storage: ${opt.storageInr.toLocaleString("en-IN")}, Transfer: ${opt.transferInr.toLocaleString("en-IN")})${opt.isCheapest ? " [CHEAPEST]" : ""}`,
      9.5,
    );
  }
  y += 6;

  line(
    "3. 24-Hour Elasticity Simulation (1-Hour Scale-Up Delay)",
    13,
    true,
    [15, 23, 42],
  );
  line(
    `Fixed Peak Instances: ${estimate.elasticity.fixedPeakInstances} | Fixed Monthly Compute: INR ${estimate.elasticity.fixedProvisioningMonthlyCostInr.toLocaleString("en-IN")}`,
    10,
  );
  line(
    `Elastic Monthly Compute: INR ${estimate.elasticity.elasticProvisioningMonthlyCostInr.toLocaleString("en-IN")} | Monthly Savings: INR ${estimate.elasticity.monthlySavingsInr.toLocaleString("en-IN")} (${estimate.elasticity.savingsPct}%)`,
    10,
  );
  line(
    `Fixed Over-Provisioning Waste: ${estimate.elasticity.fixedOverProvisioningWastePct}% | SLA Breach Hours (24h): ${estimate.elasticity.slaBreachHours24h}`,
    10,
  );
  y += 6;

  line("4. Break-Even Analysis & Mixed Plan Optimizer", 13, true, [15, 23, 42]);
  line(estimate.breakEven.summary, 10);
  line(
    `Mixed IaaS Plan (${estimate.mixedPlan.vmLabel}): ${estimate.mixedPlan.optimalReservedInstances} Reserved + up to ${estimate.mixedPlan.peakOnDemandInstances} On-Demand = INR ${estimate.mixedPlan.monthlyMixedComputeInr.toLocaleString("en-IN")}/mo compute (saves INR ${estimate.mixedPlan.savingsVsAllOnDemandInr.toLocaleString("en-IN")}/mo vs All On-Demand).`,
    10,
  );

  doc.addPage();
  y = 48;
  line("Capacity by hour", 18, true);
  line(
    "Required at target (light) / available (dark). All times are local workload hours.",
  );
  const sim = estimate.elasticity;
  const base = y + 155;
  for (const h of sim.hourly) {
    const x = 48 + h.hour * 20;
    for (const [offset, value, shade] of [
      [0, h.requiredInstances, 178],
      [8, h.availableInstances, 42],
    ]) {
      const height = (value / sim.fixedPeakInstances) * 130;
      doc.setFillColor(shade,shade,shade);
      doc.rect(x + offset, base - height, 7, height, "F");
    }
    if (h.hour % 2 === 0) doc.text(h.hourLabel.slice(0, 2), x, base + 16);
  }
  y = base + 48;
  line("Physical capacity exceeded", 12, true);
  line(
    sim.hourly
      .filter((h) => h.slaBreach)
      .map((h) => h.hourLabel)
      .join(", ") || "No breach hours",
  );
  line("Hours above the utilisation target", 12, true);
  line(
    sim.hourly
      .filter((h) => h.targetMiss)
      .map((h) => h.hourLabel)
      .join(", ") || "No target misses",
  );
  for (const note of sim.assumptions) line(note);
  doc.save(
    `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-cloudwise-report.pdf`,
  );
}
