import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";

const quickCreateDialogActions = [
  {
    label: "Create New Course",
  },
  {
    label: "Create New Assignment",
  },
  {
    label: "Create New Quiz",
  },
  {
    label: "Create New Flashcards",
  },
];

export function StudioPlatformQuickCreateDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Quick Create
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl!">
        <DialogTitle>Create Quickly</DialogTitle>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {quickCreateDialogActions.map((action) => (
            <Item
              variant="outline"
              className="hover:bg-primary group relative min-w-full overflow-hidden"
              key={action.label}
            >
              <Link href={``} className="absolute inset-0" />
              <ItemContent className="">
                <ItemTitle className="group-hover:text-primary-foreground transition-none">
                  <Plus className="size-4" />
                  {action.label}
                </ItemTitle>
              </ItemContent>
            </Item>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
