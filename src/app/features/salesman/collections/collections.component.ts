import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CollectionsApi } from '../../../api/collections.api';
import { OutletsApi } from '../../../api/outlets.api';
import { AuthService } from '../../../core/auth/auth.service';
import { Collection, Outlet } from '../../../core/models';

@Component({
  selector: 'app-collections',
  templateUrl: './collections.component.html',
  styleUrls: ['./collections.component.scss'],
})
export class CollectionsComponent implements OnInit {
  outlets: Outlet[] = [];
  collections: Collection[] = [];
  loading = true;
  showForm = false;
  saving = false;
  successMsg = '';

  form: FormGroup;

  paymentModes = [
    { value: 'cash',   label: 'Cash' },
    { value: 'upi',    label: 'UPI / QR' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'neft',   label: 'NEFT/RTGS' },
  ];

  constructor(
    private fb: FormBuilder,
    private collectionsApi: CollectionsApi,
    private outletsApi: OutletsApi,
    public auth: AuthService,
  ) {
    this.form = this.fb.group({
      outletId:        ['', Validators.required],
      amount:          [null as number | null, [Validators.required, Validators.min(1)]],
      paymentMode:     ['cash', Validators.required],
      referenceNumber: [''],
      chequeDate:      [''],
      bankName:        [''],
      remarks:         [''],
      invoiceIds:      [[] as string[]],
    });
  }

  ngOnInit(): void {
    this.outletsApi.list().subscribe(outlets => {
      this.outlets = outlets.filter(o => o.outstandingAmount > 0);
      this.collectionsApi.list().subscribe(cols => {
        this.collections = cols;
        this.loading = false;
      });
    });
  }

  get selectedMode() { return this.form.get('paymentMode')?.value; }

  submit(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const selectedOutlet = this.outlets.find(o => o.id === this.form.value.outletId);
    const col = {
      ...this.form.value,
      outletName: selectedOutlet?.name || '',
      salesmanId: this.auth.currentUser!.id,
      distributorId: 'd1',
      collectionDate: new Date().toISOString().split('T')[0],
    };
    this.collectionsApi.create(col as any).subscribe({
      next: (c) => {
        this.collections.unshift(c);
        this.form.reset({ paymentMode: 'cash', invoiceIds: [] });
        this.showForm = false;
        this.saving = false;
        this.successMsg = `Collection of ₹${c.amount} recorded for ${c.outletName}`;
        setTimeout(() => this.successMsg = '', 4000);
        this.ngOnInit();
      },
      error: () => { this.saving = false; },
    });
  }
}
