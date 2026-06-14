import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { OutletsApi } from '../../../api/outlets.api';
import { BeatsApi } from '../../../api/beats.api';
import { Outlet, Beat, OutletVisitStatus, OutletVisit, DayPlan } from '../../../core/models';
import { AuthService } from '../../../core/auth/auth.service';
import { forkJoin } from 'rxjs';
import * as L from 'leaflet';
import { nearestFirst } from '../../../core/utils/route-recommendation';

interface OutletWithStatus extends Outlet {
  visitStatus: OutletVisitStatus;
}

@Component({
  selector: 'app-beat-plan',
  templateUrl: './beat-plan.component.html',
  styleUrls: ['./beat-plan.component.scss'],
})
export class BeatPlanComponent implements OnInit {
  beats: Beat[] = [];
  outlets: OutletWithStatus[] = [];
  filtered: OutletWithStatus[] = [];
  dayPlan?: DayPlan;
  loading = true;
  searchTerm = '';
  filterStatus = '';
  filterType = '';
  selectedBeatId: string | null = null;
  geoError: string | null = null;
  currentPos: { lat: number; lng: number } | null = null;
  nextOutlet: OutletWithStatus | null = null;
  selectedDestinationOutletId: string | null = null;
  navActive = false;
  navInfo: { distanceM: number; durationS: number } | null = null;
  navError: string | null = null;
  private map: L.Map | null = null;
  private watchId: number | null = null;
  private markersLayer: L.LayerGroup | null = null;
  private routeLayer: L.GeoJSON | null = null;
  @ViewChild('mapEl') mapEl?: ElementRef<HTMLDivElement>;

  statusOptions = ['', 'planned', 'visited', 'productive', 'non_productive'];
  typeOptions = ['', 'general_trade', 'modern_trade', 'wholesale', 'hotel_restaurant'];

  constructor(
    private outletsApi: OutletsApi,
    private beatsApi: BeatsApi,
    public auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const salesmanId = this.auth.currentUser!.id;
    const today = new Date().toISOString().split('T')[0];

    forkJoin({
      beats: this.beatsApi.list(salesmanId),
      dayPlan: this.beatsApi.getDayPlan(),
      outlets: this.outletsApi.list(),
      visits: this.outletsApi.listVisits({ salesmanId, date: today }),
    }).subscribe({
      next: ({ beats, dayPlan, outlets, visits }) => {
        this.beats = beats;
        this.dayPlan = dayPlan;
        this.selectedBeatId = beats[0]?.id || null;
        const beatOutletIds = new Set(beats.flatMap(b => b.outletIds));
        const visitByOutletId = new Map<string, OutletVisit>(visits.map((v: OutletVisit) => [v.outletId, v] as [string, OutletVisit]));

        this.outlets = outlets
          .filter(o => beatOutletIds.has(o.id))
          .map(o => ({ ...o, visitStatus: (visitByOutletId.get(o.id)?.status || 'planned') as OutletVisitStatus }));

        this.applyFilters();
        this.loading = false;
        setTimeout(() => this.initMap(), 0);
        this.startLocationWatch();
      },
      error: () => { this.loading = false; },
    });
  }

  ngOnDestroy(): void {
    if (this.watchId !== null) navigator.geolocation.clearWatch(this.watchId);
    this.watchId = null;
    this.map?.remove();
    this.map = null;
  }

  applyFilters(): void {
    this.filtered = this.outlets.filter(o => {
      const matchSearch = !this.searchTerm || o.name.toLowerCase().includes(this.searchTerm.toLowerCase()) || o.area.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchStatus = !this.filterStatus || o.visitStatus === this.filterStatus;
      const matchType = !this.filterType || o.type === this.filterType;
      return matchSearch && matchStatus && matchType;
    });
  }

  visitOutlet(outlet: OutletWithStatus): void {
    if (this.dayPlan?.status === 'not_started') {
      this.router.navigate(['/salesman/start-day']);
      return;
    }
    this.router.navigate(['/salesman/outlet', outlet.id]);
  }

  selectBeat(beatId: string): void {
    this.selectedBeatId = beatId;
    this.selectedDestinationOutletId = null;
    this.stopNavigation();
    this.updateMap();
  }

  startNavigation(): void {
    if (this.navActive) {
      this.stopNavigation();
      return;
    }
    void this.startEmbeddedNavigation();
  }

  setDestination(outletId: string | null): void {
    this.selectedDestinationOutletId = outletId || null;
    this.stopNavigation();
    this.updateMap();
  }

  getDestinationOptions(): OutletWithStatus[] {
    return this.outletsForSelectedBeat()
      .filter(o => o.visitStatus === 'planned')
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  private stopNavigation(): void {
    this.navActive = false;
    this.navInfo = null;
    this.navError = null;
    if (this.routeLayer) {
      this.routeLayer.remove();
      this.routeLayer = null;
    }
  }

  private initMap(): void {
    if (this.map || !this.mapEl?.nativeElement) return;
    const fallback = { lat: 19.1366, lng: 72.8295 };
    this.map = L.map(this.mapEl.nativeElement, { zoomControl: true }).setView([fallback.lat, fallback.lng], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(this.map);
    this.markersLayer = L.layerGroup().addTo(this.map);
    this.updateMap();
  }

  private async startEmbeddedNavigation(): Promise<void> {
    if (!this.map) return;
    if (!this.currentPos || !this.nextOutlet) return;
    if (typeof this.nextOutlet.latitude !== 'number' || typeof this.nextOutlet.longitude !== 'number') return;

    this.navError = null;
    this.navInfo = null;
    this.navActive = true;

    const start = { lat: this.currentPos.lat, lng: this.currentPos.lng };
    const end = { lat: this.nextOutlet.latitude, lng: this.nextOutlet.longitude };

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Route service error (${res.status})`);
      const json = await res.json();
      const route = json?.routes?.[0];
      const geometry = route?.geometry;
      if (!geometry) throw new Error('No route found');

      this.navInfo = {
        distanceM: Math.round(route.distance || 0),
        durationS: Math.round(route.duration || 0),
      };

      if (this.routeLayer) this.routeLayer.remove();
      this.routeLayer = L.geoJSON(geometry, {
        style: { color: '#1976d2', weight: 5, opacity: 0.9 },
      }).addTo(this.map);

      const bounds = this.routeLayer.getBounds();
      if (bounds.isValid()) this.map.fitBounds(bounds, { padding: [30, 30] });
    } catch (e: any) {
      this.navActive = false;
      this.navError = e?.message || 'Unable to start navigation.';
      if (this.routeLayer) {
        this.routeLayer.remove();
        this.routeLayer = null;
      }
    }
  }

  private startLocationWatch(): void {
    if (!navigator.geolocation) {
      this.geoError = 'Location not supported.';
      return;
    }
    this.watchId = navigator.geolocation.watchPosition(
      pos => {
        this.currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        this.geoError = null;
        this.updateMap();
      },
      () => { this.geoError = 'Enable location to see map navigation.'; },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }

  private outletsForSelectedBeat(): OutletWithStatus[] {
    if (!this.selectedBeatId) return [];
    const beat = this.beats.find(b => b.id === this.selectedBeatId);
    if (!beat) return [];
    const idSet = new Set(beat.outletIds);
    return this.filtered.filter(o => idSet.has(o.id));
  }

  private computeNextOutlet(): OutletWithStatus | null {
    if (!this.currentPos) return null;
    const candidates = this.outletsForSelectedBeat().filter(o => o.visitStatus === 'planned');
    if (candidates.length === 0) return null;

    if (this.selectedDestinationOutletId) {
      const chosen = candidates.find(o => o.id === this.selectedDestinationOutletId);
      if (chosen) return chosen;
      this.selectedDestinationOutletId = null;
    }

    const ordered = nearestFirst(candidates, this.currentPos);
    return ordered[0] || null;
  }

  private updateMap(): void {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();

    const outlets = this.outletsForSelectedBeat();
    const bounds: L.LatLngExpression[] = [];

    if (this.currentPos) {
      const meIcon = L.divIcon({ className: 'map-me', html: '<div class="pin pin-me"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
      L.marker([this.currentPos.lat, this.currentPos.lng], { icon: meIcon })
        .bindTooltip('You', { permanent: true, direction: 'top', offset: [0, -10], className: 'outlet-label me-label' })
        .addTo(this.markersLayer);
      bounds.push([this.currentPos.lat, this.currentPos.lng]);
    }

    for (const o of outlets) {
      if (typeof o.latitude !== 'number' || typeof o.longitude !== 'number') continue;
      const icon = L.divIcon({
        className: 'map-outlet',
        html: `<div class="pin ${o.visitStatus === 'planned' ? 'pin-planned' : 'pin-visited'}"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      L.marker([o.latitude, o.longitude], { icon })
        .bindPopup(`<b>${o.name}</b><br/>${o.area}`)
        .bindTooltip(o.name, { permanent: true, direction: 'top', offset: [0, -10], className: 'outlet-label' })
        .addTo(this.markersLayer);
      bounds.push([o.latitude, o.longitude]);
    }

    this.nextOutlet = this.computeNextOutlet();

    if (bounds.length) this.map.fitBounds(bounds as any, { padding: [30, 30] });
  }
}
