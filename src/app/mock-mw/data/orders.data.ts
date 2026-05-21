import { Order } from '../../core/models';

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord1', orderNumber: 'ORD-2026-0001', outletId: 'out1', outletName: 'Ram General Store',
    salesmanId: 'u3', salesmanName: 'Amit Salesman', distributorId: 'd1',
    orderDate: '2026-05-19', status: 'pending',
    items: [
      { skuId: 'sku1', skuName: 'Surf Excel 1kg', skuCode: 'HUL001', uom: 'piece', qty: 10, price: 100, discount: 0, lineTotal: 1000 },
      { skuId: 'sku3', skuName: 'Lifebuoy Soap 100g', skuCode: 'HUL003', uom: 'piece', qty: 24, price: 28, discount: 0, lineTotal: 672 },
    ],
    subTotal: 1672, totalDiscount: 0, taxAmount: 300.96, grandTotal: 1972.96,
  },
  {
    id: 'ord2', orderNumber: 'ORD-2026-0002', outletId: 'out2', outletName: 'Shyam Kirana',
    salesmanId: 'u3', salesmanName: 'Amit Salesman', distributorId: 'd1',
    orderDate: '2026-05-19', status: 'approved',
    items: [
      { skuId: 'sku5', skuName: 'Knorr Noodles 70g', skuCode: 'HUL005', uom: 'piece', qty: 48, price: 12, discount: 0, lineTotal: 576 },
      { skuId: 'sku6', skuName: 'Kissan Ketchup 500g', skuCode: 'HUL006', uom: 'piece', qty: 6, price: 88, discount: 0, lineTotal: 528 },
    ],
    subTotal: 1104, totalDiscount: 0, taxAmount: 55.2, grandTotal: 1159.20,
  },
  {
    id: 'ord3', orderNumber: 'ORD-2026-0003', outletId: 'out3', outletName: 'D-Mart Express',
    salesmanId: 'u3', salesmanName: 'Amit Salesman', distributorId: 'd1',
    orderDate: '2026-05-18', status: 'invoiced',
    items: [
      { skuId: 'sku4', skuName: 'Dove Shampoo 180ml', skuCode: 'HUL004', uom: 'piece', qty: 20, price: 155, discount: 0, lineTotal: 3100 },
      { skuId: 'sku7', skuName: "Pond's Face Wash 100ml", skuCode: 'HUL007', uom: 'piece', qty: 15, price: 78, discount: 0, lineTotal: 1170 },
    ],
    subTotal: 4270, totalDiscount: 0, taxAmount: 768.6, grandTotal: 5038.60,
  },
  {
    id: 'ord4', orderNumber: 'ORD-2026-0004', outletId: 'out5', outletName: 'Hotel Sagar Deluxe',
    salesmanId: 'u4', salesmanName: 'Priya Singh', distributorId: 'd1',
    orderDate: '2026-05-20', status: 'pending',
    items: [
      { skuId: 'sku10', skuName: 'Cornetto 60ml', skuCode: 'HUL010', uom: 'piece', qty: 100, price: 24, discount: 0, lineTotal: 2400 },
    ],
    subTotal: 2400, totalDiscount: 0, taxAmount: 120, grandTotal: 2520,
  },
];
