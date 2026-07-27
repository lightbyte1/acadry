import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import type { ComponentProps } from "react";

export default function SearchBarInput({
  className,
  placeholder = "Search...",
  ...props
}: ComponentProps<"input">) {
  return (
    <InputGroup className={cn("h-10", className)}>
      <InputGroupAddon align="inline-start">
        <Search />
      </InputGroupAddon>
      <InputGroupInput placeholder={placeholder} {...props} />
    </InputGroup>
  );
}
