import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OutletsApi } from '../../../api/outlets.api';
import { BeatsApi } from '../../../api/beats.api';
import { Outlet, Beat, OutletVisitStatus } from '../../../core/models';
import { AuthService } from '../../../core/auth/auth.service';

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
  loading = true;
  searchTerm = '';
  filterStatus = '';
  filterType = '';

  statusOptions = ['', 'planned', 'visited', 'productive', 'non_productive'];
  typeOptions = ['', 'general_trade', 'modern_trade', 'wholesale', 'hotel_restaurant'];

  constructor(
    private outletsApi: OutletsApi,
    private beatsApi: BeatsApi,
    public auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.beatsApi.list(this.auth.currentUser!.id).subscribe(beats => {
      this.beats = beats;
      this.outletsApi.list().subscribe(outlets => {
        const beatOutletIds = new Set(beats.flatMap(b => b.outletIds));
        this.outlets = outlets
          .filter(o => beatOutletIds.has(o.id))
          .map(o => ({ ...o, visitStatus: 'planned' as OutletVisitStatus }));
        this.applyFilters();
        this.loading = false;
      });
    });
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
    this.router.navigate(['/salesman/outlet', outlet.id]);
  }
}
