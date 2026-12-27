"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CostOptionBreakdown, ElasticityHourPoint } from "@/lib/types";

export function DashboardCostBarChart({
  options,
  primaryBar,
  secondaryBar,
  gridStroke,
  axisFill,
}: {
  options: CostOptionBreakdown[];
  primaryBar: string;
  secondaryBar: string;
  gridStroke: string;
  axisFill: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={options}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis
          dataKey="label"
          tick={{ fill: axisFill, fontSize: 12 }}
          tickFormatter={(v: string) => v.split(" ")[0]}
        />
        <YAxis tick={{ fill: axisFill, fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: "var(--bg-hover)" }}
          contentStyle={{
            backgroundColor: "var(--surface-dialog)",
            borderColor: "var(--border-panel)",
            borderRadius: "12px",
            color: "var(--text-primary)",
          }}
          labelStyle={{ color: "var(--text-primary)", fontWeight: 500, marginBottom: 4 }}
          itemStyle={{ color: "var(--text-secondary)" }}
          formatter={(value) => [
            `₹${Number(value).toLocaleString("en-IN")}`,
            "Monthly Total",
          ]}
        />
        <Bar
          dataKey="totalMonthlyInr"
          radius={[6, 6, 0, 0]}
          isAnimationActive={false}
        >
          {options.map((entry) => (
            <Cell
              key={entry.id}
              fill={entry.isCheapest ? primaryBar : secondaryBar}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DashboardElasticAreaChart({
  hourly,
  primaryBar,
  gridStroke,
  axisFill,
}: {
  hourly: ElasticityHourPoint[];
  primaryBar: string;
  secondaryBar?: string;
  gridStroke: string;
  axisFill: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={hourly}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis dataKey="hourLabel" tick={{ fill: axisFill, fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fill: axisFill, fontSize: 12 }} />
        <Tooltip
          cursor={{ stroke: "var(--border-strong)", strokeWidth: 1 }}
          contentStyle={{
            backgroundColor: "var(--surface-dialog)",
            borderColor: "var(--border-panel)",
            borderRadius: "12px",
            color: "var(--text-primary)",
          }}
          labelStyle={{ color: "var(--text-primary)", fontWeight: 500, marginBottom: 4 }}
          itemStyle={{ color: "var(--text-secondary)" }}
        />
        <Area
          type="monotone"
          dataKey="fixedPeakInstances"
          name="Fixed Peak"
          stroke="#52525B"
          fill="#52525B"
          fillOpacity={0.12}
          isAnimationActive={false}
        />
        <Area
          type="stepAfter"
          dataKey="requiredInstances"
          name="Required"
          stroke="#A1A1AA"
          fill="#A1A1AA"
          fillOpacity={0.18}
          isAnimationActive={false}
        />
        <Area
          type="stepAfter"
          dataKey="availableInstances"
          name="Available (Elastic)"
          stroke={primaryBar}
          fill={primaryBar}
          fillOpacity={0.22}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
