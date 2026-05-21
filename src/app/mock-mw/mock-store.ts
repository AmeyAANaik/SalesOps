import { Injectable } from '@angular/core';
import { Order, Invoice, Outlet, Sku, Beat, Scheme, Collection, DayPlan } from '../core/models';
import {
  MOCK_USERS, MOCK_ORDERS, MOCK_INVOICES, MOCK_OUTLETS,
  MOCK_SKUS, MOCK_BEATS, MOCK_SCHEMES, MOCK_DAY_PLAN,
} from './data';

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
  dayPlan: DayPlan = JSON.parse(JSON.stringify(MOCK_DAY_PLAN));

  nextOrderNum = 5;
  nextInvoiceNum = 3;
  nextCollectionNum = 1;

  generateOrderNumber(): string {
    return `ORD-2026-${String(this.nextOrderNum++).padStart(4, '0')}`;
  }

  generateInvoiceNumber(): string {
    return `INV-2026-${String(this.nextInvoiceNum++).padStart(4, '0')}`;
  }

  generateCollectionRef(): string {
    return `COL-2026-${String(this.nextCollectionNum++).padStart(4, '0')}`;
  }
}
