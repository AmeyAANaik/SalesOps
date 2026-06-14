export type AgeingBucket = '0-30' | '31-60' | '61-90' | '90+';

export interface OutstandingItem {
  outletId: string;
  outletName: string;
  outstandingAmount: number;
  creditLimit: number;
  ageingBucket: AgeingBucket;
}

