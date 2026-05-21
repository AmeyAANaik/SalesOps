import { Component, OnInit } from '@angular/core';
import { BeatsApi } from '../../../api/beats.api';
import { OutletsApi } from '../../../api/outlets.api';
import { Beat, Outlet } from '../../../core/models';
import { MOCK_USERS } from '../../../mock-mw/data';

@Component({
  selector: 'app-territory',
  templateUrl: './territory.component.html',
  styleUrls: ['./territory.component.scss'],
})
export class TerritoryComponent implements OnInit {
  beats: Beat[] = [];
  outlets: Outlet[] = [];
  salesmen = MOCK_USERS.filter(u => u.role === 'salesman');
  loading = true;
  showForm = false;
  newBeat = { name: '', area: '', salesmanId: '', outletIds: [] as string[] };

  constructor(private beatsApi: BeatsApi, private outletsApi: OutletsApi) {}

  ngOnInit(): void {
    this.beatsApi.list().subscribe(beats => {
      this.beats = beats;
      this.outletsApi.list().subscribe(outlets => { this.outlets = outlets; this.loading = false; });
    });
  }

  getOutletsForBeat(beat: Beat): Outlet[] { return this.outlets.filter(o => beat.outletIds.includes(o.id)); }
  getSalesmanName(id: string): string { return this.salesmen.find(s => s.id === id)?.name || id; }
}
