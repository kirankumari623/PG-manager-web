import type { Metadata } from "next";
import { getMe, serverGet } from "@/lib/server/session";
import type { OwnerDashboard, TenantDashboard } from "@/lib/types";
import { OwnerView } from "./owner-view";
import { TenantView } from "./tenant-view";
import { Card, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const me = await getMe();

  if (me.role === "TENANT") {
    const data = await serverGet<TenantDashboard>("/api/me/dashboard");
    return <TenantView data={data} />;
  }

  if (me.role === "OWNER" || me.role === "STAFF") {
    const { month } = await searchParams;
    const valid = month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
    const data = await serverGet<OwnerDashboard>(`/api/dashboard/owner${valid ? `?month=${month}` : ""}`);
    return <OwnerView data={data} />;
  }

  return (
    <>
      <PageTitle title="Platform admin" />
      <Card>
        <p className="text-sm text-muted">The admin screens (businesses and subscription payments) come in a later round. You can use the admin API in Postman for now.</p>
      </Card>
    </>
  );
}
