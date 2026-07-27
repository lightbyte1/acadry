"use client";

import SearchBarInput from "@/components/shared/SearchBarInput";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { EnrollmentTableItem } from "@/types/index.t";
import {
  ChartBar,
  Crown,
  Filter,
  GraduationCap,
  MoreHorizontal,
  Shield,
  User,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

const LIMIT_OPTIONS = [10, 20, 50] as const;

export function EnrollmentsTable({ data }: { data: EnrollmentTableItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const limit = Number(searchParams.get("limit")) || LIMIT_OPTIONS[0];
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const totalPages = Math.max(1, Math.ceil(data.length / limit));

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * limit;
    return data.slice(start, start + limit);
  }, [data, currentPage, limit]);

  const pageItems = useMemo(() => {
    const items: (number | "ellipsis")[] = [];
    items.push(1);
    if (totalPages <= 5) {
      for (let i = 2; i < totalPages; i++) items.push(i);
    } else {
      if (currentPage > 3) items.push("ellipsis");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) items.push(i);
      if (currentPage < totalPages - 2) items.push("ellipsis");
    }
    if (totalPages > 1) items.push(totalPages);
    return items;
  }, [totalPages, currentPage]);

  const startItem = (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, data.length);

  function updateParams(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (
        value === undefined ||
        value === "" ||
        value === "1" ||
        value === String(LIMIT_OPTIONS[0])
      ) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex w-full shrink-0 items-center justify-between">
        <div className="flex w-full items-center justify-between">
          <SearchBarInput placeholder="Search Inrollments" className="w-md" />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="flex items-center gap-2">
            <Filter />
            Filter
          </Button>
        </div>
      </div>
      <div className="bg-background min-h-0 flex-1 overflow-hidden rounded-lg border">
        <div className="h-full overflow-y-auto">
          <Table>
            <TableHeader className="bg-card sticky top-0 z-10">
              <TableRow className="hover:bg-transparent [&_th]:px-6 [&_th]:first:px-4 [&_th]:last:px-4">
                <TableHead>
                  <Checkbox />
                </TableHead>

                <TableHead className="text-muted-foreground">User</TableHead>

                <TableHead className="text-muted-foreground">Phone</TableHead>

                <TableHead className="text-muted-foreground">Role</TableHead>

                <TableHead className="text-muted-foreground">Status</TableHead>

                <TableHead className="text-muted-foreground">
                  Signed at
                </TableHead>

                <TableHead className="text-muted-foreground">
                  Last seen
                </TableHead>

                <TableHead className="text-muted-foreground" />
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedData.map((user) => (
                <TableRow
                  key={user.id}
                  className="hover:bg-muted/40 h-16 transition-colors [&_td]:px-6 [&_td]:first:px-4 [&_td]:last:px-4"
                >
                  <TableCell>
                    <Checkbox />
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarImage src={user.user.avatar ?? ""} />
                        <AvatarFallback>
                          {user.user.name
                            .split(" ")
                            .map((x) => x[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex flex-col">
                        <span className="leading-none font-medium">
                          {user.user.name}
                        </span>

                        <span className="text-muted-foreground mt-1 text-sm">
                          {user.user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-sm whitespace-nowrap">
                    {user.user.phone ?? "—"}
                  </TableCell>

                  <TableCell>
                    <Badge
                      className="flex items-center gap-1.5 rounded-md font-medium capitalize"
                      variant="outline"
                    >
                      {user.role === "owner" && <Crown className="size-3.5" />}
                      {user.role === "admin" && <Shield className="size-3.5" />}
                      {user.role === "teacher" && (
                        <GraduationCap className="size-3.5" />
                      )}
                      {user.role === "assistant" && (
                        <ChartBar className="size-3.5" />
                      )}
                      {user.role === "student" && <User className="size-3.5" />}
                      {user.role}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      className="flex items-center gap-2"
                      variant="outline"
                    >
                      <div
                        className={cn(
                          "size-2 rounded-full",
                          user.status === "active" && "bg-emerald-500",
                          user.status === "pending" && "bg-yellow-500",
                          user.status === "invited" && "bg-blue-500",
                          user.status === "deleted" && "bg-red-500"
                        )}
                      />

                      <span className="text-xs capitalize">{user.status}</span>
                    </Badge>
                  </TableCell>

                  <TableCell className="whitespace-nowrap">
                    {user.enrolledAt}
                  </TableCell>

                  <TableCell>{user.lastSeen ?? "Never"}</TableCell>

                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View profile</DropdownMenuItem>

                        <DropdownMenuItem>Edit</DropdownMenuItem>

                        <DropdownMenuItem>Change role</DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem className="text-destructive">
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between">
        <p className="text-muted-foreground text-sm">
          Viewing <span className="text-foregroundَ">{endItem}</span> of{" "}
          <span className="text-foregroundَ">{data.length}</span>
        </p>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Rows per page</span>
            <Select
              value={String(limit)}
              onValueChange={(value) =>
                updateParams({ limit: value, page: undefined })
              }
            >
              <SelectTrigger className="h-8 w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIMIT_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={String(opt)}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Pagination className="w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    updateParams({ page: String(currentPage - 1) })
                  }
                  className={cn(
                    currentPage <= 1 && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>

              {pageItems.map((item, i) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${i}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === currentPage}
                      onClick={() => updateParams({ page: String(item) })}
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    updateParams({ page: String(currentPage + 1) })
                  }
                  className={cn(
                    currentPage >= totalPages &&
                      "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
}
