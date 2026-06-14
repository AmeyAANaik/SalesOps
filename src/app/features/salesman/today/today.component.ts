import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BeatsApi } from '../../../api/beats.api';
import { BeatDailyAnalysis, DayPlan } from '../../../core/models';

@Component({
  selector: 'app-today',
  templateUrl: './today.component.html',
  styleUrls: ['./today.component.scss'],
})
export class TodayComponent implements OnInit {
  dayPlan?: DayPlan;
  loading = true;
  today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  analysisDate = new Date().toISOString().slice(0, 10);
  beatAnalysis: BeatDailyAnalysis[] = [];
  beatAnalysisLoading = false;
  beatAnalysisError: string | null = null;

  constructor(public auth: AuthService, private beatsApi: BeatsApi, private router: Router) {}

  ngOnInit(): void {
    this.beatsApi.getDayPlan().subscribe({
      next: dp => {
        this.dayPlan = dp;
        this.loading = false;
        this.loadBeatAnalysis();
      },
      error: () => { this.loading = false; },
    });
  }

  startDay(): void { this.router.navigate(['/salesman/start-day']); }
  goToBeatPlan(): void { this.router.navigate(['/salesman/beat-plan']); }
  endDay(): void { this.router.navigate(['/salesman/end-day']); }

  loadBeatAnalysis(): void {
    const salesmanId = this.auth.currentUser!.id;
    this.beatAnalysisLoading = true;
    this.beatAnalysisError = null;
    this.beatsApi.dailyBeatAnalysis(salesmanId, this.analysisDate).subscribe({
      next: (rows) => {
        this.beatAnalysis = (rows || []).slice().sort((a, b) => b.completionPct - a.completionPct);
        this.beatAnalysisLoading = false;
      },
      error: (err) => {
        this.beatAnalysisError = err?.error?.errors?.[0]?.message || 'Unable to load beat analysis.';
        this.beatAnalysis = [];
        this.beatAnalysisLoading = false;
      },
    });
  }
}
