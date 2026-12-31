import type { Metadata } from "next";
import { AnnouncementCard } from "@/components/announcement-card";
import { AnnouncementForm } from "@/components/announcement-form";
import { Card, Empty, PageTitle } from "@/components/ui";
import { todayInput } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { Announcement, Property } from "@/lib/types";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const me = await requireStaff();
  const isOwner = me.role === "OWNER";
  const [{ announcements }, { properties }] = await Promise.all([
    serverGet<{ announcements: Announcement[] }>("/api/announcements"),
    serverGet<{ properties: Property[] }>("/api/properties"),
  ]);
  const options = properties.map((p) => ({ id: p.id, name: p.name }));
  const today = todayInput();
  const isExpired = (a: Announcement) => Boolean(a.expiresOn && a.expiresOn.slice(0, 10) < today);

  return (
    <>
      <PageTitle title="Announcements" subtitle="Notices your tenants see in their app. Pinned ones stay on top." action={isOwner ? <AnnouncementForm properties={options} /> : undefined} />

      {announcements.length === 0 ? (
        <Card>
          <Empty>{isOwner ? "No notices yet. Post one for water cuts, rule changes or festival timings." : "No notices yet."}</Empty>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <AnnouncementCard key={a.id} announcement={a} properties={options} isOwner={isOwner} expired={isExpired(a)} />
          ))}
        </div>
      )}
    </>
  );
}
