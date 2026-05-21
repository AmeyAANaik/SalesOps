import { Scheme } from '../../core/models';

export const MOCK_SCHEMES: Scheme[] = [
  {
    id: 'sch1', name: 'Detergent Summer Offer', type: 'flat_discount',
    validFrom: '2026-05-01', validTo: '2026-05-31',
    applicableSkuIds: ['sku1', 'sku2'], applicableOutletTypes: ['general_trade', 'wholesale'],
    flatDiscountPercent: 5, isActive: true,
    description: '5% flat discount on detergent range throughout May',
  },
  {
    id: 'sch2', name: 'Personal Care Slab Scheme', type: 'slab_discount',
    validFrom: '2026-05-15', validTo: '2026-06-15',
    applicableSkuIds: ['sku3', 'sku4', 'sku7'], applicableOutletTypes: ['general_trade', 'modern_trade'],
    slabs: [
      { minQty: 12, maxQty: 23, discountPercent: 3 },
      { minQty: 24, maxQty: 47, discountPercent: 5 },
      { minQty: 48, discountPercent: 8 },
    ],
    isActive: true, description: 'Volume-based discount on Personal Care',
  },
  {
    id: 'sch3', name: 'Noodles Free Goods Scheme', type: 'free_goods',
    validFrom: '2026-05-01', validTo: '2026-05-31',
    applicableSkuIds: ['sku5'], applicableOutletTypes: ['general_trade'],
    freeGoodsSkuId: 'sku5', freeGoodsQty: 4,
    slabs: [{ minQty: 48, discountPercent: 0 }],
    isActive: true, description: 'Buy 48 get 4 free — Knorr Noodles',
  },
];
