export interface Beat {
  id: string;
  name: string;
  area: string;
  salesmanId: string;
  salesmanName: string;
  outletIds: string[];
  dayOfWeek?: number[];
  isActive: boolean;
}

export interface DayPlan {
  id: string;
  salesmanId: string;
  date: string;
  beatIds: string[];
  plannedOutletCount: number;
  visitedCount: number;
  productiveCount: number;
  nonProductiveCount: number;
  totalSales: number;
  totalCollections: number;
  status: 'not_started' | 'in_progress' | 'submitted';
}

export interface BeatDailyAnalysis {
  date: string; // YYYY-MM-DD
  beatId: string;
  beatName: string;
  plannedOutlets: number;
  visited: number;
  productiveCalls: number;
  nonProductiveCalls: number;
  salesValue: number;
  collectionsValue: number;
  completionPct: number; // visited/planned * 100
}
