import type { Metadata } from "next";
import Link from "next/link";
import { CheckInForm } from "@/components/check-in-form";
import { NoticeLine, StayActions } from "@/components/stay-actions";
import { TenantLoginPanel } from "@/components/tenant-login-panel";
import { TenantProfileForm } from "@/components/tenant-profile-form";
import { Badge, Card, PageTitle } from "@/components/ui";
import { billBadge, billTitle, dateText, inr, tenantStatusText, tenantTone } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { AvailableBed, Bill, Property, TenantDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Tenant" };

export default async function TenantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireStaff();
  const [{ tenant }, { bills }] = await Promise.all([
    serverGet<{ tenant: TenantDetail }>(`/api/tenants/${id}`),
    serverGet<{ bills: Bill[] }>(`/api/bills?tenantId=${id}`),
  ]);
  // Newest first, and how much they owe in total.
  const recentBills = [...bills].reverse().slice(0, 8);
  const owed = bills.filter((b) => b.status !== "CANCELLED").reduce((sum, b) => sum + Number(b.balance), 0);
  const isOwner = me.role === "OWNER";
  const stay = tenant.currentStay;

  // Only needed when the tenant is not staying anywhere yet.
  let beds: AvailableBed[] = [];
  const propertyNames: Record<string, string> = {};
  if (!stay) {
    const [bedData, propertyData] = await Promise.all([
      serverGet<{ beds: AvailableBed[] }>("/api/beds?status=AVAILABLE"),
      serverGet<{ properties: Property[] }>("/api/properties"),
    ]);
    beds = bedData.beds;
    for (const p of propertyData.properties) propertyNames[p.id] = p.name;
  }

  const past = tenant.stays.filter((s) => s.checkOutDate);

  return (
    <>
      <Link href="/tenants" className="mb-3 inline-block text-sm font-medium text-brand underline">
        ← All tenants
      </Link>
      <PageTitle title={tenant.name} subtitle={`${tenant.phone}${tenant.email ? ` · ${tenant.email}` : ""}`} action={<Badge tone={tenantTone[tenant.status]}>{tenantStatusText[tenant.status]}</Badge>} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <h2 className="font-semibold">{stay ? "Current stay" : "Check in"}</h2>
          {stay ? (
            <>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-muted">Room and bed</dt>
                  <dd className="font-medium">
                    Room {stay.bed.room.roomNumber} · Bed {stay.bed.label}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Checked in</dt>
                  <dd className="font-medium">{dateText(stay.checkInDate)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Rent</dt>
                  <dd className="font-medium">{inr(stay.monthlyRent)} / month</dd>
                </div>
                <div>
                  <dt className="text-muted">Deposit held</dt>
                  <dd className="font-medium">{inr(stay.securityDeposit)}</dd>
                </div>
              </dl>
              <NoticeLine stay={stay} />
              <StayActions stay={stay} />
            </>
          ) : (
            <div className="mt-3">
              <CheckInForm tenantId={tenant.id} beds={beds} propertyNames={propertyNames} />
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Bills</h2>
            <p className="text-sm">
              Owes <strong className={owed > 0 ? "text-bad" : "text-ok"}>{inr(owed)}</strong>
            </p>
          </div>
          {recentBills.length === 0 ? (
            <p className="py-3 text-sm text-muted">No bills yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {recentBills.map((b) => {
                const badge = billBadge(b);
                return (
                  <li key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <Link href={`/bills/${b.id}`} className="font-medium text-brand underline">
                        {billTitle(b)}
                      </Link>
                      <p className="text-muted">Due {dateText(b.dueDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{inr(b.status === "PAID" ? b.amount : b.balance)}</p>
                      <Badge tone={badge.tone}>{badge.text}</Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Profile</h2>
          <TenantProfileForm tenant={tenant} />
        </Card>

        <div className="space-y-4">
          {isOwner && (
            <Card>
              <h2 className="mb-3 font-semibold">App login</h2>
              <TenantLoginPanel tenantId={tenant.id} hasLogin={Boolean(tenant.userId)} email={tenant.email} />
            </Card>
          )}

          <Card>
            <h2 className="font-semibold">Past stays</h2>
            {past.length === 0 ? (
              <p className="py-3 text-sm text-muted">No past stays.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {past.map((s) => (
                  <li key={s.id} className="py-3 text-sm">
                    <p className="font-medium">
                      Room {s.bed.room.roomNumber} · Bed {s.bed.label}
                    </p>
                    <p className="text-muted">
                      {dateText(s.checkInDate)} to {dateText(s.checkOutDate)} · {inr(s.monthlyRent)} / month
                    </p>
                    {(s.depositRefunded || s.depositDeduction) && (
                      <p className="text-muted">
                        Deposit returned {inr(s.depositRefunded)}
                        {s.depositDeduction ? ` · kept ${inr(s.depositDeduction)}` : ""}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
