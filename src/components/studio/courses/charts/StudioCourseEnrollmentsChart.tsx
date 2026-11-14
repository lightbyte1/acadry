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

interface TimelineItem {
  date: string;
  enrollments: number;
}

interface Props {
  data: TimelineItem[];
  totalEnrollments: number;
}

const chartConfig = {
  enrollments: {
    label: "Enrollments",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function calcGrowth(data: TimelineItem[]): number {
  if (data.length < 2) return 0;
  const first = data[0].enrollments;
  const last = data[data.length - 1].enrollments;
  if (first === 0) return 0;
  return Number((((last - first) / first) * 100).toFixed(1));
}

export function StudioCourseEnrollmentsChart({
  data,
  totalEnrollments,
}: Props) {
  const [timeRange, setTimeRange] = React.useState("90d");

  const filteredData = React.useMemo(() => {
    if (data.length === 0) return [];
    const referenceDate = new Date(data[data.length - 1].date);
    let daysToSubtract = 90;
    if (timeRange === "30d") {
      daysToSubtract = 30;
    } else if (timeRange === "7d") {
      daysToSubtract = 7;
    }
    const startDate = new Date(referenceDate);
    startDate.setDate(startDate.getDate() - daysToSubtract);
    return data.filter((item) => new Date(item.date) >= startDate);
  }, [data, timeRange]);

  const growth = React.useMemo(() => calcGrowth(filteredData), [filteredData]);

  return (
    <Card className="pb-0">
      <CardHeader className="flex flex-col items-start gap-2 space-y-0 sm:flex-row sm:items-center">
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
                <SelectItem value="90d">Last 3 months</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-full items-center justify-between">
            <h3 className="flex items-center gap-2 text-3xl font-semibold">
              {totalEnrollments.toLocaleString()}{" "}
              <ChangeIndicatorBadge value={growth} />{" "}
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
              <linearGradient id="fillEnrollments" x1="0" y1="0" x2="0" y2="1">
                {/* <stop
                  offset="5%"
                  stopColor="var(--color-enrollments)"
                  stopOpacity={0.8}
                /> */}
                <stop
                  offset="95%"
                  stopColor="var(--color-enrollments)"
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
              dataKey="enrollments"
              type="natural"
              fill="url(#fillEnrollments)"
              stroke="var(--color-enrollments)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
