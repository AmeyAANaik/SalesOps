export type InvoiceStatus = 'draft' | 'generated' | 'dispatched' | 'delivered' | 'partial' | 'cancelled';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  outletId: string;
  outletName: string;
  distributorId: string;
  invoiceDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  subTotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  grandTotal: number;
  paidAmount: number;
  balanceAmount: number;
  deliveryStatus?: 'packed' | 'out_for_delivery' | 'delivered' | 'partial' | 'failed';
  deliveryDate?: string;
  deliveryNotes?: string;
}

export interface InvoiceItem {
  skuId: string;
  skuName: string;
  qty: number;
  uom: string;
  price: number;
  discount: number;
  taxPercent: number;
  lineTotal: number;
}
