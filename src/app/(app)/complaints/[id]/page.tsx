import type { Metadata } from "next";
import Link from "next/link";
import { CommentForm } from "@/components/comment-form";
import { ComplaintControls } from "@/components/complaint-controls";
import { Badge, Card, PageTitle } from "@/components/ui";
import { complaintStatusText, complaintTone, dateText, dateTimeText, label, priorityTone } from "@/lib/format";
import { requireStaff, serverGet } from "@/lib/server/session";
import type { ComplaintDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Complaint" };

export default async function ComplaintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff();
  const { complaint } = await serverGet<{ complaint: ComplaintDetail }>(`/api/complaints/${id}`);

  return (
    <>
      <Link href="/complaints" className="mb-3 inline-block text-sm font-medium text-brand underline">
        ← All complaints
      </Link>
      <PageTitle
        title={complaint.title}
        subtitle={`${label(complaint.category)} · raised ${dateText(complaint.createdAt)}`}
        action={
          <div className="flex gap-1.5">
            <Badge tone={priorityTone[complaint.priority]}>{label(complaint.priority)} priority</Badge>
            <Badge tone={complaintTone[complaint.status]}>{complaintStatusText[complaint.status]}</Badge>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">What the tenant said</h2>
          <p className="mt-2 whitespace-pre-line text-sm">{complaint.description}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
            <div>
              <dt className="text-muted">Tenant</dt>
              <dd className="font-medium">
                <Link href={`/tenants/${complaint.tenant.id}`} className="text-brand underline">
                  {complaint.tenant.name}
                </Link>
              </dd>
              <dd className="text-muted">{complaint.tenant.phone}</dd>
            </div>
            <div>
              <dt className="text-muted">Where</dt>
              <dd className="font-medium">
                {complaint.property?.name ?? "-"}
                {complaint.roomNumber ? ` · Room ${complaint.roomNumber}` : ""}
              </dd>
            </div>
            {complaint.resolvedAt && (
              <div className="col-span-2">
                <dt className="text-muted">Resolved on</dt>
                <dd className="font-medium">{dateText(complaint.resolvedAt)}</dd>
              </div>
            )}
          </dl>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Update this complaint</h2>
          <ComplaintControls complaint={complaint} />
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="font-semibold">Conversation</h2>
          {complaint.comments.length === 0 ? (
            <p className="py-3 text-sm text-muted">No replies yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {complaint.comments.map((c) => {
                const fromTenant = c.authorRole === "TENANT";
                return (
                  <li key={c.id} className={`rounded-lg px-4 py-3 text-sm ${fromTenant ? "bg-subtle" : "bg-brand-soft"}`}>
                    <p className="font-medium">
                      {c.author?.name ?? (fromTenant ? "Tenant" : "Staff")} <span className="font-normal text-muted">· {fromTenant ? "Tenant" : "You"} · {dateTimeText(c.createdAt)}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-line">{c.body}</p>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-5 border-t border-line pt-5">
            <CommentForm complaintId={complaint.id} />
          </div>
        </Card>
      </div>
    </>
  );
}
