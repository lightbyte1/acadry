"use client";

import { type ComponentProps, type ReactNode, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "./spinner";

export function ActionButton({
  action,
  isLoading,
  requireAreYouSure = false,
  areYouSureDescription = "This action cannot be undone.",
  ...props
}: ComponentProps<typeof Button> & {
  action: () => Promise<{ error: boolean; message?: string }>;
  isLoading?: boolean;
  requireAreYouSure?: boolean;
  areYouSureDescription?: ReactNode;
}) {
  async function performAction() {
    const data = await action();
    if (data?.error) toast.error(data.message ?? "Error");
  }

  if (requireAreYouSure) {
    return (
      <Dialog open={isLoading ? true : undefined}>
        <DialogTrigger asChild>
          <Button {...props} />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              {areYouSureDescription}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button disabled={isLoading} onClick={performAction}>
                {isLoading ? (
                  <>
                    <Spinner />
                    Yes
                  </>
                ) : (
                  "Yes"
                )}
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Button
      {...props}
      disabled={props.disabled || isLoading}
      onClick={(e) => {
        performAction();
        props.onClick?.(e);
      }}
    >
      {isLoading && <Spinner className="inline-flex items-center gap-2" />}
      {props.children}
    </Button>
  );
}
