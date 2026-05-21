export type OutletType = 'general_trade' | 'modern_trade' | 'wholesale' | 'hotel_restaurant';
export type OutletVisitStatus = 'planned' | 'visited' | 'productive' | 'non_productive' | 'unvisited';

export interface Outlet {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  address: string;
  area: string;
  type: OutletType;
  beatId: string;
  gstNumber?: string;
  creditLimit: number;
  outstandingAmount: number;
  latitude?: number;
  longitude?: number;
  isActive: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
}

export interface OutletVisit {
  id: string;
  outletId: string;
  salesmanId: string;
  visitDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: OutletVisitStatus;
  noOrderReason?: 'closed' | 'no_demand' | 'payment_issue' | 'stock_issue' | 'other';
  notes?: string;
}
