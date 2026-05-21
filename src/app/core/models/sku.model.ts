export type UOM = 'case' | 'piece' | 'kg' | 'litre' | 'dozen';

export interface Sku {
  id: string;
  code: string;
  name: string;
  brand: string;
  category: string;
  subCategory?: string;
  uom: UOM;
  mrp: number;
  ptr: number;
  pts: number;
  gstPercent: number;
  imageUrl?: string;
  isActive: boolean;
  stock?: number;
}

export interface PriceList {
  id: string;
  name: string;
  effectiveFrom: string;
  effectiveTo?: string;
  items: PriceListItem[];
}

export interface PriceListItem {
  skuId: string;
  price: number;
  uom: UOM;
}
