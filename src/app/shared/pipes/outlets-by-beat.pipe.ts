import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'outletsByBeat' })
export class OutletsByBeatPipe implements PipeTransform {
  transform(outlets: any[], beatId: string): any[] {
    return outlets.filter(o => o.beatId === beatId);
  }
}
