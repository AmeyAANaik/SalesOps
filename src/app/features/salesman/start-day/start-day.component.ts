import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BeatsApi } from '../../../api/beats.api';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-start-day',
  templateUrl: './start-day.component.html',
  styleUrls: ['./start-day.component.scss'],
})
export class StartDayComponent {
  form: FormGroup;
  loading = false;
  geoMock = { lat: '19.1136° N', lng: '72.8697° E', accuracy: '±12m' };

  constructor(private fb: FormBuilder, private beatsApi: BeatsApi, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      date:       [new Date().toISOString().split('T')[0], Validators.required],
      route:      ['Andheri Beat Route'],
      vehicle:    [''],
      geoConsent: [false],
      notes:      [''],
    });
  }

  requestGeo(): void { this.form.patchValue({ geoConsent: true }); }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.beatsApi.updateDayPlan({ status: 'in_progress' }).subscribe({
      next: () => this.router.navigate(['/salesman/beat-plan']),
      error: () => { this.loading = false; },
    });
  }
}
