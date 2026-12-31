import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryActions } from "@/components/enquiry-actions";
import { Badge, Card, Empty, PageTitle } from "@/components/ui";
import { dateTimeText, enquiryTone, label } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { Enquiry } from "@/lib/types";

export const metadata: Metadata = { title: "Enquiries" };

const STATUSES = ["NEW", "CONTACTED", "CLOSED"];

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const { status: raw } = await searchParams;
  // No status in the address means the "New" tab.
  const status = raw === undefined ? "NEW" : STATUSES.includes(raw) ? raw : "ALL";

  const { enquiries, newCount } = await serverGet<{ enquiries: Enquiry[]; newCount: number }>(`/api/enquiries${status === "ALL" ? "" : `?status=${status}`}`);

  const tabs = [
    { value: "NEW", text: "New" },
    { value: "CONTACTED", text: "Contacted" },
    { value: "CLOSED", text: "Closed" },
    { value: "ALL", text: "All" },
  ];

  return (
    <>
      <PageTitle title="Enquiries" subtitle="People who found your PG in room search and left their details. Call them back." />

      <nav aria-label="Enquiry status" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={`/enquiries?status=${t.value}`}
            aria-current={status === t.value ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${
              status === t.value ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {t.text}
            {t.value === "NEW" && <span className="ml-1 opacity-80">{newCount}</span>}
          </Link>
        ))}
      </nav>

      {enquiries.length === 0 ? (
        <Card>
          <Empty>{status === "NEW" ? "No new enquiries." : "Nothing here."} Enquiries arrive when a PG is switched on under Properties, &quot;Show this PG in room search&quot;.</Empty>
        </Card>
      ) : (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <Card key={e.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold">{e.name}</h2>
                  <p className="mt-0.5 text-sm">
                    <a href={`tel:${e.phone}`} className="font-medium text-brand underline">
                      {e.phone}
                    </a>
                    {e.email && (
                      <>
                        {" · "}
                        <a href={`mailto:${e.email}`} className="text-brand underline">
                          {e.email}
                        </a>
                      </>
                    )}
                  </p>
                </div>
                <Badge tone={enquiryTone[e.status]}>{label(e.status)}</Badge>
              </div>
              {e.message && <p className="mt-3 whitespace-pre-line rounded-lg bg-subtle px-3 py-2 text-sm">{e.message}</p>}
              <p className="mt-3 text-xs text-muted">
                About {e.property.name} · {dateTimeText(e.createdAt)}
              </p>
              <div className="mt-3 border-t border-line pt-3">
                <EnquiryActions id={e.id} status={e.status} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
