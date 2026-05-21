import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SkusApi } from '../../../../api/skus.api';
import { Sku } from '../../../../core/models';

@Component({
  selector: 'app-sku-master',
  templateUrl: './sku-master.component.html',
  styleUrls: ['./sku-master.component.scss'],
})
export class SkuMasterComponent implements OnInit {
  skus: Sku[] = [];
  loading = true;
  showForm = false;
  saving = false;
  editingSku?: Sku;
  form: FormGroup;

  categories = ['Detergent', 'Personal Care', 'Food', 'Household', 'Ice Cream', 'Beverage'];
  uomOptions = ['piece', 'case', 'kg', 'litre', 'dozen'];

  constructor(private fb: FormBuilder, private skusApi: SkusApi) {
    this.form = this.fb.group({
      code:       ['', Validators.required],
      name:       ['', Validators.required],
      brand:      ['', Validators.required],
      category:   ['', Validators.required],
      uom:        ['piece', Validators.required],
      mrp:        [null as number | null, [Validators.required, Validators.min(0)]],
      ptr:        [null as number | null, [Validators.required, Validators.min(0)]],
      pts:        [null as number | null, [Validators.required, Validators.min(0)]],
      gstPercent: [18, Validators.required],
      stock:      [0],
    });
  }

  ngOnInit(): void {
    this.skusApi.list().subscribe({ next: s => { this.skus = s; this.loading = false; }, error: () => { this.loading = false; } });
  }

  openAdd(): void { this.editingSku = undefined; this.form.reset({ uom: 'piece', gstPercent: 18, stock: 0 }); this.showForm = true; }
  openEdit(sku: Sku): void { this.editingSku = sku; this.form.patchValue(sku as any); this.showForm = true; }

  submit(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const obs = this.editingSku
      ? this.skusApi.update(this.editingSku.id, this.form.value as any)
      : this.skusApi.create(this.form.value as any);
    obs.subscribe({
      next: sku => {
        if (this.editingSku) { const idx = this.skus.findIndex(s => s.id === sku.id); if (idx >= 0) this.skus[idx] = sku; }
        else this.skus.unshift(sku);
        this.showForm = false; this.saving = false;
      },
      error: () => { this.saving = false; },
    });
  }
}
