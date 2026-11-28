"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Line, LineChart, YAxis } from "recharts";

import { CardContent } from "@/components/ui/card";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { BRAND_GRADIENT_STROKE } from "./brand-gradient";
import { KPIS, type RangeValue } from "./mock-data";
import { Panel } from "./panel";

const SPARK_CONFIG = {
  value: { label: "Trend", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function OverviewKpiCards({ range }: { range: RangeValue }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {KPIS.map((kpi) => {
        const up = kpi.trend === "up";
        const Arrow = up ? ArrowUpRight : ArrowDownRight;

        return (
          <Panel key={kpi.key} className="gap-0 py-5">
            <CardContent className="grid gap-3 px-5">
              <p className="text-muted-foreground text-[13px] leading-5">
                {kpi.label}
              </p>

              <div className="flex items-center justify-between gap-3">
                <p className="text-[28px] leading-9 font-medium tracking-tight tabular-nums">
                  {kpi.value}
                </p>
                <ChartContainer
                  config={SPARK_CONFIG}
                  className="aspect-auto h-8 w-20 shrink-0"
                >
                  <LineChart data={kpi.spark.map((value) => ({ value }))}>
                    <YAxis hide domain={["dataMin", "dataMax"]} />
                    <Line
                      dataKey="value"
                      type="monotone"
                      stroke={BRAND_GRADIENT_STROKE}
                      strokeWidth={1.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ChartContainer>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <Arrow
                  className={cn(
                    "size-3",
                    up ? "text-foreground" : "text-destructive"
                  )}
                />
                <span
                  className={cn(
                    "font-medium",
                    up ? "text-foreground" : "text-destructive"
                  )}
                >
                  {kpi.delta}
                </span>
                <span className="text-muted-foreground">
                  vs previous {range} days
                </span>
              </div>
            </CardContent>
          </Panel>
        );
      })}
    </div>
  );
}
