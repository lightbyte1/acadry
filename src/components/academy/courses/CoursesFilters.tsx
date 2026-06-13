"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, X } from "lucide-react";

export type SortKey = "title-asc" | "title-desc" | "progress" | "lessons";

interface CoursesFiltersProps {
  categories: string[];
  searchQuery: string;
  category: string;
  sort: SortKey;
  onSearch: (v: string) => void;
  onCategory: (v: string) => void;
  onSort: (v: SortKey) => void;
}

export default function CoursesFilters({
  categories,
  searchQuery,
  category,
  sort,
  onSearch,
  onCategory,
  onSort,
}: CoursesFiltersProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Search + sort row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            className="rounded-full pl-9"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => onSearch("")}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <Select value={sort} onValueChange={(v) => onSort(v as SortKey)}>
          <SelectTrigger className="w-36 rounded-full">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title-asc">Title A–Z</SelectItem>
            <SelectItem value="title-desc">Title Z–A</SelectItem>
            <SelectItem value="progress">Progress</SelectItem>
            <SelectItem value="lessons">Lessons</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category tabs */}
      <Tabs value={category} onValueChange={onCategory}>
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto bg-transparent p-0">
          <TabsTrigger value="all" className="rounded-full">
            All
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat} className="rounded-full">
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
