export type ProductCategory = "dry-fruits" | "millets" | "specialty" | "gift-boxes" | "seasonal";

export type TargetAudience = "children" | "young-adults" | "women" | "men" | "older-adults" | "all";

export interface NutritionInfo {
  servingSize: string; // e.g. "1 Laddu (35g)"
  caloriesApprox: number;
  proteinG: number;
  carbsG: number;
  healthyFatsG: number;
  dietaryFiberG: number;
  sugarG: number; // natural sugar from dates/figs/jaggery
  sweetenerType: string; // e.g. "Medjool Dates & Fig (Zero Added Sugar)", "Desi Khand", "Organic Jaggery"
}

export interface LadduProduct {
  id: string;
  name: string;
  hindiName?: string;
  category: ProductCategory;
  categoryLabel: string;
  tagline: string;
  description: string;
  ingredients: string[];
  keyBenefits: string[];
  targetAudience: TargetAudience[];
  nutrition: NutritionInfo;
  price: number; // in INR
  weight: string; // e.g. "400g (approx 10-12 laddus)"
  badges: string[];
  inStock: boolean;
  featured: boolean;
  chakraTheme?: {
    chakraName: string;
    chakraMeaning: string;
    accentColor: string;
  };
  storageInstructions: string;
  allergenWarning: string;
  image?: string;
  gallery?: string[];
}

export interface CartItem {
  product: LadduProduct;
  quantity: number;
}

export type OrderStatus = "Received" | "Preparing" | "Packed" | "Dispatched" | "Delivered" | "Cancelled";

export interface CustomerOrder {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: "cod" | "upi";
  paymentStatus?: "Pending" | "Paid";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderNotes?: string;
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note?: string;
  }[];
  createdAt: string;
}

export type ConsultationStatus = "Pending Review" | "Confirmed" | "Completed" | "Rescheduled";

export interface ConsultationBooking {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  topic: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  status: ConsultationStatus;
  fee?: number;
  paymentStatus?: "Pending" | "Paid";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

export type UserRole = "admin" | "staff";

export interface AppUser {
  id: string;
  name: string;
  username: string;
  email?: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
  updatedAt?: string;
}

export type SafeUser = Omit<AppUser, "passwordHash">;

export type BillType = "PI" | "BILL";
export type BillStatus = "Draft" | "Sent" | "Paid" | "Cancelled";

export interface BillLineItem {
  productId?: string;
  name: string;
  weight?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface CustomerBill {
  id: string;
  billNumber: string;
  billType: BillType;
  status: BillStatus;
  issueDate: string;
  dueDate?: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city?: string;
  pincode?: string;
  gstin?: string;
  items: BillLineItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod?: "upi" | "cod" | "bank_transfer" | "cash";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory =
  | "Raw Materials"
  | "Packaging"
  | "Shipping & Delivery"
  | "Kitchen & Utilities"
  | "Marketing"
  | "Staff & Labor"
  | "Other";

export interface BusinessExpense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paymentMethod?: "upi" | "cash" | "bank_transfer" | "card";
  vendor?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  products: LadduProduct[];
  orders: CustomerOrder[];
  consultations: ConsultationBooking[];
  users?: AppUser[];
  bills?: CustomerBill[];
  expenses?: BusinessExpense[];
}
