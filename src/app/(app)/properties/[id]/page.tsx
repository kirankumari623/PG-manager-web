import type { Metadata } from "next";
import Link from "next/link";
import { AddRoomForm } from "@/components/add-room-form";
import { PropertySettingsForm } from "@/components/property-settings-form";
import { RoomCard, type TenantByBed } from "@/components/room-card";
import { Badge, Card, Empty, PageTitle } from "@/components/ui";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { PropertyWithRooms, Stay } from "@/lib/types";

export const metadata: Metadata = { title: "Property" };

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireStaff();
  const [{ property }, { stays }] = await Promise.all([
    serverGet<{ property: PropertyWithRooms }>(`/api/properties/${id}`),
    serverGet<{ stays: Stay[] }>(`/api/stays?active=true&propertyId=${id}`),
  ]);
  const isOwner = me.role === "OWNER";

  // Which tenant sleeps in which bed.
  const tenantByBed: TenantByBed = {};
  for (const s of stays) if (s.tenant) tenantByBed[s.bedId] = { id: s.tenant.id, name: s.tenant.name };

  const rooms = [...property.rooms].sort((a, b) => a.floor - b.floor || a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }));
  const allBeds = rooms.flatMap((r) => r.beds);
  const available = allBeds.filter((b) => b.status === "AVAILABLE").length;
  const occupied = allBeds.filter((b) => b.status === "OCCUPIED").length;

  return (
    <>
      <Link href="/properties" className="mb-3 inline-block text-sm font-medium text-brand underline">
        ← All properties
      </Link>
      <PageTitle
        title={property.name}
        subtitle={`${property.addressLine}, ${property.city}`}
        action={<Badge tone={property.isListed ? "ok" : "neutral"}>{property.isListed ? "Shown in room search" : "Not in room search"}</Badge>}
      />

      <div className="mb-6 grid grid-cols-3 gap-3 text-center">
        <Card className="p-4!">
          <p className="text-2xl font-semibold">{allBeds.length}</p>
          <p className="text-sm text-muted">Beds</p>
        </Card>
        <Card className="p-4!">
          <p className="text-2xl font-semibold">{occupied}</p>
          <p className="text-sm text-muted">Occupied</p>
        </Card>
        <Card className="p-4!">
          <p className="text-2xl font-semibold text-ok">{available}</p>
          <p className="text-sm text-muted">Free</p>
        </Card>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Rooms</h2>
        {isOwner && <AddRoomForm propertyId={property.id} />}
      </div>

      {rooms.length === 0 ? (
        <Card>
          <Empty>No rooms yet. {isOwner ? "Add a room and its beds are created for you." : ""}</Empty>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} tenantByBed={tenantByBed} isOwner={isOwner} />
          ))}
        </div>
      )}

      {isOwner && (
        <Card className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Details and public listing</h2>
          <PropertySettingsForm property={property} availableBeds={available} />
        </Card>
      )}
    </>
  );
}
