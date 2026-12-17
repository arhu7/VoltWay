import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api';
import { useApp } from '../store';
import { Page, Segmented, Tilt, Count } from '../components/ui';
import Icon from '../components/Icon';

const CONNECTORS = [['CCS2', 'DC fast'], ['Type 2', 'AC'], ['CHAdeMO', 'DC'], ['GB/T', 'DC']];
const FIELDS = ['name', 'year', 'connector', 'rangeKm', 'capacityKwh', 'batteryPct', 'minPowerKw', 'reservePct'];

export default function Vehicle() {
  const { vehicle, setVehicle, toast } = useApp();
  const [f, setF] = useState(vehicle);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (vehicle && !f) setF(vehicle); }, [vehicle]); // eslint-disable-line

  const changes = useMemo(() => (f && vehicle ? FIELDS.filter((k) => String(f[k]) !== String(vehicle[k])) : []), [f, vehicle]);
  const errors = useMemo(() => {
    if (!f) return {};
    const e = {};
    if (!String(f.name).trim()) e.name = 'Enter a name.';
    if (!(f.year >= 2010 && f.year <= 2030)) e.year = '2010 – 2030';
    if (!(f.rangeKm >= 50 && f.rangeKm <= 1000)) e.rangeKm = '50 – 1000 km';
    if (!(f.capacityKwh >= 10 && f.capacityKwh <= 200)) e.capacityKwh = '10 – 200 kWh';
    if (!(f.batteryPct >= 0 && f.batteryPct <= 100)) e.batteryPct = '0 – 100%';
    return e;
  }, [f]);

  if (!f) return <Page crumb={['Overview', 'Vehicle']}><div className="skel" style={{ width: 200, height: 24 }} /></Page>;
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const num = (k) => (e) => set(k, e.target.value === '' ? '' : Number(e.target.value));
  const valid = !Object.keys(errors).length;
  const range = Math.round(((Number(f.batteryPct) || 0) / 100) * (Number(f.rangeKm) || 0));
  const reserveKm = Math.round((f.reservePct / 100) * (Number(f.rangeKm) || 0));
  const label = { rangeKm: 'full range', batteryPct: 'charge', capacityKwh: 'capacity', reservePct: 'reserve', minPowerKw: 'speed', connector: 'connector', name: 'name', year: 'year' };

  const save = async () => {
    if (!valid) return;
    setBusy(true);
    try {
      const v = await api.saveVehicle(f);
      setVehicle(v); setF(v);
      toast(`Saved. Routes now use ${v.rangeKm} km range`);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  const Num = ({ k, label: l, unit }) => (
    <div className="field"><label htmlFor={`v-${k}`}>{l}</label>
      <div className={`inp ${errors[k] ? 'invalid' : ''}`}><input id={`v-${k}`} type="number" value={f[k]} onChange={num(k)} /><span className="u">{unit}</span></div>
      {errors[k] && <span className="err">{errors[k]}</span>}
    </div>
  );

  return (
    <Page crumb={['Overview', 'Vehicle']} tools={<span className="badge">Used for range and filters</span>} style={{ flexDirection: 'row', gap: 28 }}>
      <div style={{ flex: 1, maxWidth: 780, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div><h1>Vehicle</h1><p className="sub">These values drive every range estimate in the app.</p></div>
        <div className="panel">
          <Row title="Car" hint="Shown in the sidebar.">
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div className="field"><label htmlFor="v-name">Name</label><div className={`inp ${errors.name ? 'invalid' : ''}`}><input id="v-name" value={f.name} onChange={(e) => set('name', e.target.value)} /></div>{errors.name && <span className="err">{errors.name}</span>}</div>
              {Num({ k: 'year', label: 'Year' })}
            </div>
          </Row>
          <Row title="Connector" hint="Stations without it are skipped when planning.">
            <div role="radiogroup" aria-label="Connector type" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {CONNECTORS.map(([c, d]) => (
                <button key={c} type="button" role="radio" aria-checked={f.connector === c} className={`inp radio ${f.connector === c ? 'on' : ''}`} onClick={() => set('connector', c)}>
                  <span className="dot" />{c}<span className="u">{d}</span>
                </button>
              ))}
            </div>
          </Row>
          <Row title="Battery & range" hint="From your car’s spec sheet.">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              {Num({ k: 'rangeKm', label: 'Full range', unit: 'km' })}
              {Num({ k: 'capacityKwh', label: 'Capacity', unit: 'kWh' })}
              {Num({ k: 'batteryPct', label: 'Charge now', unit: '%' })}
            </div>
          </Row>
          <Row title="Planning" hint="How careful the planner should be." last>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field"><span className="lbl">Preferred charging speed</span><div><Segmented id="speed" label="Preferred charging speed" value={f.minPowerKw} onChange={(v) => set('minPowerKw', v)} options={[{ value: 0, label: 'Any' }, { value: 50, label: 'Fast 50 kW+' }, { value: 150, label: 'Ultra 150 kW+' }]} /></div></div>
              <div className="field"><span className="lbl">Keep in reserve</span><div><Segmented id="reserve" label="Reserve" value={f.reservePct} onChange={(v) => set('reservePct', v)} options={[10, 15, 20, 25].map((v) => ({ value: v, label: `${v}%` }))} /></div></div>
            </div>
          </Row>
        </div>

        <AnimatePresence>
          {changes.length > 0 && (
            <motion.div className="panel" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px 10px 16px', boxShadow: 'var(--shadow-lift)' }}
              initial={{ opacity: 0, y: 20, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: 10 }} transformTemplate={(_, t) => `perspective(900px) ${t}`}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: valid ? 'var(--warn)' : 'var(--bad)' }} />
              <span>{valid ? <>Unsaved changes · {changes.map((k) => label[k]).join(', ')}</> : 'Fix the highlighted fields to save.'}</span>
              <span style={{ flex: 1 }} />
              <button className="btn sec" onClick={() => setF(vehicle)}>Discard</button>
              <button className="btn pri" disabled={!valid || busy} onClick={save}>{busy && <span className="spin" />}Save changes</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 62 }}>
        <Tilt className="panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="muted" style={{ fontSize: 12 }}>Range right now {changes.length > 0 && <span className="faint">(preview)</span>}</div>
          <div className="mono" style={{ fontSize: 40, lineHeight: 1 }}><Count value={range} /><span className="faint" style={{ fontSize: 18 }}> km</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
            {[['Now', range, f.batteryPct, 'var(--ink)'], ['Full', Number(f.rangeKm) || 0, 100, 'var(--line2)'], ['Reserve', reserveKm, f.reservePct, 'var(--bad)']].map(([k, v, w, c]) => (
              <div key={k}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">{k}</span><span className="mono" style={{ color: k === 'Reserve' ? 'var(--bad)' : undefined }}>{v}</span></div>
                <div style={{ height: 4, background: 'var(--sunk)', borderRadius: 2, marginTop: 4 }}>
                  <motion.div style={{ height: '100%', background: c, borderRadius: 2 }} animate={{ width: `${Math.min(100, w || 0)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
                </div>
              </div>
            ))}
          </div>
        </Tilt>
        <div style={{ display: 'flex', gap: 10, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5, padding: '0 4px' }}>
          <Icon name="info" style={{ marginTop: 2 }} />Real range drops with AC, speed and traffic. Treat these as estimates.
        </div>
      </div>
    </Page>
  );
}

function Row({ title, hint, children, last }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24, padding: 20, borderBottom: last ? 0 : '1px solid var(--line)' }}>
      <div><div className="nm">{title}</div><div className="ar">{hint}</div></div>
      <div>{children}</div>
    </div>
  );
}
