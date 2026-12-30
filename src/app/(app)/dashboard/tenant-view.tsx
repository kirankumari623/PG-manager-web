import { Badge, Card, Empty, PageTitle, Stat } from "@/components/ui";
import { dateText, inr, label } from "@/lib/format";
import type { TenantDashboard } from "@/lib/types";

export function TenantView({ data }: { data: TenantDashboard }) {
  const { stay, dues, pg } = data;
  const room = stay?.bed.room;
  const overdue = Number(dues.overdueAmount) > 0;

  return (
    <>
      <PageTitle title={`Hello, ${data.tenant.name.split(" ")[0]}`} subtitle={room ? `${room.property.name} · Room ${room.roomNumber}, Bed ${stay!.bed.label}` : pg.name} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total due" value={inr(dues.totalDue)} note={dues.openBillCount ? `${dues.openBillCount} open bill${dues.openBillCount === 1 ? "" : "s"}` : "All paid up"} />
        <Stat
          label="Overdue"
          value={<span className={overdue ? "text-bad" : ""}>{inr(dues.overdueAmount)}</span>}
          note={overdue ? "Please pay as soon as you can" : "Nothing overdue"}
        />
        <Stat label="Next due date" value={dues.nextDueDate ? dateText(dues.nextDueDate) : "-"} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Bills to pay</h2>
          {data.openBills.length === 0 ? (
            <Empty>You have no unpaid bills.</Empty>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {data.openBills.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.description || label(b.type)}</p>
                    <p className="text-muted">Due {dateText(b.dueDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{inr(b.balance)}</p>
                    {b.isOverdue ? <Badge tone="bad">Overdue</Badge> : b.status === "PARTIAL" ? <Badge tone="warn">Part paid</Badge> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-muted">Pay your owner directly (UPI, cash or bank). They record it and you get a receipt here.</p>
        </Card>

        <Card>
          <h2 className="font-semibold">Recent payments</h2>
          {data.recentPayments.length === 0 ? (
            <Empty>No payments yet.</Empty>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {data.recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.bill?.description || (p.bill ? label(p.bill.type) : "Payment")}</p>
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

        {stay && room && (
          <Card>
            <h2 className="font-semibold">Your stay</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-muted">Monthly rent</dt>
                <dd className="font-medium">{inr(stay.monthlyRent)}</dd>
              </div>
              <div>
                <dt className="text-muted">Security deposit</dt>
                <dd className="font-medium">{inr(stay.securityDeposit)}</dd>
              </div>
              <div>
                <dt className="text-muted">Checked in</dt>
                <dd className="font-medium">{dateText(stay.checkInDate)}</dd>
              </div>
              <div>
                <dt className="text-muted">Room</dt>
                <dd className="font-medium">
                  {label(room.sharingType)}
                  {room.hasAC ? ", AC" : ""}
                  {room.hasAttachedBath ? ", attached bath" : ""}
                </dd>
              </div>
              {stay.expectedCheckOutDate && (
                <div className="col-span-2">
                  <dt className="text-muted">Leaving on</dt>
                  <dd className="font-medium">{dateText(stay.expectedCheckOutDate)}</dd>
                </div>
              )}
            </dl>
          </Card>
        )}

        <Card>
          <h2 className="font-semibold">Contact your PG</h2>
          <p className="mt-2 text-sm font-medium">{pg.name}</p>
          <p className="text-sm text-muted">
            {pg.phone ?? "No phone added"}
            {pg.email ? ` · ${pg.email}` : ""}
          </p>
        </Card>
      </div>
    </>
  );
}
