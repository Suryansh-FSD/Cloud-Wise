import { z } from "zod";
import { INPUT_LIMITS, WORKLOAD_TYPES } from "@/config/cloud-config";
import type { WorkloadInput } from "./types";

export const workloadInputSchema = z.object({
  workloadName: z
    .string()
    .trim()
    .min(2, "Workload name must be at least 2 characters.")
    .max(100, "Workload name must be at most 100 characters."),
  users: z
    .number({ error: "Users must be a valid number." })
    .int("Users must be a whole number.")
    .min(INPUT_LIMITS.MIN_USERS, `Users must be at least ${INPUT_LIMITS.MIN_USERS}.`)
    .max(
      INPUT_LIMITS.MAX_USERS,
      `Users must be at most ${INPUT_LIMITS.MAX_USERS.toLocaleString("en-IN")}.`
    ),
  workloadType: z.enum(WORKLOAD_TYPES, {
    error: "Workload type must be one of the supported ABES templates.",
  }),
  trafficCurve: z
    .array(
      z
        .number({ error: "Each hourly traffic value must be a number." })
        .finite("Traffic values must be finite numbers.")
        .min(INPUT_LIMITS.MIN_TRAFFIC_RPS, "Traffic values cannot be negative.")
        .max(
          INPUT_LIMITS.MAX_TRAFFIC_RPS,
          `Hourly traffic cannot exceed ${INPUT_LIMITS.MAX_TRAFFIC_RPS.toLocaleString("en-IN")} req/s.`
        )
    )
    .length(
      INPUT_LIMITS.TRAFFIC_HOURS,
      `Traffic curve must contain exactly ${INPUT_LIMITS.TRAFFIC_HOURS} hourly values.`
    ),
  storageGb: z
    .number({ error: "Storage must be a valid number." })
    .finite("Storage must be a finite number.")
    .min(INPUT_LIMITS.MIN_STORAGE_GB, "Storage cannot be negative.")
    .max(
      INPUT_LIMITS.MAX_STORAGE_GB,
      `Storage cannot exceed ${INPUT_LIMITS.MAX_STORAGE_GB.toLocaleString("en-IN")} GB.`
    ),
  dataOutGb: z
    .number({ error: "Data transfer out must be a valid number." })
    .finite("Data transfer out must be a finite number.")
    .min(INPUT_LIMITS.MIN_DATA_OUT_GB, "Data transfer out cannot be negative.")
    .max(
      INPUT_LIMITS.MAX_DATA_OUT_GB,
      `Data transfer out cannot exceed ${INPUT_LIMITS.MAX_DATA_OUT_GB.toLocaleString("en-IN")} GB.`
    ),
  osControlRequired: z.boolean({
    error: "OS-level control flag must be true or false.",
  }),
  campusDataRequired: z.boolean({
    error: "Campus-only data flag must be true or false.",
  }),
});

export const saveScenarioSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Scenario name must be at least 2 characters.")
    .max(120, "Scenario name must be at most 120 characters."),
  workload: workloadInputSchema,
});

export const updateScenarioSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Scenario name must be at least 2 characters.")
    .max(120, "Scenario name must be at most 120 characters.")
    .optional(),
  workload: workloadInputSchema.optional(),
});

export function validateWorkloadInput(
  raw: unknown
):
  | { success: true; data: WorkloadInput }
  | { success: false; errors: string[] } {
  const parsed = workloadInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.issues.map((issue) => {
        const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
        return `${path}${issue.message}`;
      }),
    };
  }
  return { success: true, data: parsed.data };
}
