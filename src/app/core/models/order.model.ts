export type OrderStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'invoiced' | 'dispatched' | 'delivered' | 'partial';

export interface OrderItem {
  skuId: string;
  skuName: string;
  skuCode: string;
  uom: string;
  qty: number;
  price: number;
  discount: number;
  schemeId?: string;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  outletId: string;
  outletName: string;
  salesmanId: string;
  salesmanName: string;
  distributorId: string;
  orderDate: string;
  status: OrderStatus;
  items: OrderItem[];
  subTotal: number;
  totalDiscount: number;
  taxAmount: number;
  grandTotal: number;
  notes?: string;
  rejectionReason?: string;
}
