import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function TenantCoursesPage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;

  return (
    <div className="">
      <PageHeader
        title="Your Courses"
        description="Create and manage courses offered on your platform."
        action={
          <Button>
            <Plus /> Create Course
          </Button>
        }
      />
    </div>
  );
}
