// Shapes of what the backend returns. Money arrives as text (e.g. "6000.00").
export type Role = "PLATFORM_ADMIN" | "OWNER" | "STAFF" | "TENANT";

export interface Plan {
  status: "TRIALING" | "ACTIVE" | "EXPIRED";
  daysLeft: number;
  endsOn: string;
  canMakeChanges: boolean;
  priceMonthly: string;
  trialEndsOn: string;
  paidUntil: string | null;
}

export interface Me {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  organizationId: string | null;
  organization: { id: string; name: string; phone: string | null; email: string | null } | null;
  subscription: Plan | null;
}

export interface OwnerDashboard {
  month: string;
  occupancy: { total: number; occupied: number; available: number; reserved: number; maintenance: number; occupancyPercent: number };
  tenants: { active: number; onNotice: number; pending: number; checkedOut: number };
  rent: {
    billed: string;
    collected: string;
    pending: string;
    billCount: number;
    collectionPercent: number;
    receivedInMonth: { amount: string; paymentCount: number };
  };
  overdue: {
    billCount: number;
    amount: string;
    topTenants: { tenantId: string; name: string | null; phone: string | null; amount: string; billCount: number; oldestDueDate: string | null }[];
  };
  complaints: { open: number; inProgress: number };
  upcomingVacancies: { stayId: string; tenantName: string; roomNumber: string; bedLabel: string; expectedCheckOutDate: string }[];
  recentPayments: { paymentId: string; receiptNumber: string; amount: string; method: string; paidAt: string; tenantName: string }[];
}

export interface TenantBill {
  id: string;
  type: string;
  description: string | null;
  periodMonth: string | null;
  amount: string;
  paidAmount: string;
  dueDate: string;
  status: string;
  balance: string;
  isOverdue: boolean;
}

export interface TenantDashboard {
  tenant: { id: string; name: string; phone: string | null; email: string | null; status: string };
  pg: { name: string; phone: string | null; email: string | null };
  stay: {
    checkInDate: string;
    expectedCheckOutDate: string | null;
    monthlyRent: string;
    securityDeposit: string;
    bed: {
      label: string;
      room: {
        roomNumber: string;
        floor: number;
        sharingType: string;
        hasAC: boolean;
        hasAttachedBath: boolean;
        property: { name: string; addressLine: string; city: string };
      };
    };
  } | null;
  dues: { totalDue: string; overdueAmount: string; openBillCount: number; nextDueDate: string | null };
  openBills: TenantBill[];
  recentPayments: { id: string; receiptNumber: string; amount: string; method: string; paidAt: string; bill: { type: string; description: string | null } | null }[];
}

// ---- Properties, rooms, beds ----
export type BedStatus = "AVAILABLE" | "OCCUPIED" | "RESERVED" | "MAINTENANCE";
export type SharingType = "SINGLE" | "DOUBLE" | "TRIPLE" | "QUAD" | "DORMITORY";
export type GenderPolicy = "ANY" | "MALE_ONLY" | "FEMALE_ONLY";

export interface Bed {
  id: string;
  roomId: string;
  label: string;
  monthlyRent: string;
  securityDeposit: string;
  status: BedStatus;
  availableFrom: string | null;
}

export interface Room {
  id: string;
  propertyId: string;
  roomNumber: string;
  floor: number;
  sharingType: SharingType;
  hasAttachedBath: boolean;
  hasAC: boolean;
  beds: Bed[];
}

export interface Property {
  id: string;
  name: string;
  addressLine: string;
  city: string;
  state: string | null;
  pincode: string | null;
  isActive: boolean;
  isListed: boolean;
  locality: string | null;
  description: string | null;
  genderPolicy: GenderPolicy;
  amenities: string[];
  contactPhone: string | null;
}

export interface PropertyWithRooms extends Property {
  rooms: Room[];
}

export interface OccupancyCounts {
  total: number;
  occupied: number;
  available: number;
  reserved: number;
  maintenance: number;
  occupancyPercent: number;
}

export interface Occupancy {
  overall: OccupancyCounts;
  properties: (OccupancyCounts & { propertyId: string; name: string })[];
}

// ---- Tenants and stays ----
export type TenantStatus = "PENDING" | "ACTIVE" | "NOTICE_PERIOD" | "CHECKED_OUT";

export interface Stay {
  id: string;
  tenantId: string;
  bedId: string;
  checkInDate: string;
  noticeDate: string | null;
  expectedCheckOutDate: string | null;
  checkOutDate: string | null;
  monthlyRent: string;
  securityDeposit: string;
  depositRefunded: string | null;
  depositDeduction: string | null;
  notes: string | null;
  bed: { id: string; label: string; room: { id: string; roomNumber: string; propertyId: string } };
  tenant?: { id: string; name: string; phone: string; status: TenantStatus };
}

export interface Tenant {
  id: string;
  userId: string | null;
  name: string;
  phone: string;
  email: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  idProofType: string | null;
  idProofNumber: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  status: TenantStatus;
}

export interface TenantListItem extends Tenant {
  currentStay: Stay | null;
}

export interface TenantDetail extends Tenant {
  currentStay: Stay | null;
  stays: Stay[];
}

export interface AvailableBed extends Bed {
  room: { id: string; roomNumber: string; floor: number; propertyId: string };
}

// ---- Bills and payments ----
export type BillStatus = "UNPAID" | "PARTIAL" | "PAID" | "CANCELLED";
export type BillType = "RENT" | "ELECTRICITY" | "LATE_FEE" | "OTHER";

export interface Bill {
  id: string;
  stayId: string;
  tenantId: string;
  type: BillType;
  periodMonth: string | null;
  amount: string;
  paidAmount: string;
  dueDate: string;
  status: BillStatus;
  description: string | null;
  balance: string;
  isOverdue: boolean;
  tenant: { id: string; name: string; phone: string };
  stay: { id: string; bed: { label: string; room: { roomNumber: string; propertyId: string } } };
}

export interface Payment {
  id: string;
  billId: string;
  tenantId: string;
  amount: string;
  method: string;
  reference: string | null;
  paidAt: string;
  receiptNumber: string;
  notes: string | null;
}

export interface BillDetail extends Bill {
  payments: Payment[];
}

export interface PaymentRow extends Payment {
  tenant: { id: string; name: string; phone: string };
  bill: { id: string; type: BillType; description: string | null; periodMonth: string | null };
}

export interface Receipt {
  receiptNumber: string;
  paidAt: string;
  amount: string;
  method: string;
  reference: string | null;
  notes: string | null;
  organization: { name: string; phone: string | null; email: string | null };
  tenant: { id: string; name: string; phone: string; email: string | null };
  bill: {
    id: string;
    type: BillType;
    description: string | null;
    periodMonth: string | null;
    amount: string;
    paidAmount: string;
    status: BillStatus;
    balanceNow: string;
    stay: { bed: { label: string; room: { roomNumber: string } } };
  };
  receivedBy: string | null;
}

// ---- Complaints, announcements, enquiries ----
export type ComplaintStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type ComplaintPriority = "LOW" | "MEDIUM" | "HIGH";

export interface Complaint {
  id: string;
  tenantId: string;
  propertyId: string | null;
  roomNumber: string | null;
  category: string;
  priority: ComplaintPriority;
  title: string;
  description: string;
  status: ComplaintStatus;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  tenant: { id: string; name: string; phone: string; email?: string | null };
  property: { id: string; name: string } | null;
}

export interface ComplaintListItem extends Complaint {
  _count: { comments: number };
}

export interface ComplaintComment {
  id: string;
  authorRole: Role;
  body: string;
  createdAt: string;
  author: { name: string } | null;
}

export interface ComplaintDetail extends Complaint {
  comments: ComplaintComment[];
}

export interface ComplaintCounts {
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

export interface Announcement {
  id: string;
  propertyId: string | null;
  title: string;
  body: string;
  isPinned: boolean;
  expiresOn: string | null;
  emailedAt: string | null;
  createdAt: string;
  property: { id: string; name: string } | null;
}

export type EnquiryStatus = "NEW" | "CONTACTED" | "CLOSED";

export interface Enquiry {
  id: string;
  propertyId: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: EnquiryStatus;
  createdAt: string;
  property: { id: string; name: string };
}
