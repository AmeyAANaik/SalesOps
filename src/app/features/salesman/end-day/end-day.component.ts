import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BeatsApi } from '../../../api/beats.api';
import { DayPlan } from '../../../core/models';

@Component({
  selector: 'app-end-day',
  templateUrl: './end-day.component.html',
  styleUrls: ['./end-day.component.scss'],
})
export class EndDayComponent implements OnInit {
  dayPlan?: DayPlan;
  loading = true;
  submitting = false;
  submitted = false;

  constructor(private beatsApi: BeatsApi, private router: Router) {}

  ngOnInit(): void {
    this.beatsApi.getDayPlan().subscribe(dp => { this.dayPlan = dp; this.loading = false; });
  }

  submitEod(): void {
    this.submitting = true;
    this.beatsApi.updateDayPlan({ status: 'submitted' }).subscribe({
      next: () => { this.submitting = false; this.submitted = true; },
      error: () => { this.submitting = false; },
    });
  }
}
