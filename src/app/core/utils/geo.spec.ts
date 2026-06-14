import { haversineDistanceM } from './geo';

describe('geo utils', () => {
  it('returns ~0m for identical points', () => {
    const d = haversineDistanceM({ lat: 19.0, lng: 72.0 }, { lat: 19.0, lng: 72.0 });
    expect(d).toBeLessThan(0.001);
  });

  it('returns a reasonable distance for known delta', () => {
    // Roughly ~111m per 0.001 degree latitude.
    const d = haversineDistanceM({ lat: 19.0, lng: 72.0 }, { lat: 19.001, lng: 72.0 });
    expect(d).toBeGreaterThan(90);
    expect(d).toBeLessThan(140);
  });
});

