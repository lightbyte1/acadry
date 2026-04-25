import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Tenant } from "@/types/index.t";
import { Building2, UserRound } from "lucide-react";

export default function TenantCard({
  id,
  name,
  status,
  members_count,
  plan
}: Tenant) {
  return (
    <Card
      hoverable
      href={`/dashboard/platforms/${id}`}
      className="col-span-1 transition-shadow min-w-full gap-2!"
    >
      <CardHeader className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-full max-w-fit bg-accent">
            <Building2 size={20} className="text-accent-foreground" />
          </div>
          <CardTitle>{name}</CardTitle>
          <CardDescription>
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline"><UserRound /> {members_count}</Badge>
          <Badge className="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">{status}</Badge>
        </div>  
      </CardHeader>

      <CardContent>
      </CardContent>

      <CardFooter>
      </CardFooter>
    </Card>
  );
}
