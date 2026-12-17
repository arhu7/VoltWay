import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api';
import { useApp, fmtMin } from '../store';
import { Page, stagger, rise } from '../components/ui';
import MapView from '../components/MapView';
import SocChart from '../components/SocChart';
import Icon from '../components/Icon';

export default function Planner() {
  const { vehicle, places, toast, refreshTrips } = useApp();
  const [params] = useSearchParams();
  const [from, setFrom] = useState(params.get('from') || '');
  const [to, setTo] = useState(params.get('to') || '');
  const [battery, setBattery] = useState(params.get('battery') ? Number(params.get('battery')) : null);
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const auto = useRef(false);

  // defaults once data arrives
  useEffect(() => { if (!from && places.home) setFrom(places.home.name); }, [places.home]); // eslint-disable-line
  useEffect(() => { if (battery == null && vehicle) setBattery(vehicle.batteryPct); }, [vehicle]); // eslint-disable-line

  const find = (name) => places.items.find((p) => p.name.toLowerCase() === name.trim().toLowerCase());
  const fromP = find(from), toP = find(to);
  const reserve = vehicle?.reservePct ?? 15;
  const usable = vehicle && battery != null ? Math.max(0, Math.round(((battery - reserve) / 100) * vehicle.rangeKm)) : 0;

  const run = async (e) => {
    e?.preventDefault();
    if (!fromP || !toP) { setError(!fromP ? 'Pick a start point from the suggestions.' : 'Pick a destination from the suggestions.'); return; }
    setError(null); setBusy(true); setSaved(false);
    try {
      const p = await api.plan({ from: fromP, to: toP, batteryPct: battery });
      setPlan({ ...p, fromName: fromP.name, toName: toP.name });
    } catch (er) { setError(er.message); } finally { setBusy(false); }
  };

  // plan automatically when arriving from a saved trip / station link
  useEffect(() => {
    if (auto.current || !params.get('to') || !places.items.length || battery == null) return;
    auto.current = true;
    if (fromP && toP) run();
  }, [places.items.length, battery]); // eslint-disable-line

  const save = async () => {
    await api.saveTrip({ from: fromP, to: toP, batteryPct: battery, distanceKm: plan.distanceKm, durationMin: plan.totalMin, stops: plan.stops.length });
    setSaved(true); refreshTrips(); toast('Trip saved to the sidebar');
  };

  const route = useMemo(() => plan && ({ coords: plan.coords, stops: plan.stops.map((s) => ({ lat: s.station.lat, lng: s.station.lng, name: s.station.name })) }), [plan]);
  const nearby = useMemo(() => (plan?.nearby || []).filter((n) => !plan.stops.some((s) => s.station._id === n._id)).map((n) => ({ ...n, dim: true })), [plan]);

  return (
    <Page crumb={['Overview', 'Route planner']} badge="Estimates · sample data"
      tools={<button className="btn sec sm" disabled={!plan?.ok || saved} onClick={save}><Icon name={saved ? 'check' : 'bookmark'} size={14} />{saved ? 'Saved' : 'Save trip'}</button>}
      style={{ flexDirection: 'row', gap: 20 }}>
      <div style={{ width: 340, flex: 'none', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto', paddingBottom: 4 }}>
        <div><h1>Route planner</h1><p className="sub">Stops are added when your range runs short.</p></div>

        <form className="panel" onSubmit={run} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
          <datalist id="pl-places">{places.items.map((p) => <option key={p.name} value={p.name} />)}</datalist>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
              <div className="field"><label htmlFor="pl-from">From</label>
                <div className={`inp ${error && !fromP ? 'invalid' : ''}`}><span style={{ width: 8, height: 8, borderRadius: '50%', border: '2px solid var(--ink)', flex: 'none' }} /><input id="pl-from" list="pl-places" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Start point" /></div></div>
              <div className="field"><label htmlFor="pl-to">To</label>
                <div className={`inp ${error && !toP ? 'invalid' : ''}`}><span style={{ width: 8, height: 8, background: 'var(--accent)', borderRadius: 2, flex: 'none' }} /><input id="pl-to" list="pl-places" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Destination" /></div></div>
            </div>
            <button type="button" className="iconbtn" style={{ marginTop: 20 }} aria-label="Swap start and destination" onClick={() => { setFrom(to); setTo(from); }}><Icon name="swap" /></button>
          </div>

          <div className="field">
            <label htmlFor="pl-bat" style={{ display: 'flex', justifyContent: 'space-between' }}>Battery now <span className="mono" style={{ color: 'var(--ink)' }}>{battery ?? '–'}%</span></label>
            <div className="range">
              <div className="track" />
              <div className="fill" style={{ width: `${battery ?? 0}%`, background: battery <= reserve ? 'var(--bad)' : undefined }} />
              <div className="mark" style={{ left: `${reserve}%` }} />
              <input id="pl-bat" type="range" min="1" max="100" value={battery ?? 50} onChange={(e) => setBattery(Number(e.target.value))} aria-valuetext={`${battery}%, about ${usable} km usable`} />
              <div className="thumb" style={{ left: `${battery ?? 0}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }} className="faint"><span>≈ {usable} km usable</span><span style={{ color: 'var(--bad)' }}>{reserve}% reserve</span></div>
          </div>
          {error && <div className="note bad" role="alert">{error}</div>}
          <button className="btn ink" disabled={busy || !vehicle}>{busy ? <><span className="spin" />Planning route…</> : 'Plan route'}</button>
        </form>

        <AnimatePresence mode="wait">
          {plan && (
            <motion.div key={plan.fromName + plan.toName + plan.startPct} variants={stagger} initial="hidden" animate="show" exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <motion.div variants={rise} className={`note ${!plan.ok ? 'bad' : plan.stops.length ? '' : 'ok'}`} role="status">
                {!plan.ok
                  ? <><b>Can’t reach a compatible charger.</b> Your usable range ends around km {plan.failed.reachKm}. Charge more before leaving, or lower the reserve in Vehicle settings.</>
                  : plan.stops.length
                    ? <><b>{plan.distanceKm} km is past your range.</b> Added {plan.stops.length} charging stop{plan.stops.length > 1 ? 's' : ''}.</>
                    : <><b>You can make it without charging.</b> You’ll arrive with about {plan.arrivePct}%.</>}
                {plan.warnings.map((w) => <div key={w} style={{ marginTop: 4 }}>{w}</div>)}
                {plan.source === 'estimate' && <div style={{ marginTop: 4 }}>Road data unavailable, so distance is estimated.</div>}
              </motion.div>

              <motion.div variants={rise} className="panel">
                <div className="ph"><h3>Itinerary</h3><span className="mono muted" style={{ fontSize: 12 }}>{fmtMin(plan.totalMin)} · {plan.distanceKm} km</span></div>
                <div style={{ padding: '6px 16px' }}>
                  <Step km="0 km" dot={<span style={{ width: 10, height: 10, borderRadius: '50%', border: '2px solid var(--ink)', marginTop: 4 }} />} title={plan.fromName.split(',')[0]} sub={`Leave with ${plan.startPct}%`} />
                  {plan.stops.map((s, i) => (
                    <Step key={i} km={`${s.km} km`} dot={<span className="mono" style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--accent)', color: 'var(--accent-ink)', fontSize: 10, display: 'grid', placeItems: 'center', marginTop: 2 }}>{i + 1}</span>}
                      title={s.station.name} sub={<span style={{ color: 'var(--ink2)' }}>Charge {s.minutes} min · {s.arrivePct}% → {s.departPct}%{s.cost ? ` · Rs ${s.cost.toLocaleString()}` : ''}</span>} />
                  ))}
                  {plan.ok && <Step km={`${plan.distanceKm} km`} dot={<span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--ink)', marginTop: 4 }} />} title={plan.toName.split(',')[0]} sub={`Arrive with ~${plan.arrivePct}%`} />}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderTop: '1px solid var(--line)' }}>
                  {[['Driving', fmtMin(plan.driveMin)], ['Charging', fmtMin(plan.chargeMin)], ['Cost', plan.totalCost ? `Rs ${plan.totalCost.toLocaleString()}` : '–']].map(([k, v], i) => (
                    <div key={k} style={{ padding: '10px 16px', borderRight: i < 2 ? '1px solid var(--line)' : 0 }}><div className="faint" style={{ fontSize: 12 }}>{k}</div><div className="mono" style={{ marginTop: 2 }}>{v}</div></div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {!plan && !busy && <div className="panel empty" style={{ padding: 28 }}><Icon name="route" size={22} /><div>Pick a start and destination, set your battery, then press <b style={{ color: 'var(--ink)' }}>Plan route</b>.</div></div>}
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
        <MapView stations={nearby} route={route} zoom={10.4} home={places.home} style={{ flex: 1 }}
          note={plan ? <>Tilted 3D view · use <Icon name="cube" size={12} style={{ verticalAlign: -2 }} /> to flatten</> : null}
          legend={plan ? <><span>● Route</span><span style={{ color: 'var(--accent)' }}>■ Charging stop</span><span className="faint">● Other chargers nearby</span></> : true} />
        <AnimatePresence>
          {plan && (
            <motion.div className="panel" style={{ height: 230, display: 'flex', flexDirection: 'column', flex: 'none' }}
              initial={{ opacity: 0, y: 30, rotateX: -12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0 }} transformTemplate={(_, t) => `perspective(1000px) ${t}`}>
              <div className="ph" style={{ padding: '12px 16px' }}>
                <h3>Battery along the route</h3>
                <span className="muted" style={{ fontSize: 12 }}>
                  <span style={{ display: 'inline-block', width: 14, borderTop: '2px solid var(--ink)', verticalAlign: 'middle' }} /> with stops
                  {plan.needsStops && <>&nbsp;&nbsp;<span style={{ display: 'inline-block', width: 14, borderTop: '2px dashed var(--bad)', verticalAlign: 'middle' }} /> without</>}
                  &nbsp;&nbsp;<span style={{ display: 'inline-block', width: 10, height: 8, background: 'var(--bad)', opacity: 0.2, verticalAlign: 'middle' }} /> reserve
                </span>
              </div>
              <SocChart plan={plan} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Page>
  );
}

function Step({ km, dot, title, sub }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 16px 1fr', gap: 10, padding: '10px 0', borderTop: '1px dashed var(--line)' }} className="step">
      <span className="mono faint" style={{ fontSize: 12 }}>{km}</span>{dot}
      <div><div className="nm">{title}</div><div className="ar">{sub}</div></div>
    </div>
  );
}
