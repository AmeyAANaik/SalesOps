import { Invoice } from '../../core/models';

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 'inv1', invoiceNumber: 'INV-2026-0001', orderId: 'ord3',
    outletId: 'out3', outletName: 'D-Mart Express', distributorId: 'd1',
    invoiceDate: '2026-05-18', dueDate: '2026-06-17',
    status: 'dispatched', deliveryStatus: 'out_for_delivery',
    items: [
      { skuId: 'sku4', skuName: 'Dove Shampoo 180ml', qty: 20, uom: 'piece', price: 155, discount: 0, taxPercent: 18, lineTotal: 3100 },
      { skuId: 'sku7', skuName: "Pond's Face Wash 100ml", qty: 15, uom: 'piece', price: 78, discount: 0, taxPercent: 18, lineTotal: 1170 },
    ],
    subTotal: 4270, cgst: 384.3, sgst: 384.3, igst: 0, grandTotal: 5038.60,
    paidAmount: 0, balanceAmount: 5038.60,
  },
  {
    id: 'inv2', invoiceNumber: 'INV-2026-0002', orderId: 'ord2',
    outletId: 'out2', outletName: 'Shyam Kirana', distributorId: 'd1',
    invoiceDate: '2026-05-19', dueDate: '2026-06-18',
    status: 'delivered', deliveryStatus: 'delivered', deliveryDate: '2026-05-19',
    items: [
      { skuId: 'sku5', skuName: 'Knorr Noodles 70g', qty: 48, uom: 'piece', price: 12, discount: 0, taxPercent: 5, lineTotal: 576 },
      { skuId: 'sku6', skuName: 'Kissan Ketchup 500g', qty: 6, uom: 'piece', price: 88, discount: 0, taxPercent: 5, lineTotal: 528 },
    ],
    subTotal: 1104, cgst: 27.6, sgst: 27.6, igst: 0, grandTotal: 1159.20,
    paidAmount: 1159.20, balanceAmount: 0,
  },
];
