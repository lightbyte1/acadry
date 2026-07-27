"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import { ChangeIndicatorBadge } from "@/components/shared/ChangeIndicatorBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Info } from "lucide-react";

export const description = "An interactive area chart";

const chartData = [
  { date: "2024-04-01", desktop: 0 },
  { date: "2024-04-02", desktop: 25 },
  { date: "2024-04-03", desktop: 50 },
  { date: "2024-04-04", desktop: 38 },
  { date: "2024-04-05", desktop: 80 },
  { date: "2024-04-06", desktop: 115 },
  { date: "2024-04-07", desktop: 160 },
  { date: "2024-04-08", desktop: 190 },
  { date: "2024-04-09", desktop: 240 },
  { date: "2024-04-10", desktop: 210 },
  { date: "2024-04-11", desktop: 265 },
  { date: "2024-04-12", desktop: 316 },
  { date: "2024-04-13", desktop: 380 },
  { date: "2024-04-14", desktop: 330 },
  { date: "2024-04-15", desktop: 362 },
  { date: "2024-04-16", desktop: 400 },
  { date: "2024-04-17", desktop: 450 },
  { date: "2024-04-18", desktop: 430 },
  { date: "2024-04-19", desktop: 466 },
  { date: "2024-04-20", desktop: 520 },
  { date: "2024-04-21", desktop: 560 },
  { date: "2024-04-22", desktop: 613 },
  { date: "2024-04-23", desktop: 605 },
  { date: "2024-04-24", desktop: 657 },
  { date: "2024-04-25", desktop: 726 },
  { date: "2024-04-26", desktop: 750 },
  { date: "2024-04-27", desktop: 800 },
  { date: "2024-04-28", desktop: 850 },
  { date: "2024-04-29", desktop: 900 },
  { date: "2024-04-30", desktop: 970 },
  { date: "2024-05-01", desktop: 1030 },
  { date: "2024-05-02", desktop: 1100 },
  { date: "2024-05-03", desktop: 1090 },
  { date: "2024-05-04", desktop: 1140 },
  { date: "2024-05-05", desktop: 1196 },
  { date: "2024-05-06", desktop: 1248 },
  { date: "2024-05-07", desktop: 1306 },
  { date: "2024-05-08", desktop: 1340 },
  { date: "2024-05-09", desktop: 1364 },
  { date: "2024-05-10", desktop: 1410 },
  { date: "2024-05-11", desktop: 1466 },
  { date: "2024-05-12", desktop: 1524 },
  { date: "2024-05-13", desktop: 1500 },
  { date: "2024-05-14", desktop: 1530 },
  { date: "2024-05-15", desktop: 1554 },
  { date: "2024-05-16", desktop: 1606 },
  { date: "2024-05-17", desktop: 1660 },
  { date: "2024-05-18", desktop: 1718 },
  { date: "2024-05-19", desktop: 1766 },
  { date: "2024-05-20", desktop: 1740 },
  { date: "2024-05-21", desktop: 1790 },
  { date: "2024-05-22", desktop: 1844 },
  { date: "2024-05-23", desktop: 1900 },
  { date: "2024-05-24", desktop: 1950 },
  { date: "2024-05-25", desktop: 2002 },
  { date: "2024-05-26", desktop: 2060 },
  { date: "2024-05-27", desktop: 2114 },
  { date: "2024-05-28", desktop: 2168 },
  { date: "2024-05-29", desktop: 2212 },
  { date: "2024-05-30", desktop: 2264 },
  { date: "2024-05-31", desktop: 2282 },
  { date: "2024-06-01", desktop: 2326 },
  { date: "2024-06-02", desktop: 2384 },
  { date: "2024-06-03", desktop: 2436 },
  { date: "2024-06-04", desktop: 2480 },
  { date: "2024-06-05", desktop: 2518 },
  { date: "2024-06-06", desktop: 2548 },
  { date: "2024-06-07", desktop: 2594 },
  { date: "2024-06-08", desktop: 2624 },
  { date: "2024-06-09", desktop: 2686 },
  { date: "2024-06-10", desktop: 2722 },
  { date: "2024-06-11", desktop: 2744 },
  { date: "2024-06-12", desktop: 2798 },
  { date: "2024-06-13", desktop: 2854 },
  { date: "2024-06-14", desktop: 2908 },
  { date: "2024-06-15", desktop: 2886 },
  { date: "2024-06-16", desktop: 2920 },
  { date: "2024-06-17", desktop: 2952 },
  { date: "2024-06-18", desktop: 3006 },
  { date: "2024-06-19", desktop: 3062 },
  { date: "2024-06-20", desktop: 3112 },
  { date: "2024-06-21", desktop: 3156 },
  { date: "2024-06-22", desktop: 3206 },
  { date: "2024-06-23", desktop: 3262 },
  { date: "2024-06-24", desktop: 3310 },
  { date: "2024-06-25", desktop: 3358 },
  { date: "2024-06-26", desktop: 3404 },
  { date: "2024-06-27", desktop: 3440 },
  { date: "2024-06-28", desktop: 3492 },
  { date: "2024-06-29", desktop: 3584 },
  { date: "2024-06-30", desktop: 3664 },
];

const chartConfig = {
  visitors: {
    label: "Visitors",
  },
  desktop: {
    label: "Desktop",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function StudioPlatformEnrollmentsActivityChart() {
  const [timeRange, setTimeRange] = React.useState("90d");

  const filteredData = chartData.filter((item) => {
    const date = new Date(item.date);
    const referenceDate = new Date("2024-06-30");
    let daysToSubtract = 90;
    if (timeRange === "30d") {
      daysToSubtract = 30;
    } else if (timeRange === "7d") {
      daysToSubtract = 7;
    }
    const startDate = new Date(referenceDate);
    startDate.setDate(startDate.getDate() - daysToSubtract);
    return date >= startDate;
  });

  return (
    <Card>
      <CardHeader className="flex flex-col items-start gap-2 space-y-0 border-b sm:flex-row sm:items-center">
        <div className="grid flex-1 grid-rows-2 gap-1">
          <div className="flex w-full items-start justify-between">
            <CardTitle className="flex items-center gap-2">
              Enrollments Activity Chart{" "}
              <Info className="text-muted-foreground size-4" />
            </CardTitle>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger aria-label="Select a value">
                <SelectValue placeholder="Last 3 months" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="90d" className="rounded-lg">
                  Last 3 months
                </SelectItem>
                <SelectItem value="30d" className="rounded-lg">
                  Last 30 days
                </SelectItem>
                <SelectItem value="7d" className="rounded-lg">
                  Last 7 days
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-full items-center justify-between">
            <h3 className="flex items-center gap-2 text-3xl font-semibold">
              1,438 <ChangeIndicatorBadge value={1.6} />{" "}
              <span className="text-muted-foreground text-sm">
                vs last month
              </span>
            </h3>
            <ChartLegend content={<ChartLegendContent />} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-2 sm:px-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-70 w-full"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="desktop"
              type="natural"
              fill="url(#fillDesktop)"
              stroke="var(--color-desktop)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
