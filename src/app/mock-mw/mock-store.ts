import { Injectable } from '@angular/core';
import { Order, Invoice, Outlet, Sku, Beat, Scheme, Collection, DayPlan, OutletVisit } from '../core/models';
import {
  MOCK_USERS, MOCK_ORDERS, MOCK_INVOICES, MOCK_OUTLETS,
  MOCK_SKUS, MOCK_BEATS, MOCK_SCHEMES, MOCK_DAY_PLAN,
} from './data';

export interface GeoPing {
  salesmanId: string;
  lat: number;
  lng: number;
  accuracyM?: number;
  timestamp?: string;
}

export interface AnalyticsPrefs {
  salesmanId: string;
  recommendationsEnabled: boolean;
}

@Injectable({ providedIn: 'root' })
export class MockStore {
  users = [...MOCK_USERS];
  orders: Order[] = JSON.parse(JSON.stringify(MOCK_ORDERS));
  invoices: Invoice[] = JSON.parse(JSON.stringify(MOCK_INVOICES));
  outlets: Outlet[] = JSON.parse(JSON.stringify(MOCK_OUTLETS));
  skus: Sku[] = JSON.parse(JSON.stringify(MOCK_SKUS));
  beats: Beat[] = JSON.parse(JSON.stringify(MOCK_BEATS));
  schemes: Scheme[] = JSON.parse(JSON.stringify(MOCK_SCHEMES));
  collections: Collection[] = [];
  dayPlan: DayPlan = { ...JSON.parse(JSON.stringify(MOCK_DAY_PLAN)), date: this.today() };
  outletVisits: OutletVisit[] = [];
  geoPings: Record<string, GeoPing> = {};
  analyticsPrefs: Record<string, AnalyticsPrefs> = {};

  nextOrderNum = 5;
  nextInvoiceNum = 3;
  nextCollectionNum = 1;
  nextVisitNum = 1;

  today(): string {
    return new Date().toISOString().split('T')[0];
  }

  generateOrderNumber(): string {
    return `ORD-2026-${String(this.nextOrderNum++).padStart(4, '0')}`;
  }

  generateInvoiceNumber(): string {
    return `INV-2026-${String(this.nextInvoiceNum++).padStart(4, '0')}`;
  }

  generateCollectionRef(): string {
    return `COL-2026-${String(this.nextCollectionNum++).padStart(4, '0')}`;
  }

  generateVisitId(): string {
    return `vis${Date.now()}${this.nextVisitNum++}`;
  }

  getVisit(visitDate: string, salesmanId: string, outletId: string): OutletVisit | undefined {
    return this.outletVisits.find(v => v.visitDate === visitDate && v.salesmanId === salesmanId && v.outletId === outletId);
  }

  upsertVisit(visit: OutletVisit): OutletVisit {
    const idx = this.outletVisits.findIndex(v => v.id === visit.id);
    if (idx >= 0) this.outletVisits[idx] = visit;
    else this.outletVisits.unshift(visit);
    return visit;
  }

  upsertGeoPing(ping: GeoPing): void {
    this.geoPings[ping.salesmanId] = ping;
  }

  getGeoPing(salesmanId: string): GeoPing | undefined {
    return this.geoPings[salesmanId];
  }

  getAnalyticsPrefs(salesmanId: string): AnalyticsPrefs {
    return this.analyticsPrefs[salesmanId] || { salesmanId, recommendationsEnabled: false };
  }

  setAnalyticsPrefs(prefs: AnalyticsPrefs): AnalyticsPrefs {
    this.analyticsPrefs[prefs.salesmanId] = prefs;
    return prefs;
  }
}
