// ============================================
// Smart Small Restaurant Management System
// TypeScript Interfaces & Types
// ============================================

// ---------- Category ----------
export interface ICategory {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateCategoryInput = Pick<ICategory, "name" | "description">;

// ---------- Menu Item ----------
export interface IMenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string | ICategory;
  image: string;
  isAvailable: boolean;
  isVeg: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateMenuItemInput = Omit<IMenuItem, "_id" | "createdAt" | "updatedAt">;

// ---------- Table ----------
export type TableStatus = "available" | "occupied" | "reserved";

export interface ITable {
  _id: string;
  number: number;
  seats: number;
  status: TableStatus;
  createdAt: string;
  updatedAt: string;
}

export type CreateTableInput = Pick<ITable, "number" | "seats">;

// ---------- Order ----------
export type OrderStatus = "pending" | "preparing" | "served" | "completed" | "cancelled";
export type OrderType = "dine-in" | "waiter-assisted";

export interface IOrderItem {
  menuItem: string | IMenuItem;
  name: string;
  quantity: number;
  price: number;
}

export interface IOrder {
  _id: string;
  table: string | ITable;
  items: IOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  orderType: OrderType;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type CreateOrderInput = {
  table: string;
  items: { menuItem: string; name: string; quantity: number; price: number }[];
  orderType: OrderType;
  notes?: string;
};

// ---------- Admin ----------
export interface IAdmin {
  _id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

// ---------- Dashboard Stats ----------
export interface DashboardStats {
  totalMenuItems: number;
  totalCategories: number;
  totalTables: number;
  availableTables: number;
  occupiedTables: number;
  activeOrders: number;
  completedOrdersToday: number;
  todayRevenue: number;
}

// ---------- API Response ----------
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
