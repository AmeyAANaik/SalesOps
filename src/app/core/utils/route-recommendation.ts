import { Outlet } from '../models';
import { haversineDistanceM } from './geo';

export interface LatLng {
  lat: number;
  lng: number;
}

export function getOutletLatLng(outlet: Outlet): LatLng | null {
  if (typeof outlet.latitude !== 'number' || typeof outlet.longitude !== 'number') return null;
  return { lat: outlet.latitude, lng: outlet.longitude };
}

export function nearestFirst<T extends Outlet>(outlets: T[], origin: LatLng): T[] {
  const remaining = [...outlets];
  const ordered: T[] = [];
  let current = origin;

  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const ll = getOutletLatLng(remaining[i]);
      if (!ll) continue;
      const d = haversineDistanceM(current, ll);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    }
    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    const ll = getOutletLatLng(next);
    if (ll) current = ll;
  }

  return ordered;
}
