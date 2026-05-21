import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BeatsApi } from '../../../api/beats.api';
import { DayPlan } from '../../../core/models';

@Component({
  selector: 'app-today',
  templateUrl: './today.component.html',
  styleUrls: ['./today.component.scss'],
})
export class TodayComponent implements OnInit {
  dayPlan?: DayPlan;
  loading = true;
  today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  constructor(public auth: AuthService, private beatsApi: BeatsApi, private router: Router) {}

  ngOnInit(): void {
    this.beatsApi.getDayPlan().subscribe({ next: dp => { this.dayPlan = dp; this.loading = false; }, error: () => { this.loading = false; } });
  }

  startDay(): void { this.router.navigate(['/salesman/start-day']); }
  goToBeatPlan(): void { this.router.navigate(['/salesman/beat-plan']); }
  endDay(): void { this.router.navigate(['/salesman/end-day']); }
}
