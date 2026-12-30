import Link from "next/link";
import { MonthPicker } from "@/components/month-picker";
import { Badge, Card, Empty, PageTitle, ProgressBar, Stat } from "@/components/ui";
import { dateText, inr, label, monthText } from "@/lib/format";
import type { OwnerDashboard } from "@/lib/types";

export function OwnerView({ data }: { data: OwnerDashboard }) {
  const { occupancy, tenants, rent, overdue, complaints } = data;
  const openComplaints = complaints.open + complaints.inProgress;
  const noBeds = occupancy.total === 0;

  return (
    <>
      <PageTitle title="Dashboard" subtitle={monthText(data.month)} action={<MonthPicker month={data.month} />} />

      {noBeds && (
        <Card className="mb-6">
          <p className="text-sm">
            <strong>No rooms yet.</strong> <span className="text-muted">
              Add a property, rooms and beds on the{" "}
              <Link href="/properties" className="font-medium text-brand underline">
                Properties
              </Link>{" "}
              page, and the numbers here will fill in.
            </span>
          </p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat
          label="Occupancy"
          value={`${occupancy.occupied} / ${occupancy.total} beds`}
          note={`${occupancy.occupancyPercent}% full · ${occupancy.available} available`}
        >
          <ProgressBar percent={occupancy.occupancyPercent} label="Occupancy" />
        </Stat>

        <Stat label="Tenants" value={tenants.active} note={`${tenants.onNotice} on notice · ${tenants.pending} not checked in`} />

        <Stat label="Rent billed this month" value={inr(rent.billed)} note={`${inr(rent.collected)} collected · ${inr(rent.pending)} pending`}>
          <ProgressBar percent={rent.collectionPercent} label="Rent collected" />
        </Stat>

        <Stat
          label="Overdue"
          value={<span className={overdue.billCount ? "text-bad" : ""}>{inr(overdue.amount)}</span>}
          note={`${overdue.billCount} unpaid bill${overdue.billCount === 1 ? "" : "s"} past the due date`}
        />

        <Stat label="Received this month" value={inr(rent.receivedInMonth.amount)} note={`${rent.receivedInMonth.paymentCount} payment${rent.receivedInMonth.paymentCount === 1 ? "" : "s"}`} />

        <Stat label="Open complaints" value={openComplaints} note={`${complaints.open} new · ${complaints.inProgress} in progress`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Who owes the most</h2>
            <Link href="/bills?month=&status=OVERDUE" className="text-sm font-medium text-brand underline">
              See all overdue bills
            </Link>
          </div>
          {overdue.topTenants.length === 0 ? (
            <Empty>Nobody is overdue. 🎉</Empty>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="text-muted">
                  <tr>
                    <th className="pb-2 pr-4 font-medium">Tenant</th>
                    <th className="pb-2 pr-4 font-medium">Phone</th>
                    <th className="pb-2 pr-4 font-medium">Bills</th>
                    <th className="pb-2 pr-4 font-medium">Oldest due</th>
                    <th className="pb-2 text-right font-medium">Owes</th>
                  </tr>
                </thead>
                <tbody>
                  {overdue.topTenants.map((t) => (
                    <tr key={t.tenantId} className="border-t border-line">
                      <td className="py-2.5 pr-4 font-medium">{t.name ?? "-"}</td>
                      <td className="py-2.5 pr-4 text-muted">{t.phone ?? "-"}</td>
                      <td className="py-2.5 pr-4">{t.billCount}</td>
                      <td className="py-2.5 pr-4">{dateText(t.oldestDueDate)}</td>
                      <td className="py-2.5 text-right font-semibold text-bad">{inr(t.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold">Recent payments</h2>
          {data.recentPayments.length === 0 ? (
            <Empty>No payments yet.</Empty>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {data.recentPayments.map((p) => (
                <li key={p.paymentId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.tenantName}</p>
                    <p className="text-muted">
                      {dateText(p.paidAt)} · {label(p.method)} · {p.receiptNumber}
                    </p>
                  </div>
                  <span className="font-semibold text-ok">{inr(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold">Leaving soon</h2>
          {data.upcomingVacancies.length === 0 ? (
            <Empty>Nobody has given notice.</Empty>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {data.upcomingVacancies.map((v) => (
                <li key={v.stayId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{v.tenantName}</p>
                    <p className="text-muted">
                      Room {v.roomNumber} · Bed {v.bedLabel}
                    </p>
                  </div>
                  <Badge tone="warn">{dateText(v.expectedCheckOutDate)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
