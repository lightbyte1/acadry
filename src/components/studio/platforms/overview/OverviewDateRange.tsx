"use client";

import { Calendar } from "lucide-react";

import type { RangeValue } from "@/components/studio/platforms/overview/mock-data";
import { RANGE_OPTIONS } from "@/components/studio/platforms/overview/mock-data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function OverviewDateRange({
  value,
  onChange,
}: {
  value: RangeValue;
  onChange: (value: RangeValue) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as RangeValue)}>
      <SelectTrigger
        size="sm"
        className="w-40 shadow-none"
        aria-label="Date range"
      >
        <Calendar className="text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {RANGE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
