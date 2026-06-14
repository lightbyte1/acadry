import { Input } from "@/components/ui/input";
import clsx from "clsx";
import { Search } from "lucide-react";

export default function SearchBarInput({ className }: { className?: string }) {
  return (
    <div className="relative max-h-fit w-full flex-1">
      <Search className="text-muted-foreground pointer-events-none absolute inset-y-0 left-4 my-auto size-4" />
      <Input
        placeholder="Search..."
        className={clsx("h-12 w-full flex-1 rounded-full pl-12", className)}
      />
    </div>
  );
}
