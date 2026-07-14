export type Role = 'ADMIN' | 'STAFF';
export type PaymentMode = 'CASH' | 'ONLINE' | 'SPLIT' | 'CREDIT';

export interface AuthUser {
  token: string;
  userId: number;
  username: string;
  name: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface Variety {
  id: number;
  name: string;
  defaultGstRate: number;
  active: boolean;
}

export interface Supplier {
  id: number;
  name: string;
  phone?: string;
  address?: string;
  gstin?: string;
}

export interface Customer {
  id: number;
  name: string;
  phone?: string;
  gstin?: string;
  address?: string;
  creditBalance: number;
}

export interface StockEntry {
  id: number;
  entryDate: string;
  varietyId: number;
  varietyName: string;
  supplierId?: number;
  supplierName?: string;
  quantityKg: number;
  pricePerKg: number;
  notes?: string;
}

export interface CurrentStockRow {
  varietyId: number;
  varietyName: string;
  totalInKg: number;
  soldKg: number;
  remainingKg: number;
  avgCostPerKg: number;
}

export interface BillItem {
  id?: number;
  varietyId: number;
  varietyName?: string;
  quantityKg: number;
  pricePerKg: number;
  gstRate: number;
  lineSubtotal?: number;
  lineGst?: number;
  lineTotal?: number;
}

export interface Bill {
  id: number;
  billNumber: string;
  billDate: string;
  customerId?: number;
  customerName: string;
  customerPhone?: string;
  customerGstin?: string;
  customerAddress?: string;
  subtotal: number;
  gstAmount: number;
  total: number;
  paidAmount: number;
  balance: number;
  paymentMode: PaymentMode;
  status: string;
  createdBy?: string;
  items: BillItem[];
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface DashboardSummary {
  todaySalesTotal: number;
  todayBillCount: number;
  todayCashTotal: number;
  todayOnlineTotal: number;
  todayCreditTotal: number;
  outstandingCredit: number;
  topVarietiesToday: { varietyName: string; quantityKg: number; revenue: number }[];
  currentStock: CurrentStockRow[];
}

export interface SalesReport {
  from: string;
  to: string;
  totalRevenue: number;
  billCount: number;
  byVariety: { varietyName: string; quantityKg: number; revenue: number }[];
  byDay: { day: string; total: number }[];
  byMode: { mode: PaymentMode; total: number }[];
}

export interface StockReport {
  from: string;
  to: string;
  rows: { varietyName: string; opening: number; incoming: number; sold: number; closing: number }[];
}

export interface ProfitReport {
  from: string;
  to: string;
  totalRevenue: number;
  totalCogs: number;
  grossProfit: number;
  marginPercent: number;
  byVariety: { varietyName: string; quantityKg: number; revenue: number; cogs: number; profit: number }[];
}

export interface AppUser {
  id: number;
  name: string;
  username: string;
  role: Role;
  active: boolean;
  mustChangePassword: boolean;
}

export interface Settings {
  shopName: string;
  address?: string;
  gstin?: string;
  phone?: string;
  logoPath?: string;
  defaultGstRate: number;
  billNumberPrefix?: string;
  stateCode?: string;
}
