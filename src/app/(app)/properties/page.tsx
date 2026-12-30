import type { Metadata } from "next";
import Link from "next/link";
import { AddPropertyForm } from "@/components/add-property-form";
import { Badge, Card, Empty, PageTitle, ProgressBar } from "@/components/ui";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { Occupancy, Property } from "@/lib/types";

export const metadata: Metadata = { title: "Properties" };

export default async function PropertiesPage() {
  const me = await requireStaff();
  const [{ properties }, occupancy] = await Promise.all([
    serverGet<{ properties: Property[] }>("/api/properties"),
    serverGet<Occupancy>("/api/occupancy"),
  ]);
  const counts = new Map(occupancy.properties.map((p) => [p.propertyId, p]));
  const isOwner = me.role === "OWNER";

  return (
    <>
      <PageTitle title="Properties" subtitle="Your PG buildings, with their rooms and beds." action={isOwner ? <AddPropertyForm /> : undefined} />

      {properties.length === 0 ? (
        <Card>
          <Empty>{isOwner ? "You have no property yet. Add your first one to start adding rooms." : "No property has been added yet. Ask the owner."}</Empty>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {properties.map((p) => {
            const c = counts.get(p.id);
            return (
              <Link key={p.id} href={`/properties/${p.id}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-brand">
                <Card className="h-full transition-colors hover:border-brand">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold">{p.name}</h2>
                    <Badge tone={p.isListed ? "ok" : "neutral"}>{p.isListed ? "In search" : "Not listed"}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {p.addressLine}, {p.city}
                  </p>
                  {c && c.total > 0 ? (
                    <>
                      <p className="mt-3 text-sm">
                        <strong>{c.occupied}</strong> of {c.total} beds occupied · {c.available} free
                      </p>
                      <ProgressBar percent={c.occupancyPercent} label={`${p.name} occupancy`} />
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-muted">No beds yet</p>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
