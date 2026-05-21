import { Component, Input } from '@angular/core';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  planned:         { label: 'Planned',         cls: 'info' },
  visited:         { label: 'Visited',          cls: 'primary' },
  productive:      { label: 'Productive',       cls: 'success' },
  non_productive:  { label: 'Non-Productive',   cls: 'warning' },
  unvisited:       { label: 'Unvisited',        cls: 'default' },
  pending:         { label: 'Pending',          cls: 'warning' },
  approved:        { label: 'Approved',         cls: 'success' },
  rejected:        { label: 'Rejected',         cls: 'danger' },
  invoiced:        { label: 'Invoiced',         cls: 'primary' },
  dispatched:      { label: 'Dispatched',       cls: 'info' },
  delivered:       { label: 'Delivered',        cls: 'success' },
  partial:         { label: 'Partial',          cls: 'warning' },
  draft:           { label: 'Draft',            cls: 'default' },
  generated:       { label: 'Generated',        cls: 'primary' },
  cancelled:       { label: 'Cancelled',        cls: 'danger' },
  packed:          { label: 'Packed',           cls: 'info' },
  out_for_delivery:{ label: 'Out for Delivery', cls: 'primary' },
  failed:          { label: 'Failed',           cls: 'danger' },
  not_started:     { label: 'Not Started',      cls: 'default' },
  in_progress:     { label: 'In Progress',      cls: 'primary' },
  submitted:       { label: 'Submitted',        cls: 'success' },
};

@Component({
  selector: 'app-status-chip',
  template: `<span class="chip chip-{{ cls }}">{{ label }}</span>`,
  styles: [`
    .chip {
      display: inline-flex; align-items: center; padding: 3px 10px;
      border-radius: 20px; font-size: 11px; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.3px;
    }
    .chip-success { background: rgba(16,185,129,0.1); color: #059669; }
    .chip-warning { background: rgba(245,158,11,0.1); color: #d97706; }
    .chip-danger  { background: rgba(239,68,68,0.1);  color: #dc2626; }
    .chip-primary { background: rgba(94,53,177,0.1);  color: #5e35b1; }
    .chip-info    { background: rgba(59,130,246,0.1); color: #2563eb; }
    .chip-default { background: rgba(107,114,128,0.1);color: #6b7280; }
  `],
})
export class StatusChipComponent {
  @Input() set status(v: string) {
    const m = STATUS_MAP[v] ?? { label: v, cls: 'default' };
    this.label = m.label;
    this.cls   = m.cls;
  }
  label = '';
  cls   = 'default';
}
