const R = 6371; // km
const rad = (d) => (d * Math.PI) / 180;

export function haversine(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Road geometry between two points. Uses the public OSRM demo router;
 * falls back to an estimated straight line if it is unreachable.
 */
export async function routeGeometry(from, to) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    const json = await res.json();
    const r = json.routes?.[0];
    if (!r) throw new Error('no route');
    return {
      coords: r.geometry.coordinates, // [lng, lat]
      distanceKm: r.distance / 1000,
      durationMin: r.duration / 60,
      source: 'osrm',
    };
  } catch {
    const n = 60;
    const coords = Array.from({ length: n + 1 }, (_, i) => [
      from.lng + ((to.lng - from.lng) * i) / n,
      from.lat + ((to.lat - from.lat) * i) / n,
    ]);
    const distanceKm = haversine(from, to) * 1.25;
    return { coords, distanceKm, durationMin: (distanceKm / 55) * 60, source: 'estimate' };
  }
}

/** Cumulative km at each vertex, scaled so the last value equals totalKm. */
export function cumulativeKm(coords, totalKm) {
  const cum = [0];
  for (let i = 1; i < coords.length; i++) {
    const [aLng, aLat] = coords[i - 1];
    const [bLng, bLat] = coords[i];
    cum.push(cum[i - 1] + haversine({ lat: aLat, lng: aLng }, { lat: bLat, lng: bLng }));
  }
  const k = cum.at(-1) > 0 ? totalKm / cum.at(-1) : 1;
  return cum.map((v) => v * k);
}

/** Nearest vertex on the route to a point: returns { km along route, offKm }. */
export function projectOnRoute(point, coords, cum) {
  let best = { km: 0, offKm: Infinity };
  // sampling every vertex is fine for a few thousand points
  for (let i = 0; i < coords.length; i++) {
    const d = haversine(point, { lat: coords[i][1], lng: coords[i][0] });
    if (d < best.offKm) best = { km: cum[i], offKm: d };
  }
  return best;
}
