"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";

import { CardContent, CardHeader } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BRAND_GRADIENT_STROKE } from "./brand-gradient";
import { METRICS, SERIES, type MetricKey, type RangeValue } from "./mock-data";
import { Panel } from "./panel";

const CHART_CONFIG = {
  current: { label: "This period", color: "var(--chart-2)" },
  previous: { label: "Previous period", color: "var(--chart-4)" },
} satisfies ChartConfig;

const compact = (n: number) =>
  n >= 1000 ? `${Number((n / 1000).toFixed(1))}k` : String(n);

export function OverviewRevenueChart({ range }: { range: RangeValue }) {
  const [metric, setMetric] = useState<MetricKey>("revenue");
  const info = METRICS[metric];

  // Mock data has 30 days; 90 simply shows all of it until real data is wired.
  const data = SERIES[metric].slice(-Number(range));

  return (
    <Panel className="lg:col-span-2">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <p className="text-muted-foreground text-[13px] leading-5">
            {info.label}
          </p>
          <div className="flex items-end gap-2.5">
            <p className="text-[28px] leading-9 font-medium tracking-tight tabular-nums">
              {info.total}
            </p>
            <span className="flex items-center gap-1 pb-1.5 text-xs font-medium">
              <ArrowUpRight className="size-3" />
              {info.delta}
            </span>
          </div>
        </div>

        <Tabs value={metric} onValueChange={(v) => setMetric(v as MetricKey)}>
          <TabsList className="h-8">
            <TabsTrigger value="revenue" className="px-3 text-xs">
              Revenue
            </TabsTrigger>
            <TabsTrigger value="enrollments" className="px-3 text-xs">
              Enrollments
            </TabsTrigger>
            <TabsTrigger value="students" className="px-3 text-xs">
              Students
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="grid gap-4">
        <ChartContainer
          config={CHART_CONFIG}
          className="aspect-auto h-64 w-full"
        >
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={32}
            />
            <YAxis
              width={40}
              tickLine={false}
              axisLine={false}
              tickFormatter={compact}
              domain={
                metric === "students"
                  ? ["dataMin - 50", "dataMax + 50"]
                  : [0, "auto"]
              }
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)" }}
              content={
                <ChartTooltipContent
                  hideIndicator
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-6">
                      <span className="text-muted-foreground">
                        {CHART_CONFIG[name as keyof typeof CHART_CONFIG]?.label}
                      </span>
                      <span className="font-medium tabular-nums">
                        {info.format(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Area
              dataKey="current"
              type="monotone"
              stroke={BRAND_GRADIENT_STROKE}
              strokeWidth={2.5}
              fill="var(--muted)"
              fillOpacity={1}
              dot={false}
              activeDot={{
                r: 5,
                fill: "var(--background)",
                stroke: "var(--chart-2)",
                strokeWidth: 2,
              }}
            />
            <Line
              dataKey="previous"
              type="monotone"
              stroke="var(--chart-4)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              activeDot={false}
            />
          </ComposedChart>
        </ChartContainer>

        <div className="text-muted-foreground flex items-center gap-5 text-xs">
          <span className="flex items-center gap-2">
            <span className="bg-brand-gradient h-[3px] w-4 rounded-full" />
            This period
          </span>
          <span className="flex items-center gap-2">
            <span
              className="h-[2px] w-4"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, var(--chart-4) 0 4px, transparent 4px 6px)",
              }}
            />
            Previous period
          </span>
        </div>
      </CardContent>
    </Panel>
  );
}
