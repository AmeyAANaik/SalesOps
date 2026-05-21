export type PaymentMode = 'cash' | 'upi' | 'cheque' | 'neft' | 'rtgs';

export interface Collection {
  id: string;
  outletId: string;
  outletName: string;
  salesmanId: string;
  distributorId: string;
  collectionDate: string;
  amount: number;
  paymentMode: PaymentMode;
  referenceNumber?: string;
  chequeDate?: string;
  bankName?: string;
  remarks?: string;
  invoiceIds: string[];
}

export interface OutstandingEntry {
  outletId: string;
  outletName: string;
  invoiceId: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  invoiceAmount: number;
  paidAmount: number;
  balanceAmount: number;
  daysOverdue: number;
  agingBucket: '0-30' | '31-60' | '61-90' | '90+';
}
