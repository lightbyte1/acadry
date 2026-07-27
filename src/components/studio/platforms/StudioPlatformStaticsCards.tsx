import { ChangeIndicatorBadge } from "@/components/shared/ChangeIndicatorBadge";
import { Item, ItemContent, ItemHeader, ItemTitle } from "@/components/ui/item";
import { Book, BookCheck, DollarSign, Info, Users } from "lucide-react";

export function StudioPlatformStaticsCards() {
  const statics = [
    {
      label: "Enrollments",
      value: `1,664`,
      description: "In Total",
      icon: Users,
      changeIndicatorValue: 29.7,
    },
    {
      label: "Revenue",
      value: `$6,370`,
      description: "This Month",
      icon: DollarSign,
      changeIndicatorValue: 12.3,
    },
    {
      label: "Courses",
      value: `14`,
      description: " In Total",
      icon: Book,
      changeIndicatorValue: 3,
      changeIndicatorSuffix: "Courses",
    },
    {
      label: "Quizzes",
      value: `28`,
      description: " In Total",
      icon: BookCheck,
      changeIndicatorValue: -2,
      changeIndicatorSuffix: "Quizzes",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {statics.map((state) => {
        const Icon = state.icon;
        return (
          <Item key={state.label} variant="muted">
            <ItemHeader className="flex items-center justify-start gap-2">
              <Icon className="size-4" />
              <ItemTitle className="text-sm">{state.label}</ItemTitle>
              <Info className="text-muted-foreground size-4" />
            </ItemHeader>
            <ItemContent className="flex flex-row! items-center gap-4">
              <h3 className="text-3xl font-semibold">{state.value}</h3>
              <span className="text-muted-foreground flex items-center gap-2 text-sm">
                {state.description}
                <ChangeIndicatorBadge
                  value={state.changeIndicatorValue}
                  suffix={state.changeIndicatorSuffix}
                />
              </span>
            </ItemContent>
          </Item>
        );
      })}
    </div>
  );
}
