import {
  boolean,
  index,
  integer,
  jsonb,
  pgSchema,
  doublePrecision,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type {
  CostComparisonResult,
  ElasticityResult,
  RecommendationResult,
} from "@/lib/types";
import type { WorkloadType } from "@/config/cloud-config";

export const scenarios = pgSchema("cloudwise").table(
  "scenarios",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: uuid("owner_id").notNull(),
    shareId: uuid("share_id").unique(),
    name: text("name").notNull(),
    workloadName: text("workload_name").notNull(),
    users: integer("users").notNull(),
    workloadType: text("workload_type").$type<WorkloadType>().notNull(),
    trafficCurve: jsonb("traffic_curve").$type<number[]>().notNull(),
    storageGb: doublePrecision("storage_gb").notNull(),
    dataOutGb: doublePrecision("data_out_gb").notNull(),
    osControlRequired: boolean("os_control_required").notNull(),
    campusDataRequired: boolean("campus_data_required").notNull(),
    recommendation: jsonb("recommendation")
      .$type<RecommendationResult>()
      .notNull(),
    costBreakdown: jsonb("cost_breakdown")
      .$type<CostComparisonResult>()
      .notNull(),
    elasticityResults: jsonb("elasticity_results")
      .$type<ElasticityResult>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("scenarios_owner_idx").on(table.ownerId, table.createdAt.desc()),
  ],
);

export type ScenarioRow = typeof scenarios.$inferSelect;
export type NewScenarioRow = typeof scenarios.$inferInsert;
