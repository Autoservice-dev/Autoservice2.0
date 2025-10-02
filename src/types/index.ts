// Types for the Self-Ordering System

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  primaryColor: string;
  createdAt: string;
}

export interface Table {
  id: string;
  tenantId: string;
  number: string;
  qrCode: string;
  status: 'available' | 'occupied' | 'reserved';
}

export interface Category {
  id: string;
  tenantId: string;
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  order: number;
  imageUrl?: string;
}

export interface Item {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  price: number;
  imageUrl: string;
  available: boolean;
  popular?: boolean;
  preparationTime: number; // in minutes
  allergens?: string[];
}

export interface CartItem {
  item: Item;
  quantity: number;
  notes?: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  itemId: string;
  itemSnapshot: Item; // Snapshot of item at order time
  quantity: number;
  notes?: string;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  tenantId: string;
  tableId: string;
  orderNumber: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  estimatedTime?: number; // minutes
  createdAt: string;
  updatedAt: string;
}

export type Language = 'es' | 'en';

export type Theme = 'light' | 'dark';
