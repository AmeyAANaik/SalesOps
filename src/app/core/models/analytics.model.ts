export interface AnalyticsTrendPoint {
  date: string; // YYYY-MM-DD
  totalValue: number;
  orderCount: number;
}

export interface AnalyticsTopSku {
  skuId: string;
  skuName: string;
  totalQty: number;
  totalValue: number;
}

export interface OutletAnalyticsSummary {
  outletId: string;
  windowDays: number;
  lastPurchaseDate: string | null;
  avgOrderValue: number;
  purchaseFrequencyDays: number | null;
  trend: AnalyticsTrendPoint[];
  topSkus: AnalyticsTopSku[];
}

export interface OutletRecommendation {
  skuId: string;
  skuName: string;
  reason: string;
  confidence: number; // 0..1
}

export interface SalesmanAnalyticsPrefs {
  salesmanId: string;
  recommendationsEnabled: boolean;
}

export type SkuTrendMode = 'mom' | 'qoq';

export interface SkuTrendPoint {
  period: string; // YYYY-MM for mom, YYYY-Qn for qoq
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  totalValue: number;
  totalQty: number;
  changePctFromPrev: number | null;
}

export interface SkuTrendResponse {
  skuId: string;
  skuName: string;
  mode: SkuTrendMode;
  fromDate: string;
  toDate: string;
  points: SkuTrendPoint[];
}

export interface AiSkuInsight {
  skuId: string;
  skuName: string;
  mode: SkuTrendMode;
  fromDate: string;
  toDate: string;
  headline: string;
  bullets: string[];
}
