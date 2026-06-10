import OrganizationsShow from "@/components/studio/organizations/OrganizationsShow";

export default function OrganizationsPage() {
  return (
    <div className="container-7xl flex flex-col gap-6 py-12">
      <h3>Your Organizations</h3>
      <OrganizationsShow />
    </div>
  );
}
