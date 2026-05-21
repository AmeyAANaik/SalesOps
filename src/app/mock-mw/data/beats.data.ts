import { Beat, DayPlan } from '../../core/models';

export const MOCK_BEATS: Beat[] = [
  { id: 'b1', name: 'Andheri West Beat', area: 'Andheri West', salesmanId: 'u3', salesmanName: 'Amit Salesman', outletIds: ['out1', 'out2', 'out6'], dayOfWeek: [1, 3, 5], isActive: true },
  { id: 'b2', name: 'Modern Trade Beat', area: 'Andheri', salesmanId: 'u3', salesmanName: 'Amit Salesman', outletIds: ['out3', 'out4', 'out7'], dayOfWeek: [2, 4], isActive: true },
  { id: 'b3', name: 'Bandra–Borivali Beat', area: 'Bandra / Borivali', salesmanId: 'u4', salesmanName: 'Priya Singh', outletIds: ['out5', 'out8', 'out9'], dayOfWeek: [1, 2, 3, 4, 5], isActive: true },
];

export const MOCK_DAY_PLAN: DayPlan = {
  id: 'dp1', salesmanId: 'u3', date: '2026-05-20',
  beatIds: ['b1', 'b2'],
  plannedOutletCount: 6, visitedCount: 0, productiveCount: 0, nonProductiveCount: 0,
  totalSales: 0, totalCollections: 0, status: 'not_started',
};
