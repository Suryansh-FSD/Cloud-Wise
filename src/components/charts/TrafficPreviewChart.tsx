"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function TrafficPreviewChart({
  data,
  strokeColor,
  gridStroke,
}: {
  data: Array<{ hourLabel: string; rps: number }>;
  strokeColor: string;
  gridStroke: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis
          dataKey="hourLabel"
          tick={{ fill: "#71717A", fontSize: 10 }}
          interval={5}
        />
        <YAxis tick={{ fill: "#71717A", fontSize: 10 }} width={34} />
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
          dataKey="rps"
          name="Traffic (req/s)"
          stroke={strokeColor}
          fill={strokeColor}
          fillOpacity={0.16}
          strokeWidth={2}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
