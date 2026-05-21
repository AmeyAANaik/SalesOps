import { Sku } from '../../core/models';

export const MOCK_SKUS: Sku[] = [
  { id: 'sku1', code: 'HUL001', name: 'Surf Excel 1kg', brand: 'Surf Excel', category: 'Detergent', uom: 'piece', mrp: 120, ptr: 100, pts: 90, gstPercent: 18, stock: 200, isActive: true },
  { id: 'sku2', code: 'HUL002', name: 'Rin Bar 250g', brand: 'Rin', category: 'Detergent', uom: 'piece', mrp: 25, ptr: 20, pts: 18, gstPercent: 18, stock: 500, isActive: true },
  { id: 'sku3', code: 'HUL003', name: 'Lifebuoy Soap 100g', brand: 'Lifebuoy', category: 'Personal Care', subCategory: 'Soap', uom: 'piece', mrp: 35, ptr: 28, pts: 25, gstPercent: 18, stock: 300, isActive: true },
  { id: 'sku4', code: 'HUL004', name: 'Dove Shampoo 180ml', brand: 'Dove', category: 'Personal Care', subCategory: 'Hair Care', uom: 'piece', mrp: 185, ptr: 155, pts: 140, gstPercent: 18, stock: 150, isActive: true },
  { id: 'sku5', code: 'HUL005', name: 'Knorr Noodles 70g', brand: 'Knorr', category: 'Food', uom: 'piece', mrp: 15, ptr: 12, pts: 10, gstPercent: 5, stock: 1000, isActive: true },
  { id: 'sku6', code: 'HUL006', name: 'Kissan Ketchup 500g', brand: 'Kissan', category: 'Food', uom: 'piece', mrp: 110, ptr: 88, pts: 80, gstPercent: 5, stock: 250, isActive: true },
  { id: 'sku7', code: 'HUL007', name: 'Pond\'s Face Wash 100ml', brand: 'Pond\'s', category: 'Personal Care', subCategory: 'Skin Care', uom: 'piece', mrp: 95, ptr: 78, pts: 70, gstPercent: 18, stock: 180, isActive: true },
  { id: 'sku8', code: 'HUL008', name: 'Vim Bar 200g', brand: 'Vim', category: 'Household', uom: 'piece', mrp: 22, ptr: 18, pts: 16, gstPercent: 18, stock: 600, isActive: true },
  { id: 'sku9', code: 'HUL009', name: 'Domex Toilet Cleaner 1L', brand: 'Domex', category: 'Household', uom: 'piece', mrp: 155, ptr: 128, pts: 115, gstPercent: 18, stock: 120, isActive: true },
  { id: 'sku10', code: 'HUL010', name: 'Cornetto 60ml', brand: 'Kwality Walls', category: 'Ice Cream', uom: 'piece', mrp: 30, ptr: 24, pts: 20, gstPercent: 5, stock: 400, isActive: true },
];
