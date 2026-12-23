"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StatsChartPoint } from "@/lib/types";
import { formatMoney } from "@/lib/utils";

function compactMoney(value: number) {
  if (value >= 1_000_000) return `৳${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `৳${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}k`;
  return `৳${value}`;
}

function compactLabel(value: string) {
  return value.length > 8 ? `${value.slice(0, 7).trimEnd()}…` : value;
}

export function AdminRevenueChart({ data }: { data: StatsChartPoint[] }) {
  return (
    <div className="h-60 w-full min-w-0 sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 2, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted)", fontSize: 10 }}
            tickFormatter={compactLabel}
            interval={0}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted)", fontSize: 10 }}
            tickFormatter={(value: number) => compactMoney(value)}
            width={54}
          />
          <Tooltip
            formatter={(value) => [formatMoney(Number(value)), "Paid revenue"]}
            labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--surface)",
              color: "var(--foreground)",
              fontSize: 12,
              maxWidth: 220,
            }}
          />
          <Bar dataKey="value" fill="var(--forest)" radius={[6, 6, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
