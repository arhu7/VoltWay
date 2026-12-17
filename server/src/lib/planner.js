import { routeGeometry, cumulativeKm, projectOnRoute } from './geo.js';

const CHARGE_TO = 80; // % – fast charging slows a lot above 80%
const MAX_DETOUR_KM = 4;

/**
 * Plans a trip and inserts charging stops when the usable range
 * (battery above the reserve) does not cover the distance.
 */
export async function planTrip({ from, to, batteryPct, vehicle, stations }) {
  const route = await routeGeometry(from, to);
  const total = route.distanceKm;
  const cum = cumulativeKm(route.coords, total);
  const { rangeKm, capacityKwh, reservePct, connector, minPowerKw } = vehicle;

  const pctToKm = (pct) => (pct / 100) * rangeKm;
  const usableKm = (pct) => Math.max(0, pctToKm(pct - reservePct));
  const warnings = [];

  // compatible, working stations that sit close to the route
  const compatible = stations.filter((s) => s.connectors.includes(connector) && s.status !== 'Offline');
  let candidates = compatible
    .map((s) => ({ s, ...projectOnRoute(s, route.coords, cum) }))
    .filter((c) => c.offKm <= MAX_DETOUR_KM && c.km > 1 && c.km < total - 1);
  const fast = candidates.filter((c) => c.s.powerKw >= minPowerKw);
  if (fast.length) candidates = fast;
  else if (candidates.length && minPowerKw > 0) warnings.push('No stations meet your preferred speed on this route, so slower ones are included.');
  candidates.sort((a, b) => a.km - b.km);

  if (batteryPct <= reservePct) warnings.push(`You are starting at or below your ${reservePct}% reserve.`);

  const stops = [];
  let soc = batteryPct;
  let pos = 0;
  let chargeMin = 0;
  let failed = null;

  for (let guard = 0; pos + usableKm(soc) < total && guard < 10; guard++) {
    const reach = pos + usableKm(soc);
    const options = candidates.filter((c) => c.km > pos + 0.5 && c.km <= reach);
    if (!options.length) {
      failed = { reachKm: Math.round(reach), atKm: Math.round(pos) };
      break;
    }
    // go as far as possible; break ties by faster charger
    const pick = options.reduce((a, b) => (b.km > a.km || (b.km === a.km && b.s.powerKw > a.s.powerKw) ? b : a));
    const arrive = soc - ((pick.km - pos) / rangeKm) * 100;
    const target = Math.max(arrive, CHARGE_TO);
    const kwh = ((target - arrive) / 100) * capacityKwh;
    const effKw = Math.min(pick.s.powerKw, 120) * 0.85;
    const minutes = Math.round((kwh / effKw) * 60) + 3;
    stops.push({
      station: pick.s,
      km: Math.round(pick.km),
      arrivePct: Math.round(arrive),
      departPct: Math.round(target),
      minutes,
      kwh: Math.round(kwh * 10) / 10,
      cost: pick.s.pricePerKwh != null ? Math.round(kwh * pick.s.pricePerKwh) : null,
    });
    chargeMin += minutes;
    soc = target;
    pos = pick.km;
  }

  const arrivePct = failed ? null : Math.round(soc - ((total - pos) / rangeKm) * 100);

  // battery curve for the chart: [km, %]
  const curve = [[0, batteryPct]];
  for (const st of stops) curve.push([st.km, st.arrivePct], [st.km, st.departPct]);
  if (!failed) curve.push([Math.round(total), arrivePct]);
  else curve.push([failed.reachKm, reservePct]);

  return {
    ok: !failed,
    failed,
    warnings,
    source: route.source,
    distanceKm: Math.round(total),
    driveMin: Math.round(route.durationMin),
    chargeMin,
    totalMin: Math.round(route.durationMin) + chargeMin,
    startPct: batteryPct,
    arrivePct,
    reservePct,
    usableKm: Math.round(usableKm(batteryPct)),
    needsStops: usableKm(batteryPct) < total,
    stops,
    curve,
    // where the car would hit the reserve with no stops
    rangeLimitKm: Math.round(usableKm(batteryPct)),
    totalCost: stops.reduce((a, s) => a + (s.cost || 0), 0),
    coords: route.coords,
    nearby: candidates.map((c) => ({ _id: c.s._id, name: c.s.name, lat: c.s.lat, lng: c.s.lng, status: c.s.status, km: Math.round(c.km) })),
  };
}
