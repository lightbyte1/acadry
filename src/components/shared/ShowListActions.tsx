"use client";

import SearchBarInput from "@/components/shared/SearchBarInput";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ArrowDownAZ, ArrowUpZA, Plus } from "lucide-react";

export type SortOrder = "asc" | "desc";

export default function ShowListActions({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  sortOrder,
  onSortOrderChange,
  createHref,
  createLabel,
}: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  sortOrder: SortOrder;
  onSortOrderChange: (order: SortOrder) => void;
  createHref?: string;
  createLabel?: string;
}) {
  return (
    <div className="flex w-full max-w-fit flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center">
      <SearchBarInput
        className="max-w-sm"
        placeholder={searchPlaceholder}
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className="flex flex-row-reverse items-center justify-between gap-2 sm:flex-row sm:justify-end">
        <div className="flex items-center gap-2">
          <Button
            size="icon-sm"
            variant={sortOrder === "asc" ? "secondary" : "ghost"}
            aria-label="Sort ascending"
            title="Sort ascending"
            onClick={() => onSortOrderChange("asc")}
          >
            <ArrowDownAZ />
          </Button>
          <Button
            size="icon-sm"
            variant={sortOrder === "desc" ? "secondary" : "ghost"}
            aria-label="Sort descending"
            title="Sort descending"
            onClick={() => onSortOrderChange("desc")}
          >
            <ArrowUpZA />
          </Button>
        </div>

        {createHref && createLabel ? (
          <>
            <Button size="sm" className="relative max-[320px]:hidden">
              <Link href={createHref} className="absolute inset-0" />
              <Plus />
              {createLabel}
            </Button>
            <Button size="icon" className="relative hidden max-[320px]:flex">
              <Link href={createHref} className="absolute inset-0" />
              <Plus />
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
