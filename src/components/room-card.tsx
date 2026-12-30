"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";
import { bedTone, dateText, inr, label } from "@/lib/format";
import type { Bed, Room } from "@/lib/types";
import { Alert, Badge, Button, Card, CheckField, Field, SelectField, TextButton } from "@/components/ui";
import { SHARING_OPTIONS } from "@/components/add-room-form";

export type TenantByBed = Record<string, { id: string; name: string }>;

export function RoomCard({ room, tenantByBed, isOwner }: { room: Room; tenantByBed: TenantByBed; isOwner: boolean }) {
  const { run, loading, error } = useAction();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);

  async function deleteRoom() {
    if (!window.confirm(`Delete room ${room.roomNumber} and its beds? This cannot be undone.`)) return;
    await run(() => api(`/rooms/${room.id}`, { method: "DELETE" }));
  }

  const beds = [...room.beds].sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">Room {room.roomNumber}</h3>
          <p className="text-sm text-muted">
            Floor {room.floor} · {label(room.sharingType)}
            {room.hasAC ? " · AC" : ""}
            {room.hasAttachedBath ? " · Attached bath" : ""}
          </p>
        </div>
        {isOwner && (
          <div className="flex gap-4">
            <TextButton onClick={() => setEditing(!editing)}>{editing ? "Close" : "Edit room"}</TextButton>
            <TextButton tone="bad" onClick={deleteRoom} disabled={loading}>
              Delete
            </TextButton>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {editing && <EditRoomForm room={room} onDone={() => setEditing(false)} />}

      <ul className="mt-3 divide-y divide-line">
        {beds.map((bed) => (
          <BedRow key={bed.id} bed={bed} tenant={tenantByBed[bed.id]} isOwner={isOwner} />
        ))}
      </ul>

      {isOwner &&
        (adding ? (
          <AddBedForm roomId={room.id} nextLabel={String(beds.length + 1)} onDone={() => setAdding(false)} />
        ) : (
          <div className="mt-3">
            <TextButton onClick={() => setAdding(true)}>+ Add a bed</TextButton>
          </div>
        ))}
    </Card>
  );
}

function EditRoomForm({ room, onDone }: { room: Room; onDone: () => void }) {
  const { run, loading, error, fields } = useAction();
  const [form, setForm] = useState({
    roomNumber: room.roomNumber,
    floor: String(room.floor),
    sharingType: room.sharingType as string,
    hasAC: room.hasAC,
    hasAttachedBath: room.hasAttachedBath,
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(() =>
      api(`/rooms/${room.id}`, {
        method: "PATCH",
        body: { roomNumber: form.roomNumber.trim(), floor: Number(form.floor || 0), sharingType: form.sharingType, hasAC: form.hasAC, hasAttachedBath: form.hasAttachedBath },
      })
    );
    if (result.ok) onDone();
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 grid gap-3 rounded-lg bg-subtle p-4 sm:grid-cols-2" noValidate>
      {error && (
        <div className="sm:col-span-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <Field id={`er-n-${room.id}`} label="Room number" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} error={fields.roomNumber?.[0]} />
      <Field id={`er-f-${room.id}`} label="Floor" type="number" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} />
      <SelectField id={`er-s-${room.id}`} label="Sharing" value={form.sharingType} onChange={(e) => setForm({ ...form, sharingType: e.target.value })}>
        {SHARING_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </SelectField>
      <div className="flex flex-col justify-end gap-2">
        <CheckField id={`er-ac-${room.id}`} label="Air conditioned" checked={form.hasAC} onChange={(e) => setForm({ ...form, hasAC: e.target.checked })} />
        <CheckField id={`er-b-${room.id}`} label="Attached bathroom" checked={form.hasAttachedBath} onChange={(e) => setForm({ ...form, hasAttachedBath: e.target.checked })} />
      </div>
      <p className="text-xs text-muted sm:col-span-2">Changing the sharing type does not add or remove beds. Use &quot;Add a bed&quot; or delete a free bed for that.</p>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" loading={loading}>
          Save room
        </Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function BedRow({ bed, tenant, isOwner }: { bed: Bed; tenant?: { id: string; name: string }; isOwner: boolean }) {
  const { run, loading, error, fields } = useAction();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ monthlyRent: bed.monthlyRent, securityDeposit: bed.securityDeposit, status: bed.status as string });
  const occupied = bed.status === "OCCUPIED";

  async function save(e: FormEvent) {
    e.preventDefault();
    const result = await run(() =>
      api(`/beds/${bed.id}`, {
        method: "PATCH",
        body: {
          monthlyRent: Number(form.monthlyRent),
          securityDeposit: Number(form.securityDeposit),
          ...(!occupied && form.status !== bed.status ? { status: form.status } : {}),
        },
      })
    );
    if (result.ok) setEditing(false);
  }

  async function remove() {
    if (!window.confirm(`Delete bed ${bed.label}?`)) return;
    await run(() => api(`/beds/${bed.id}`, { method: "DELETE" }));
  }

  return (
    <li className="py-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium">
            Bed {bed.label} <Badge tone={bedTone[bed.status]}>{label(bed.status)}</Badge>
          </p>
          <p className="text-muted">
            {inr(bed.monthlyRent)} / month · deposit {inr(bed.securityDeposit)}
            {occupied && tenant && (
              <>
                {" · "}
                <Link href={`/tenants/${tenant.id}`} className="font-medium text-brand underline">
                  {tenant.name}
                </Link>
              </>
            )}
            {occupied && bed.availableFrom && ` · free from ${dateText(bed.availableFrom)}`}
          </p>
        </div>
        {isOwner && (
          <div className="flex gap-4">
            <TextButton onClick={() => setEditing(!editing)}>{editing ? "Close" : "Edit"}</TextButton>
            {!occupied && (
              <TextButton tone="bad" onClick={remove} disabled={loading}>
                Delete
              </TextButton>
            )}
          </div>
        )}
      </div>

      {error && !editing && (
        <div className="mt-2">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {editing && (
        <form onSubmit={save} className="mt-3 grid gap-3 rounded-lg bg-subtle p-4 sm:grid-cols-3" noValidate>
          {error && (
            <div className="sm:col-span-3">
              <Alert tone="error">{error}</Alert>
            </div>
          )}
          <Field id={`b-r-${bed.id}`} label="Rent / month" type="number" min={0} value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })} error={fields.monthlyRent?.[0]} />
          <Field id={`b-d-${bed.id}`} label="Deposit" type="number" min={0} value={form.securityDeposit} onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })} error={fields.securityDeposit?.[0]} />
          {occupied ? (
            <p className="self-end text-xs text-muted">Occupied beds change status by check-in and check-out.</p>
          ) : (
            <SelectField id={`b-s-${bed.id}`} label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="AVAILABLE">Available</option>
              <option value="RESERVED">Reserved</option>
              <option value="MAINTENANCE">Maintenance</option>
            </SelectField>
          )}
          <p className="text-xs text-muted sm:col-span-3">New rent applies to future check-ins. A current tenant keeps the rent agreed at check-in.</p>
          <div className="flex gap-2 sm:col-span-3">
            <Button type="submit" loading={loading}>
              Save bed
            </Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}

function AddBedForm({ roomId, nextLabel, onDone }: { roomId: string; nextLabel: string; onDone: () => void }) {
  const { run, loading, error, fields } = useAction();
  const [form, setForm] = useState({ label: nextLabel, monthlyRent: "", securityDeposit: "" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await run(() =>
      api("/beds", { body: { roomId, label: form.label.trim(), monthlyRent: Number(form.monthlyRent), securityDeposit: Number(form.securityDeposit || 0) } })
    );
    if (result.ok) onDone();
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-3 rounded-lg bg-subtle p-4 sm:grid-cols-3" noValidate>
      {error && (
        <div className="sm:col-span-3">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <Field id={`ab-l-${roomId}`} label="Bed label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} error={fields.label?.[0]} />
      <Field id={`ab-r-${roomId}`} label="Rent / month" type="number" min={0} value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })} error={fields.monthlyRent?.[0]} required />
      <Field id={`ab-d-${roomId}`} label="Deposit" type="number" min={0} value={form.securityDeposit} onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })} />
      <div className="flex gap-2 sm:col-span-3">
        <Button type="submit" loading={loading}>
          Add bed
        </Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
