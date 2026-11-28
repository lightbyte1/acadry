"use client";

import { Pie, PieChart } from "recharts";

import { CardContent, CardHeader } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { PAYMENT_METHODS, TOTAL_ORDERS } from "./mock-data";
import { Panel, PanelDescription, PanelTitle } from "./panel";

const CHART_CONFIG = Object.fromEntries(
  PAYMENT_METHODS.map((m) => [m.method, { label: m.label, color: m.fill }])
) satisfies ChartConfig;

export function OverviewPaymentMethods() {
  return (
    <Panel>
      <CardHeader className="grid gap-1">
        <PanelTitle>Sales by payment method</PanelTitle>
        <PanelDescription>Share of revenue, last 30 days</PanelDescription>
      </CardHeader>

      <CardContent className="grid gap-5">
        <div className="relative mx-auto size-40">
          <ChartContainer
            config={CHART_CONFIG}
            className="aspect-square size-40"
          >
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent hideLabel nameKey="method" />}
              />
              <Pie
                data={PAYMENT_METHODS}
                dataKey="amount"
                nameKey="method"
                innerRadius={64}
                outerRadius={80}
                paddingAngle={3}
                strokeWidth={0}
              />
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="text-2xl leading-8 font-medium tracking-tight tabular-nums">
              {TOTAL_ORDERS}
            </span>
            <span className="text-muted-foreground text-xs">orders</span>
          </div>
        </div>

        <ul className="grid gap-3">
          {PAYMENT_METHODS.map((m) => (
            <li key={m.method} className="flex items-center gap-2 text-[13px]">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: m.fill }}
              />
              <span className="text-muted-foreground flex-1 truncate">
                {m.label}
              </span>
              <span className="font-medium tabular-nums">
                EGP {m.amount.toLocaleString("en-US")}
              </span>
              <span className="text-muted-foreground w-8 text-right text-xs tabular-nums">
                {m.share}%
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Panel>
  );
}
