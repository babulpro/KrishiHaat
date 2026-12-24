export type Role = "user" | "operator" | "admin";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Array<{
    path?: string;
    message?: string;
  }>;
}

export type SubscriptionPlan = "monthly" | "yearly";

export interface SubscriptionStatusData {
  isPremium: boolean;
  plan: SubscriptionPlan | null;
  status: string;
  currentPeriodEnd: string | null;
  activeBatchCount: number;
  freeActiveBatchLimit: number;
  activeBatchRemaining: number | null;
  plans: Record<SubscriptionPlan, { amount: number; currency: string }>;
}

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
  premiumPlan?: SubscriptionPlan;
  premiumStatus?: string;
  premiumCurrentPeriodEnd?: string;
  createdAt?: string;
}

export type CropCategory =
  | "Fruit"
  | "Vegetable"
  | "Rice & Grain"
  | "Fish"
  | "Honey & Dairy"
  | "Spice";

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
}

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export type BatchSort = "price-asc" | "price-desc" | "harvest-soonest";

export interface Batch {
  _id: string;
  cropId?: string;
  cropName: string;
  category?: CropCategory;
  title: string;
  description?: string;
  image?: string;
  district?: string;
  location?: {
    district?: string;
    address?: string;
  };
  deliveryWindow?: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  status: BatchStatus;
  operatorName?: string;
  operatorEmail?: string;
  farmName?: string;
  createdAt?: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type OrderPaymentStatus = "unpaid" | "paid" | "refund_pending";

export interface Order {
  _id: string;
  batchId: string;
  cropId?: string;
  batchTitle?: string;
  cropName?: string;
  harvestDate?: string;
  operatorEmail?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  address?: string;
  quantityKg: number;
  unitPrice?: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  tranId?: string;
  stripeSessionId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type PaymentRecordStatus =
  | "INIT"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_PENDING";

export type PaymentRecordType = "order" | "subscription";

export interface PaymentRecord {
  _id: string;
  type?: PaymentRecordType;
  orderId?: string;
  tranId: string;
  amount: number;
  currency?: string;
  status: PaymentRecordStatus;
  stripeSessionId?: string;
  stripeInvoiceId?: string;
  stripeSubscriptionId?: string;
  plan?: "monthly" | "yearly";
  buyerEmail?: string;
  operatorEmail?: string;
  cropName?: string;
  createdAt?: string;
}

export interface BatchListData {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CropListData {
  crops: Crop[];
}

export interface OrderListData {
  orders: Order[];
}

export interface PaymentListData {
  payments: PaymentRecord[];
}

export interface AdminUsersData {
  users: User[];
}

export interface AdminBatchesData {
  batches: Batch[];
}

export interface AdminPaymentsData {
  payments: PaymentRecord[];
  summary?: {
    totalPaidRevenue?: number;
    paidPaymentsCount?: number;
    orderRevenue?: number;
    orderPaymentsCount?: number;
    subscriptionRevenue?: number;
    subscriptionPaymentsCount?: number;
  };
}

export interface BatchOrdersSummary {
  totalOrders: number;
  totalKgSold: number;
  kgLeft: number;
  paidRevenue: number;
  orderStatusCounts?: Record<string, number>;
}

export interface BatchOrdersData {
  batch: Batch;
  orders: Order[];
  summary: BatchOrdersSummary;
}

export interface StatsChartPoint {
  label: string;
  value: number;
  payments?: number;
}

export interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgListed: number;
  totalKgSold: number;
  availableKg: number;
  totalOrders?: number;
  paidOrdersCount?: number;
  unpaidOrdersCount?: number;
  unpaidRevenue?: number;
  refundPendingOrdersCount?: number;
  totalRevenue: number;
  paidPaymentsCount: number;
}

export interface OperatorOrdersSummary {
  totalOrders: number;
  paidOrdersCount: number;
  paidRevenue: number;
  unpaidOrdersCount: number;
  unpaidRevenue: number;
  refundPendingOrdersCount: number;
  refundPendingRevenue: number;
}

export interface OperatorOrdersData {
  orders: Order[];
  summary: OperatorOrdersSummary;
}

export interface AdminStats {
  users: {
    total: number;
    buyers: number;
    operators: number;
    verifiedOperators: number;
    pendingOperators: number;
  };
  crops: {
    total: number;
    active: number;
  };
  batches: {
    total: number;
    open: number;
    dispatched: number;
    delivered: number;
    cancelled: number;
  };
  payments: {
    totalPaidRevenue: number;
    paidPaymentsCount: number;
    orderRevenue?: number;
    orderPaymentsCount?: number;
    subscriptionRevenue?: number;
    subscriptionPaymentsCount?: number;
  };
  chart: {
    revenueByCrop: StatsChartPoint[];
    revenueByMonth: StatsChartPoint[];
  };
}

export interface AiSuggestedBatch {
  id: string;
  cropName?: string;
  title?: string;
  category?: CropCategory;
  pricePerKg?: number;
  minOrderKg?: number;
  availableKg?: number;
  harvestDate?: string;
  deliveryWindow?: string;
  district?: string;
  farmName?: string;
  status?: BatchStatus;
}

export interface AiAssistantData {
  reply: string;
  suggestedBatches?: AiSuggestedBatch[];
  totalOpenBatchesConsidered?: number;
}

export interface AiHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiAssistantPayload {
  message: string;
  history?: AiHistoryMessage[];
}

export interface BatchQuery {
  search?: string;
  cropId?: string;
  category?: CropCategory | "";
  district?: string;
  sort?: BatchSort | "";
  page?: number;
  limit?: number;
}
