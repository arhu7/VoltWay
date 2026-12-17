import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { api } from '../api';
import { Modal } from './ui';
import { NAV } from './Sidebar';
import Icon from './Icon';

/** Ctrl/⌘ K – jump to a page, a station, or plan a route to a place. */
export default function CommandPalette() {
  const { paletteOpen: open, setPaletteOpen, places } = useApp();
  const [q, setQ] = useState('');
  const [stations, setStations] = useState([]);
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const input = useRef(null);
  const close = () => setPaletteOpen(false);

  useEffect(() => {
    if (!open) return;
    setQ(''); setI(0);
    api.stations().then((r) => setStations(r.items)).catch(() => {});
    setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const items = useMemo(() => {
    const t = q.trim().toLowerCase();
    const has = (s) => !t || s.toLowerCase().includes(t);
    const out = [];
    NAV.filter((n) => has(n.label)).forEach((n) => out.push({ grp: 'Pages', icon: n.icon, label: n.label, run: () => nav(n.to) }));
    stations.filter((s) => has(s.name) || has(s.area)).slice(0, 6).forEach((s) =>
      out.push({ grp: 'Stations', icon: 'pin', label: s.name, hint: `${s.distanceKm} km`, run: () => nav(`/stations?id=${s._id}`) }));
    places.items.filter((p) => !p.station && has(p.name) && t).slice(0, 4).forEach((p) =>
      out.push({ grp: 'Plan a route', icon: 'route', label: `Route to ${p.name}`, run: () => nav(`/planner?to=${encodeURIComponent(p.name)}`) }));
    return out;
  }, [q, stations, places, nav]);

  const run = (it) => { if (!it) return; it.run(); close(); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
    if (e.key === 'Enter') run(items[i]);
  };

  let lastGrp = null;
  return (
    <Modal open={open} onClose={close} width={560}>
      <div className="cmd">
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={onKey}
          placeholder="Search pages, stations or places…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmd-list" />
        <ul id="cmd-list" role="listbox">
          {items.length === 0 && <div className="empty">Nothing matches “{q}”.</div>}
          {items.map((it, idx) => {
            const head = it.grp !== lastGrp ? <div className="grp" key={'g' + idx}>{it.grp}</div> : null;
            lastGrp = it.grp;
            return [head,
              <li key={idx} role="option" aria-selected={idx === i} onMouseEnter={() => setI(idx)} onClick={() => run(it)}>
                <Icon name={it.icon} /> {it.label} {it.hint && <span className="t mono">{it.hint}</span>}
              </li>];
          })}
        </ul>
      </div>
    </Modal>
  );
}
