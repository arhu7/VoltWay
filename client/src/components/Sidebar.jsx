import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp, rangeNow } from '../store';
import { api } from '../api';
import { BatterySeg } from './ui';
import Icon from './Icon';

export const NAV = [
  { to: '/', label: 'Overview', icon: 'grid', key: 'o' },
  { to: '/stations', label: 'Stations', icon: 'pin', key: 's' },
  { to: '/planner', label: 'Route planner', icon: 'route', key: 'r' },
  { to: '/vehicle', label: 'Vehicle', icon: 'car', key: 'v' },
];

const short = (n = '') => n.split(',')[0];

export default function Sidebar() {
  const { vehicle, trips, refreshTrips, toast, mode, setMode } = useApp();
  const { pathname } = useLocation();
  const nav = useNavigate();

  const openTrip = (t) => {
    const p = new URLSearchParams({ from: t.from.name, to: t.to.name, battery: t.batteryPct });
    nav(`/planner?${p}`);
  };
  const removeTrip = async (e, t) => {
    e.stopPropagation();
    await api.deleteTrip(t._id);
    refreshTrips();
    toast('Trip removed');
  };

  return (
    <aside className="side">
      <div className="brand"><span className="m"><Icon name="zap" size={14} /></span><span>voltway</span></div>

      <nav className="navg" aria-label="Main">
        {NAV.map((n) => {
          const active = n.to === '/' ? pathname === '/' : pathname.startsWith(n.to);
          return (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={active ? 'active' : ''} style={{ zIndex: 0 }}>
              {active && <motion.span className="pill" layoutId="navpill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <Icon name={n.icon} />
              <span>{n.label}</span>
              <span className="k" aria-hidden="true">G {n.key.toUpperCase()}</span>
            </NavLink>
          );
        })}
      </nav>

      <nav className="navg saved" aria-label="Saved trips">
        <div className="cap">Saved trips</div>
        {trips.length === 0 && <div className="empty" style={{ padding: '0 10px', alignItems: 'flex-start' }}>Plan a route and press “Save trip”.</div>}
        {trips.map((t) => (
          <div key={t._id} className="lk" role="button" tabIndex={0} onClick={() => openTrip(t)} onKeyDown={(e) => e.key === 'Enter' && openTrip(t)}>
            {short(t.from?.name)} → {short(t.to?.name)}
            <button className="del" aria-label="Remove saved trip" onClick={(e) => removeTrip(e, t)}><Icon name="x" size={13} /></button>
          </div>
        ))}
      </nav>

      <div className="vbox">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontWeight: 600 }}>{vehicle?.name || '—'}</span>
          <span className="faint" style={{ fontSize: 12 }}>{vehicle?.connector}</span>
        </div>
        <BatterySeg pct={vehicle?.batteryPct || 0} low={vehicle && vehicle.batteryPct <= vehicle.reservePct} />
        <div className="mono" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{vehicle?.batteryPct ?? '–'}%</span><span className="muted">{rangeNow(vehicle)} km</span>
        </div>
        <div className="theme" role="group" aria-label="Colour theme">
          {[['light', 'sun'], ['system', 'monitor'], ['dark', 'moon']].map(([m, ic]) => (
            <button key={m} aria-pressed={mode === m} aria-label={`${m} theme`} title={`${m[0].toUpperCase() + m.slice(1)} theme`} onClick={() => setMode(m)}>
              {mode === m && <motion.i className="knob" layoutId="themeknob" style={{ inset: 0, width: 'auto' }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
              <Icon name={ic} size={14} style={{ position: 'relative' }} />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
