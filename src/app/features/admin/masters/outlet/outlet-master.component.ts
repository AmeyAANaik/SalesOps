import { Component, OnInit } from '@angular/core';
import { OutletsApi } from '../../../../api/outlets.api';
import { Outlet } from '../../../../core/models';

@Component({
  selector: 'app-outlet-master',
  templateUrl: './outlet-master.component.html',
  styleUrls: ['./outlet-master.component.scss'],
})
export class OutletMasterComponent implements OnInit {
  outlets: Outlet[] = [];
  loading = true;

  constructor(private outletsApi: OutletsApi) {}

  ngOnInit(): void {
    this.outletsApi.list().subscribe({ next: o => { this.outlets = o; this.loading = false; }, error: () => { this.loading = false; } });
  }

  approve(outlet: Outlet, event: Event): void {
    event.stopPropagation();
    this.outletsApi.approve(outlet.id).subscribe(updated => {
      const idx = this.outlets.findIndex(o => o.id === outlet.id);
      if (idx >= 0) this.outlets[idx] = updated;
    });
  }
}
