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
  deliveryCharge?: number;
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
  batchTitle?: string;
  cropName?: string;
  image?: string;
  harvestDate?: string;
  operatorEmail?: string;
  farmName?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  deliveryAddress?: string;
  deliveryDistrict?: string;
  quantityKg: number;
  pricePerKg?: number;
  deliveryCharge?: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  tranId?: string;
  stripeSessionId?: string;
  createdAt?: string;
}

export type PaymentRecordStatus =
  | "INIT"
  | "PAID"
  | "VALID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_PENDING";

export interface PaymentRecord {
  _id: string;
  orderId?: string;
  batchId?: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency?: string;
  status: PaymentRecordStatus;
  cardType?: string;
  paymentMethod?: string;
  stripeSessionId?: string;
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

export interface OperatorStats {
  totalBatches?: number;
  openBatches?: number;
  totalKgSold?: number;
  totalRevenue?: number;
  [key: string]: unknown;
}

export interface AdminStats {
  totalUsers?: number;
  totalOperators?: number;
  pendingVerificationOperators?: number;
  totalBatches?: number;
  totalRevenue?: number;
  chart?: Array<{ label: string; value: number }>;
  [key: string]: unknown;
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

export interface BatchQuery {
  search?: string;
  category?: CropCategory | "";
  district?: string;
  sort?: BatchSort | "";
  page?: number;
  limit?: number;
}
