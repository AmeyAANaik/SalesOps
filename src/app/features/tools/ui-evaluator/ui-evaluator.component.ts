import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

type EvalStatus = 'pass' | 'fail' | 'na';

interface EvalItem {
  id: string;
  title: string;
  detail?: string;
}

interface EvalSection {
  id: string;
  title: string;
  subtitle?: string;
  items: EvalItem[];
}

const STORAGE_KEY = 'salesops.uiEvaluator.v1';

@Component({
  selector: 'app-ui-evaluator',
  templateUrl: './ui-evaluator.component.html',
  styleUrls: ['./ui-evaluator.component.scss'],
})
export class UiEvaluatorComponent implements OnInit {
  readonly statuses: { value: EvalStatus; label: string }[] = [
    { value: 'pass', label: 'Pass' },
    { value: 'fail', label: 'Fail' },
    { value: 'na', label: 'N/A' },
  ];

  readonly sections: EvalSection[] = [
    {
      id: 'salesman',
      title: 'Salesman (Pre-sales / SFA)',
      subtitle: 'Start Day → Beat Plan → Outlet Visit → Collections → End Day',
      items: [
        { id: 'salesman_start_day', title: 'Start Day exists', detail: 'Attendance/start + ready-to-work state (mock ok)' },
        { id: 'salesman_beat_plan', title: 'Beat Plan exists', detail: 'Today’s planned outlets + search/filter (mock ok)' },
        { id: 'salesman_outlet_checkin', title: 'Outlet check-in / visit flow exists', detail: 'Check-in → actions → check-out OR mark visit' },
        { id: 'salesman_order_booking', title: 'Order booking flow exists', detail: 'Add items → quantities → totals → submit' },
        { id: 'salesman_no_order', title: 'No-order capture exists', detail: 'Non-productive call reason required' },
        { id: 'salesman_collections', title: 'Collections capture exists', detail: 'Payment entry + allocation (mock ok)' },
        { id: 'salesman_end_day', title: 'End Day closure exists', detail: 'Day summary + submit closure' },
      ],
    },
    {
      id: 'distributor',
      title: 'Distributor (Fulfillment)',
      subtitle: 'Order Inbox → Approve/Reject → Invoice → Dispatch → Delivered/Partial',
      items: [
        { id: 'dist_order_inbox', title: 'Order Inbox exists', detail: 'List + view order details' },
        { id: 'dist_approve_reject', title: 'Approve/Reject exists', detail: 'Reject requires reason' },
        { id: 'dist_invoicing', title: 'Invoicing exists', detail: 'Generate invoice + status update' },
        { id: 'dist_dispatch', title: 'Dispatch exists', detail: 'Dispatch → out for delivery (mock ok)' },
        { id: 'dist_delivery', title: 'Delivery update exists', detail: 'Delivered / Partial delivery supported' },
      ],
    },
    {
      id: 'admin',
      title: 'Admin (Masters / Control)',
      subtitle: 'Data + rules needed to run the business',
      items: [
        { id: 'admin_sku_master', title: 'SKU Master exists', detail: 'SKU/UOM/price basics (mock ok)' },
        { id: 'admin_outlet_master', title: 'Outlet Master exists', detail: 'Outlet type + mapping (mock ok)' },
        { id: 'admin_territory', title: 'Territory/route exists', detail: 'Beat/territory mapping (mock ok)' },
        { id: 'admin_schemes', title: 'Schemes exist', detail: 'Flat/slab/free-goods or at least one scheme type' },
        { id: 'admin_approvals', title: 'Approvals exist', detail: 'Order approval/exception approvals (mock ok)' },
        { id: 'admin_reports', title: 'Reports exist', detail: 'Coverage / sales / outstanding (mock ok)' },
      ],
    },
    {
      id: 'policies',
      title: 'Policies & Invariants',
      subtitle: 'Must be enforced and visible in the UI',
      items: [
        { id: 'inv_order_status', title: 'Order status progression present', detail: 'draft → pending → approved → invoiced → dispatched → delivered/partial OR rejected' },
        { id: 'inv_visit_status', title: 'Visit status progression present', detail: 'planned → visited → productive/non-productive' },
        { id: 'inv_credit_block', title: 'Credit/ageing blocking present', detail: 'Block order when outstanding > credit limit OR overdue ageing' },
        { id: 'inv_risk_header', title: 'Risk visible at-a-glance', detail: 'Outstanding + credit limit + ageing shown on outlet/order header' },
        { id: 'inv_cta_collect', title: 'Collect Payment CTA exists', detail: 'Route to collections flow' },
        { id: 'inv_cta_override', title: 'Request Override (mock) exists', detail: 'No backend needed; confirmation/toast ok' },
      ],
    },
    {
      id: 'ux',
      title: 'UX Readiness (mobile-first)',
      subtitle: 'Adoption + field usability basics',
      items: [
        { id: 'ux_tap_economy', title: 'Critical path is short', detail: 'Check-in → order → submit reachable fast from Beat Plan' },
        { id: 'ux_states_lists', title: 'List states handled', detail: 'Loading + empty + error states' },
        { id: 'ux_states_forms', title: 'Form states handled', detail: 'Validation + submit disabled states + error states' },
        { id: 'ux_offline_cues', title: 'Offline cue exists (PWA)', detail: 'Banner/indicator + queued actions (mock ok)' },
      ],
    },
  ];

  form: FormGroup;
  importing = false;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({});
    for (const section of this.sections) {
      for (const item of section.items) {
        this.form.addControl(item.id, this.fb.group({ status: ['na' as EvalStatus], notes: [''] }));
      }
    }
  }

  ngOnInit(): void {
    this.loadFromStorage();
    this.form.valueChanges.subscribe(() => this.saveToStorage());
  }

  getSummary() {
    const all = this.sections.flatMap(s => s.items.map(i => i.id));
    const statuses = all.map(id => (this.form.get(id)?.value?.status ?? 'na') as EvalStatus);
    const passed = statuses.filter(s => s === 'pass').length;
    const failed = statuses.filter(s => s === 'fail').length;
    const na = statuses.filter(s => s === 'na').length;
    return { total: all.length, passed, failed, na };
  }

  reset(): void {
    for (const section of this.sections) {
      for (const item of section.items) {
        this.form.get(item.id)?.patchValue({ status: 'na', notes: '' }, { emitEvent: false });
      }
    }
    this.saveToStorage();
  }

  exportJson(): void {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: this.form.getRawValue(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ui-evaluation-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  onImportFileSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.importing = true;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(String(reader.result || '{}'));
        const incoming = json?.data ?? json;
        this.patchFromIncoming(incoming);
        this.saveToStorage();
      } catch {
        // ignore malformed import
      } finally {
        this.importing = false;
        input.value = '';
      }
    };
    reader.readAsText(file);
  }

  private patchFromIncoming(incoming: any): void {
    if (!incoming || typeof incoming !== 'object') return;
    for (const section of this.sections) {
      for (const item of section.items) {
        const v = incoming[item.id];
        if (!v || typeof v !== 'object') continue;
        const status = (v.status as EvalStatus) || 'na';
        const notes = typeof v.notes === 'string' ? v.notes : '';
        if (!['pass', 'fail', 'na'].includes(status)) continue;
        this.form.get(item.id)?.patchValue({ status, notes }, { emitEvent: false });
      }
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data: this.form.getRawValue() }));
    } catch {
      // ignore quota/private mode
    }
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const json = JSON.parse(raw);
      const incoming = json?.data ?? json;
      this.patchFromIncoming(incoming);
    } catch {
      // ignore parse errors
    }
  }
}
