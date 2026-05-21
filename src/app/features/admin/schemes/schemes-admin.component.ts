import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { SchemesApi } from '../../../api/schemes.api';
import { SkusApi } from '../../../api/skus.api';
import { Scheme, Sku } from '../../../core/models';

@Component({
  selector: 'app-schemes-admin',
  templateUrl: './schemes-admin.component.html',
  styleUrls: ['./schemes-admin.component.scss'],
})
export class SchemesAdminComponent implements OnInit {
  schemes: Scheme[] = [];
  skus: Sku[] = [];
  loading = true;
  showWizard = false;
  wizardStep = 1;
  saving = false;
  form: FormGroup;

  schemeTypes = [
    { value: 'flat_discount', label: 'Flat Discount %' },
    { value: 'slab_discount', label: 'Slab Discount' },
    { value: 'free_goods',    label: 'Free Goods' },
  ];

  outletTypes = ['general_trade', 'modern_trade', 'wholesale', 'hotel_restaurant'];

  constructor(private fb: FormBuilder, private schemesApi: SchemesApi, private skusApi: SkusApi) {
    this.form = this.fb.group({
      name:                  ['', Validators.required],
      type:                  ['flat_discount', Validators.required],
      validFrom:             ['', Validators.required],
      validTo:               ['', Validators.required],
      flatDiscountPercent:   [null as number | null],
      description:           [''],
      applicableSkuIds:      [[] as string[]],
      applicableOutletTypes: [['general_trade', 'modern_trade'] as string[]],
      slabs:                 this.fb.array([]),
    });
  }

  get slabs() { return this.form.get('slabs') as FormArray; }
  get type() { return this.form.get('type')?.value; }

  ngOnInit(): void {
    this.schemesApi.list().subscribe(s => { this.schemes = s; this.loading = false; });
    this.skusApi.list().subscribe(s => this.skus = s);
  }

  addSlab(): void {
    this.slabs.push(this.fb.group({ minQty: [1], maxQty: [null], discountPercent: [0] }));
  }

  isSkuSelected(skuId: string): boolean {
    return (this.form.get('applicableSkuIds')?.value as string[] || []).includes(skuId);
  }

  toggleSku(skuId: string): void {
    const ctrl = this.form.get('applicableSkuIds');
    const current = ctrl?.value as string[] || [];
    if (current.includes(skuId)) ctrl?.setValue(current.filter((id: string) => id !== skuId));
    else ctrl?.setValue([...current, skuId]);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.schemesApi.create(this.form.value as any).subscribe({
      next: s => { this.schemes.unshift(s); this.showWizard = false; this.saving = false; this.form.reset({ type: 'flat_discount', applicableSkuIds: [], applicableOutletTypes: ['general_trade'] }); },
      error: () => { this.saving = false; },
    });
  }
}
