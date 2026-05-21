export type SchemeType = 'flat_discount' | 'slab_discount' | 'free_goods' | 'combo';

export interface Scheme {
  id: string;
  name: string;
  type: SchemeType;
  validFrom: string;
  validTo: string;
  applicableSkuIds: string[];
  applicableOutletTypes: string[];
  slabs?: SchemeSlab[];
  freeGoodsSkuId?: string;
  freeGoodsQty?: number;
  flatDiscountPercent?: number;
  isActive: boolean;
  description?: string;
}

export interface SchemeSlab {
  minQty: number;
  maxQty?: number;
  discountPercent: number;
}
