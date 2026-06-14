import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OutletsApi } from '../../../api/outlets.api';
import { OrdersApi } from '../../../api/orders.api';
import { CollectionsApi } from '../../../api/collections.api';
import { Outlet, Order, Collection, OutstandingItem, OutletAnalyticsSummary, OutletRecommendation, SalesmanAnalyticsPrefs } from '../../../core/models';
import { AuthService } from '../../../core/auth/auth.service';
import { forkJoin } from 'rxjs';
import { GeoApi } from '../../../api/geo.api';
import { AnalyticsApi } from '../../../api/analytics.api';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-outlet-visit',
  templateUrl: './outlet-visit.component.html',
  styleUrls: ['./outlet-visit.component.scss'],
})
export class OutletVisitComponent implements OnInit, OnDestroy {
  outlet?: Outlet;
  recentOrders: Order[] = [];
  collections: Collection[] = [];
  outstanding?: OutstandingItem | null;
  loading = true;
  activeTab: 'outstanding' | 'last_orders' | 'insights' | 'shelf' = 'outstanding';
  checkedIn = false;
  checkInTime?: string;
  checkInLoading = false;
  geoError: string | null = null;
  geoErrorDistanceM: number | null = null;
  showNoOrderForm = false;
  noOrderReason = '';
  noOrderNotes = '';
  shelfRemarks = '';
  shelfPhotoDataUrl: string | null = null;
  aiSuggestion: { target: 'noOrder' | 'shelf'; text: string } | null = null;
  listeningTarget: 'noOrder' | 'shelf' | null = null;
  speechError: string | null = null;
  private recognition: any | null = null;

  insightsLoading = true;
  insightsError: string | null = null;
  analyticsSummary: OutletAnalyticsSummary | null = null;
  prefs: SalesmanAnalyticsPrefs | null = null;
  recommendations: OutletRecommendation[] = [];
  recommendationsLoading = false;
  private trendChart: Chart | null = null;
  @ViewChild('trendCanvas') trendCanvas?: ElementRef<HTMLCanvasElement>;
  noOrderReasons = [
    { value: 'closed',         label: 'Outlet Closed' },
    { value: 'no_demand',      label: 'No Demand' },
    { value: 'payment_issue',  label: 'Payment Issue' },
    { value: 'stock_issue',    label: 'Stock Issue' },
    { value: 'other',          label: 'Other' },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private outletsApi: OutletsApi,
    private ordersApi: OrdersApi,
    private collectionsApi: CollectionsApi,
    private geoApi: GeoApi,
    private analyticsApi: AnalyticsApi,
    public auth: AuthService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    const salesmanId = this.auth.currentUser!.id;
    forkJoin({
      outlet: this.outletsApi.get(id),
      orders: this.ordersApi.list({ salesmanId }),
      outstanding: this.outletsApi.getOutstanding(id),
    }).subscribe({
      next: ({ outlet, orders, outstanding }) => {
        this.outlet = outlet;
        this.outstanding = outstanding;
        this.recentOrders = orders.filter(o => o.outletId === id).slice(0, 3);
        try {
          this.shelfPhotoDataUrl = sessionStorage.getItem(`so_shelf_photo_${id}`);
        } catch {
          // ignore
        }
        this.loading = false;

        // Insights (analytics)
        const sid = this.auth.currentUser!.id;
        this.analyticsApi.getPrefs(sid).subscribe({
          next: (prefs) => { this.prefs = prefs; this.fetchInsights(id); },
          error: () => { this.prefs = { salesmanId: sid, recommendationsEnabled: false }; this.fetchInsights(id); },
        });
      },
      error: () => { this.loading = false; },
    });
  }

  ngOnDestroy(): void {
    this.trendChart?.destroy();
    this.trendChart = null;
    this.stopSpeechToText();
  }

  setTab(tab: 'outstanding' | 'last_orders' | 'insights' | 'shelf'): void {
    this.activeTab = tab;
    if (tab === 'insights') {
      setTimeout(() => this.renderTrendChart(), 0);
      if (this.prefs?.recommendationsEnabled && this.outlet && !this.recommendationsLoading) {
        this.fetchRecommendations(this.outlet.id);
      }
    }
  }

  toggleRecommendations(): void {
    if (!this.prefs) return;
    const next = { ...this.prefs, recommendationsEnabled: !this.prefs.recommendationsEnabled };
    this.prefs = next;
    this.analyticsApi.setPrefs(next).subscribe({ next: (p) => this.prefs = p, error: () => {} });
    if (next.recommendationsEnabled && this.outlet) this.fetchRecommendations(this.outlet.id);
    if (!next.recommendationsEnabled) this.recommendations = [];
  }

  toggleSpeechToText(target: 'noOrder' | 'shelf'): void {
    if (this.listeningTarget === target) {
      this.stopSpeechToText();
      return;
    }
    this.startSpeechToText(target);
  }

  startSpeechToText(target: 'noOrder' | 'shelf'): void {
    this.speechError = null;

    const Ctor: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) {
      this.speechError = 'Speech-to-text is not supported in this browser.';
      return;
    }

    if (this.recognition) this.stopSpeechToText();

    const recognition: any = new Ctor();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = true;

    let finalText = '';

    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalText += transcript + ' ';
        else interim += transcript;
      }

      const combined = (finalText + interim).trim();
      if (!combined) return;

      if (target === 'noOrder') this.noOrderNotes = combined;
      else this.shelfRemarks = combined;
    };

    recognition.onerror = () => {
      this.speechError = 'Unable to capture voice. Check mic permission and try again.';
      this.stopSpeechToText();
    };

    recognition.onend = () => {
      if (this.recognition === recognition) {
        this.recognition = null;
        this.listeningTarget = null;
      }
    };

    this.recognition = recognition;
    this.listeningTarget = target;
    recognition.start();
  }

  stopSpeechToText(): void {
    try {
      this.recognition?.stop();
    } catch {
      // ignore
    } finally {
      this.recognition = null;
      this.listeningTarget = null;
    }
  }

  checkIn(): void {
    if (this.checkInLoading) return;
    this.geoError = null;
    this.geoErrorDistanceM = null;
    const outletId = this.outlet!.id;
    const salesmanId = this.auth.currentUser!.id;
    const date = new Date().toISOString().split('T')[0];
    this.checkInLoading = true;

    this.getCurrentLocation().then(location => {
      this.geoApi.ping(salesmanId, location).subscribe({ next: () => {}, error: () => {} });
      this.geoApi.verify(salesmanId, outletId, location).subscribe({
        next: (res) => {
          if (!res.match) {
            this.geoError = `You are ~${res.distanceM}m away. Move closer (≤${res.thresholdM}m) to check in.`;
            this.geoErrorDistanceM = res.distanceM;
            this.checkInLoading = false;
            return;
          }
          this.outletsApi.checkIn(outletId, { salesmanId, date, location }).subscribe({
            next: (v: import('../../../core/models').OutletVisit) => {
              this.checkedIn = true;
              this.checkInTime = v.checkInTime || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
              this.checkInLoading = false;
            },
            error: (err: any) => {
              const distanceM = err?.error?.details?.distanceM;
              const thresholdM = err?.error?.details?.thresholdM;
              if (typeof distanceM === 'number' && typeof thresholdM === 'number') {
                this.geoError = `You are ~${distanceM}m away. Move closer (≤${thresholdM}m) to check in.`;
                this.geoErrorDistanceM = distanceM;
              } else {
                const msg = err?.error?.errors?.[0]?.message || 'Unable to check in. Please try again.';
                this.geoError = msg;
              }
              this.checkInLoading = false;
            },
          });
        },
        error: (err) => {
          const msg = err?.error?.errors?.[0]?.message || 'Unable to verify location. Please try again.';
          this.geoError = msg;
          this.checkInLoading = false;
        },
      });
    }).catch((e: any) => {
      this.geoError = typeof e?.message === 'string' ? e.message : 'Enable location to check in.';
      this.checkInLoading = false;
    });
  }

  bookOrder(): void {
    this.router.navigate(['/salesman/order', this.outlet!.id]);
  }

  triggerShelfPhotoPicker(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onShelfPhotoSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.shelfPhotoDataUrl = String(reader.result || '');
      try {
        const outletId = this.outlet?.id;
        if (outletId) sessionStorage.setItem(`so_shelf_photo_${outletId}`, this.shelfPhotoDataUrl);
      } catch {
        // ignore storage errors
      }
    };
    reader.readAsDataURL(file);

    // allow re-selecting the same file
    input.value = '';
  }

  clearShelfPhoto(): void {
    this.shelfPhotoDataUrl = null;
    try {
      const outletId = this.outlet?.id;
      if (outletId) sessionStorage.removeItem(`so_shelf_photo_${outletId}`);
    } catch {
      // ignore
    }
  }

  submitNoOrder(): void {
    const outletId = this.outlet!.id;
    const salesmanId = this.auth.currentUser!.id;
    const date = new Date().toISOString().split('T')[0];
    this.outletsApi.noOrder(outletId, { salesmanId, date, reason: this.noOrderReason, notes: this.noOrderNotes.trim() || undefined }).subscribe({
      next: () => this.router.navigate(['/salesman/beat-plan']),
      error: () => this.router.navigate(['/salesman/beat-plan']),
    });
  }

  generateAiNotes(target: 'noOrder' | 'shelf'): void {
    const outletName = this.outlet?.name || 'Outlet';
    const area = this.outlet?.area ? ` (${this.outlet.area})` : '';
    const timestamp = new Date().toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });

    const raw = (target === 'noOrder' ? this.noOrderNotes : this.shelfRemarks).trim();
    const reasonLabel = this.noOrderReasons.find(r => r.value === this.noOrderReason)?.label;

    const lines: string[] = [];
    lines.push(`Visit Note — ${outletName}${area}`);
    lines.push(`Time: ${timestamp}`);
    if (target === 'noOrder') lines.push(`Outcome: Non-productive (No Order)`);
    if (target === 'noOrder' && reasonLabel) lines.push(`Reason: ${reasonLabel}`);
    lines.push('');
    if (raw) {
      const cleaned = raw.replace(/\s+/g, ' ').trim();
      lines.push(`Summary: ${cleaned.length > 140 ? cleaned.slice(0, 140) + '…' : cleaned}`);
    } else {
      lines.push('Summary:');
    }
    lines.push('');
    lines.push('Next steps:');
    if (target === 'noOrder') {
      if (this.noOrderReason === 'payment_issue') lines.push('- Collect payment / discuss settlement plan');
      else if (this.noOrderReason === 'stock_issue') lines.push('- Check distributor stock + offer alternates');
      else if (this.noOrderReason === 'closed') lines.push('- Revisit later today / reschedule visit');
      else lines.push('- Follow up on requirement and revisit');
      lines.push('- Record any competitor activity (if relevant)');
    } else {
      lines.push('- Capture competitor brands + shelf visibility');
      lines.push('- Plan next order based on shelf + demand');
    }
    lines.push('');
    lines.push('Tags:');
    const tags: string[] = [];
    if (this.outlet?.outstandingAmount && this.outlet.outstandingAmount > 0) tags.push('outstanding');
    if (target === 'noOrder' && this.noOrderReason) tags.push(this.noOrderReason);
    if (target === 'shelf') tags.push('market');
    lines.push(tags.length ? tags.map(t => `#${t}`).join(' ') : '#visit');

    this.aiSuggestion = { target, text: lines.join('\n') };
  }

  applyAiNotes(): void {
    if (!this.aiSuggestion) return;
    if (this.aiSuggestion.target === 'noOrder') this.noOrderNotes = this.aiSuggestion.text;
    else this.shelfRemarks = this.aiSuggestion.text;
    this.aiSuggestion = null;
  }

  clearAiSuggestion(): void {
    this.aiSuggestion = null;
  }

  private fetchInsights(outletId: string): void {
    this.insightsLoading = true;
    this.insightsError = null;
    this.analyticsApi.outletSummary(outletId, 90).subscribe({
      next: (summary) => {
        this.analyticsSummary = summary;
        this.insightsLoading = false;
        if (this.activeTab === 'insights') setTimeout(() => this.renderTrendChart(), 0);
        if (this.prefs?.recommendationsEnabled) this.fetchRecommendations(outletId);
      },
      error: (err) => {
        this.insightsError = err?.error?.errors?.[0]?.message || 'Unable to load insights.';
        this.analyticsSummary = null;
        this.insightsLoading = false;
      },
    });
  }

  private fetchRecommendations(outletId: string): void {
    if (!this.prefs?.recommendationsEnabled) return;
    const salesmanId = this.auth.currentUser!.id;
    this.recommendationsLoading = true;
    this.analyticsApi.outletRecommendations(outletId, salesmanId).subscribe({
      next: (recs) => { this.recommendations = recs; this.recommendationsLoading = false; },
      error: () => { this.recommendations = []; this.recommendationsLoading = false; },
    });
  }

  private renderTrendChart(): void {
    const canvas = this.trendCanvas?.nativeElement;
    if (!canvas || !this.analyticsSummary) return;

    this.trendChart?.destroy();
    const labels = this.analyticsSummary.trend.map(p => p.date.slice(5)); // MM-DD
    const values = this.analyticsSummary.trend.map(p => p.totalValue);

    this.trendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Sales',
          data: values,
          borderColor: '#5e35b1',
          backgroundColor: 'rgba(94,53,177,0.12)',
          tension: 0.35,
          fill: true,
          pointRadius: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { ticks: { callback: (v: any) => `₹${v}` } } },
      },
    });
  }

  private getCurrentLocation(): Promise<{ lat: number; lng: number; accuracyM?: number; timestamp?: string }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('Location not supported on this device.'));
      navigator.geolocation.getCurrentPosition(
        pos => resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
          timestamp: new Date(pos.timestamp).toISOString(),
        }),
        () => reject(new Error('Enable location to check in.')),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }
}
