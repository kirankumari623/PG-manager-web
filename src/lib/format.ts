const TZ = "Asia/Kolkata";

// 6000 or "6000.00" -> "₹6,000"
export function inr(value: string | number | null | undefined) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n);
}

// "2026-12-05T00:00:00.000Z" -> "5 Dec 2026"
export function dateText(value: string | null | undefined) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(new Date(value));
}

// "2026-12" -> "December 2026"
export function monthText(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}

// "BILL_TYPE" -> "Bill type"
export function label(value: string) {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type Tone = "ok" | "warn" | "bad" | "neutral" | "brand";

export const bedTone: Record<string, Tone> = { AVAILABLE: "ok", OCCUPIED: "brand", RESERVED: "warn", MAINTENANCE: "neutral" };
export const tenantTone: Record<string, Tone> = { PENDING: "neutral", ACTIVE: "ok", NOTICE_PERIOD: "warn", CHECKED_OUT: "neutral" };

export const tenantStatusText: Record<string, string> = {
  PENDING: "Not checked in",
  ACTIVE: "Staying",
  NOTICE_PERIOD: "On notice",
  CHECKED_OUT: "Checked out",
};

// Today's date in India as YYYY-MM-DD, for date inputs.
export function todayInput() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

export const billStatusText: Record<string, string> = { UNPAID: "Unpaid", PARTIAL: "Part paid", PAID: "Paid", CANCELLED: "Cancelled" };

// Overdue is not a real status on the backend: it is "not fully paid and past the due date".
export function billBadge(bill: { status: string; isOverdue: boolean }): { tone: Tone; text: string } {
  if (bill.status === "PAID") return { tone: "ok", text: "Paid" };
  if (bill.status === "CANCELLED") return { tone: "neutral", text: "Cancelled" };
  if (bill.isOverdue) return { tone: "bad", text: bill.status === "PARTIAL" ? "Overdue (part paid)" : "Overdue" };
  if (bill.status === "PARTIAL") return { tone: "warn", text: "Part paid" };
  return { tone: "neutral", text: "Unpaid" };
}

// What a bill is for, in words: "Rent for 2026-12", "Electricity", ...
export function billTitle(bill: { type: string; description: string | null }) {
  return bill.description || label(bill.type);
}

// The current month in India, as YYYY-MM.
export function currentMonthInput() {
  return todayInput().slice(0, 7);
}

// First and last day of a YYYY-MM month, as YYYY-MM-DD.
export function monthBounds(month: string) {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, "0")}` };
}

export const complaintStatusText: Record<string, string> = { OPEN: "Open", IN_PROGRESS: "In progress", RESOLVED: "Resolved", CLOSED: "Closed" };
export const complaintTone: Record<string, Tone> = { OPEN: "bad", IN_PROGRESS: "warn", RESOLVED: "ok", CLOSED: "neutral" };
export const priorityTone: Record<string, Tone> = { LOW: "neutral", MEDIUM: "warn", HIGH: "bad" };
export const enquiryTone: Record<string, Tone> = { NEW: "brand", CONTACTED: "warn", CLOSED: "neutral" };

// "2026-12-30T10:15:00.000Z" -> "30 Dec 2026, 3:45 pm"
export function dateTimeText(value: string | null | undefined) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: TZ }).format(new Date(value));
}
