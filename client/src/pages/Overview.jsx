import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import { useApp, rangeNow } from '../store';
import { Page, Tilt, Count, BatterySeg, stagger, rise } from '../components/ui';
import MapView from '../components/MapView';
import Icon from '../components/Icon';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function Overview() {
  const { vehicle, places, setPaletteOpen } = useApp();
  const [sum, setSum] = useState(null);
  const [near, setNear] = useState(null);
  const [dest, setDest] = useState('');
  const nav = useNavigate();
  const home = places.home;

  useEffect(() => {
    api.summary().then(setSum).catch(() => {});
    api.stations({ sort: 'distance' }).then((r) => setNear(r.items)).catch(() => setNear([]));
  }, []);

  const range = rangeNow(vehicle);
  const reserveKm = vehicle ? Math.round((vehicle.reservePct / 100) * vehicle.rangeKm) : 0;
  const freeFast = near?.filter((s) => s.distanceKm <= 5 && s.status === 'Available' && s.powerKw >= 50).length;
  const low = vehicle && vehicle.batteryPct <= vehicle.reservePct + 10;
  const headline = !vehicle ? 'Loading your vehicle…'
    : low ? `Battery is low (${vehicle.batteryPct}%). The nearest free charger is ${near?.find((s) => s.status === 'Available')?.distanceKm ?? '–'} km away.`
    : `Enough charge for about ${range - reserveKm} km before your reserve. ${freeFast ?? '–'} fast chargers are free within 5 km.`;

  const quickPlan = (e) => {
    e.preventDefault();
    const p = places.items.find((x) => x.name.toLowerCase() === dest.trim().toLowerCase());
    nav(`/planner?${new URLSearchParams({ from: home?.name || '', to: p ? p.name : dest })}`);
  };

  return (
    <Page crumb={['Overview']} badge="Sample data · Karachi"
      tools={<button className="searchbtn" onClick={() => setPaletteOpen(true)}><Icon name="search" />Search stations, places<span className="kbd">Ctrl K</span></button>}>
      <div>
        <h1>{greet()}</h1>
        <p className="sub">{headline}</p>
      </div>

      <motion.div className="panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', overflow: 'visible' }} variants={stagger} initial="hidden" animate="show">
        {[
          { k: 'Battery', v: vehicle?.batteryPct, u: '%', extra: <BatterySeg pct={vehicle?.batteryPct || 0} low={low} /> },
          { k: 'Estimated range', v: vehicle ? range : null, u: ' km', extra: <span className="faint">of {vehicle?.rangeKm ?? '–'} km full · {vehicle?.reservePct}% reserve kept</span> },
          { k: 'Stations within 10 km', v: sum?.nearCount, extra: sum && <span><span className="st Available">{sum.available} free</span>&nbsp;&nbsp;<span className="st Busy">{sum.busy} busy</span>&nbsp;&nbsp;<span className="st Offline">{sum.offline} off</span></span> },
          { k: 'Avg. price nearby', v: sum?.avgPrice, u: ' Rs/kWh', extra: <span className="faint">≈ Rs {sum?.avgPrice && vehicle ? (sum.avgPrice * vehicle.capacityKwh).toLocaleString() : '–'} for a full charge</span> },
        ].map((c, i) => (
          <Tilt key={c.k} variants={rise} style={{ padding: '16px 18px', borderRight: i < 3 ? '1px solid var(--line)' : 0 }}>
            <div className="muted" style={{ fontSize: 12 }}>{c.k}</div>
            <div className="mono" style={{ fontSize: 26, margin: '6px 0 8px' }}><Count value={c.v} />{c.u && <span className="faint" style={{ fontSize: 15 }}>{c.u}</span>}</div>
            <div style={{ fontSize: 12 }}>{c.extra}</div>
          </Tilt>
        ))}
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 20, flex: 1, minHeight: 420 }}>
        <MapView stations={near || []} home={home} radiusKm={10} zoom={11.4} onSelect={(id) => nav(`/stations?id=${id}`)} />

        <motion.div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} variants={stagger} initial="hidden" animate="show">
          <Tilt variants={rise} max={1.5} className="panel" style={{ overflow: 'hidden' }}>
            <div className="ph"><h3>Nearest stations</h3><button className="btn ghost sm" onClick={() => nav('/stations')}>View all <Icon name="arrow" size={14} /></button></div>
            <table>
              <tbody>
                {!near && [0, 1, 2, 3].map((i) => <tr key={i}><td><div className="skel" style={{ width: 140 }} /></td><td><div className="skel" style={{ width: 60 }} /></td></tr>)}
                {near?.slice(0, 5).map((s) => (
                  <tr key={s._id} onClick={() => nav(`/stations?id=${s._id}`)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && nav(`/stations?id=${s._id}`)}>
                    <td><div className="nm">{s.name}</div><div className="ar">{s.area}</div></td>
                    <td><span className={`st ${s.status}`}>{s.status}</span></td>
                    <td className="n">{s.distanceKm.toFixed(1)} km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Tilt>

          <Tilt variants={rise} max={1.5} as="form" className="panel" onSubmit={quickPlan} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Quick trip</h3>
            <div className="inp"><span style={{ width: 8, height: 8, borderRadius: '50%', border: '2px solid var(--ink)' }} />{home?.name || 'Current location'}</div>
            <div className="inp">
              <span style={{ width: 8, height: 8, background: 'var(--accent)', borderRadius: 2 }} />
              <input list="ov-places" placeholder="Where to?" value={dest} onChange={(e) => setDest(e.target.value)} aria-label="Destination" />
              <datalist id="ov-places">{places.items.filter((p) => !p.station).map((p) => <option key={p.name} value={p.name} />)}</datalist>
            </div>
            <button className="btn ink" disabled={!dest.trim()}>Check if I can make it</button>
          </Tilt>
        </motion.div>
      </div>
    </Page>
  );
}
