import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BeatsApi } from '../../../api/beats.api';
import { OutletsApi } from '../../../api/outlets.api';
import { Beat, Outlet } from '../../../core/models';
import { MOCK_USERS } from '../../../mock-mw/data';

@Component({
  selector: 'app-territory',
  templateUrl: './territory.component.html',
  styleUrls: ['./territory.component.scss'],
})
export class TerritoryComponent implements OnInit {
  beats: Beat[] = [];
  outlets: Outlet[] = [];
  salesmen = MOCK_USERS.filter(u => u.role === 'salesman');
  loading = true;
  showForm = false;
  saving = false;
  editingBeat?: Beat;
  outletSearch = '';
  form: FormGroup;

  constructor(private beatsApi: BeatsApi, private outletsApi: OutletsApi, private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      area: ['', Validators.required],
      salesmanId: ['', Validators.required],
      outletIds: [[] as string[]],
    });
  }

  ngOnInit(): void {
    this.beatsApi.list().subscribe(beats => {
      this.beats = beats;
      this.outletsApi.list().subscribe(outlets => { this.outlets = outlets; this.loading = false; });
    });
  }

  getOutletsForBeat(beat: Beat): Outlet[] { return this.outlets.filter(o => beat.outletIds.includes(o.id)); }
  getSalesmanName(id: string): string { return this.salesmen.find(s => s.id === id)?.name || id; }

  openAdd(): void {
    this.editingBeat = undefined;
    this.outletSearch = '';
    this.form.reset({ name: '', area: '', salesmanId: this.salesmen[0]?.id || '', outletIds: [] });
    this.showForm = true;
  }

  openEdit(beat: Beat): void {
    this.editingBeat = beat;
    this.outletSearch = '';
    this.form.patchValue({
      name: beat.name,
      area: beat.area,
      salesmanId: beat.salesmanId,
      outletIds: [...(beat.outletIds || [])],
    });
    this.showForm = true;
  }

  toggleOutlet(outletId: string, checked: boolean): void {
    const cur = new Set<string>(this.form.value.outletIds || []);
    if (checked) cur.add(outletId);
    else cur.delete(outletId);
    this.form.patchValue({ outletIds: Array.from(cur) });
  }

  isOutletSelected(outletId: string): boolean {
    return (this.form.value.outletIds || []).includes(outletId);
  }

  filteredOutlets(): Outlet[] {
    const q = this.outletSearch.trim().toLowerCase();
    if (!q) return this.outlets;
    return this.outlets.filter(o =>
      o.name.toLowerCase().includes(q) ||
      o.area.toLowerCase().includes(q) ||
      (o.type || '').toLowerCase().includes(q)
    );
  }

  submit(): void {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    const payload = this.form.value as Partial<Beat>;
    const obs = this.editingBeat
      ? this.beatsApi.update(this.editingBeat.id, payload)
      : this.beatsApi.create(payload);

    obs.subscribe({
      next: (beat) => {
        const idx = this.beats.findIndex(b => b.id === beat.id);
        if (idx >= 0) this.beats[idx] = beat;
        else this.beats.push(beat);

        // refresh list so outlet uniqueness enforcement is reflected immediately
        this.beatsApi.list().subscribe({
          next: (list) => {
            this.beats = list;
            this.showForm = false;
            this.saving = false;
          },
          error: () => { this.showForm = false; this.saving = false; },
        });
      },
      error: () => { this.saving = false; },
    });
  }
}
