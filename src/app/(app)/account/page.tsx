import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/change-password-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge, Card, PageTitle } from "@/components/ui";
import { dateText, inr } from "@/lib/format";
import { getMe } from "@/lib/server/session";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const me = await getMe();
  const plan = me.subscription;

  return (
    <>
      <PageTitle title="Account" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Profile</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="font-medium">{me.name}</dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="font-medium">{me.email}</dd>
            </div>
            {me.phone && (
              <div>
                <dt className="text-muted">Phone</dt>
                <dd className="font-medium">{me.phone}</dd>
              </div>
            )}
            {me.organization && (
              <div>
                <dt className="text-muted">PG / business</dt>
                <dd className="font-medium">{me.organization.name}</dd>
              </div>
            )}
          </dl>
        </Card>

        <Card>
          <h2 className="font-semibold">Appearance</h2>
          <p className="mb-3 mt-1 text-sm text-muted">System follows your phone or computer setting, including when it switches at night.</p>
          <ThemeToggle showLabels />
        </Card>

        {plan && (me.role === "OWNER" || me.role === "STAFF") && (
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Plan</h2>
              <Badge tone={plan.status === "EXPIRED" ? "bad" : plan.status === "ACTIVE" ? "ok" : "warn"}>
                {plan.status === "TRIALING" ? "Free trial" : plan.status === "ACTIVE" ? "Active" : "Ended"}
              </Badge>
            </div>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-muted">{plan.status === "EXPIRED" ? "Ended on" : plan.status === "ACTIVE" ? "Paid until" : "Trial ends"}</dt>
                <dd className="font-medium">
                  {dateText(plan.endsOn)}
                  {plan.status !== "EXPIRED" && ` (${plan.daysLeft} day${plan.daysLeft === 1 ? "" : "s"} left)`}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Price</dt>
                <dd className="font-medium">{inr(plan.priceMonthly)} per month. Tenants are always free.</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted">Online payment is coming. Until then, the platform admin records your payment.</p>
          </Card>
        )}

        <Card>
          <h2 className="mb-3 font-semibold">Change password</h2>
          <ChangePasswordForm />
        </Card>
      </div>
    </>
  );
}
