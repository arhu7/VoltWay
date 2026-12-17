import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api';
import { useApp } from '../store';
import { Page, Segmented, Select, Modal, useDebounced } from '../components/ui';
import MapView from '../components/MapView';
import Icon from '../components/Icon';

const CONNECTORS = ['CCS2', 'Type 2', 'CHAdeMO', 'GB/T'];
const STATUSES = ['Available', 'Busy', 'Offline'];
const EMPTY = { name: '', area: '', city: 'Karachi', lat: 24.87, lng: 67.06, connectors: ['CCS2'], powerKw: 60, pricePerKwh: 80, bays: 2, baysFree: 2, status: 'Available' };

export default function Stations() {
  const { vehicle, toast, refreshPlaces, setPaletteOpen } = useApp();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const [status, setStatus] = useState('');
  const [connector, setConnector] = useState('');
  const [minKw, setMinKw] = useState('');
  const [sort, setSort] = useState('distance');
  const [q, setQ] = useState('');
  const dq = useDebounced(q);
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null); // station being created/edited
  const [confirmDel, setConfirmDel] = useState(null);
  const selectedId = params.get('id');

  const load = useCallback(() => {
    api.stations({ status, connector, minKw, sort, q: dq }).then(setData).catch((e) => { toast(e.message, 'error'); setData({ items: [], total: 0 }); });
  }, [status, connector, minKw, sort, dq, toast]);
  useEffect(load, [load]);

  const items = data?.items;
  const selected = items?.find((s) => s._id === selectedId);
  const select = useCallback((id) => setParams(id ? { id } : {}, { replace: true }), [setParams]);
  const filtersOn = status || connector || minKw || q;
  const clear = () => { setStatus(''); setConnector(''); setMinKw(''); setQ(''); };

  const setStationStatus = async (s, st) => {
    try {
      const baysFree = st === 'Available' ? Math.max(1, s.baysFree) : 0;
      await api.updateStation(s._id, { status: st, baysFree });
      toast(`${s.name} marked ${st.toLowerCase()}`);
      load();
    } catch (e) { toast(e.message, 'error'); }
  };
  const remove = async () => {
    try {
      await api.deleteStation(confirmDel._id);
      toast(`${confirmDel.name} deleted`);
      setConfirmDel(null); select(null); load(); refreshPlaces();
    } catch (e) { toast(e.message, 'error'); }
  };

  const th = (key, label, n) => (
    <th className={n ? 'n' : ''}>
      {key ? <button onClick={() => setSort(key)} aria-sort={sort === key ? 'descending' : undefined}>{label}{sort === key && <Icon name="chev" size={12} />}</button> : label}
    </th>
  );

  return (
    <Page crumb={['Overview', 'Stations']} badge="Sample data · availability is simulated"
      tools={<button className="searchbtn" onClick={() => setPaletteOpen(true)}><Icon name="search" />Search stations, places<span className="kbd">Ctrl K</span></button>}
      style={{ gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><h1>Stations</h1><p className="sub">{data ? `${data.total} in the network · ${items.length} match your filters` : 'Loading…'}</p></div>
        <button className="btn sec" onClick={() => setForm({ ...EMPTY })}><Icon name="plus" />Add station</button>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <Segmented id="status" label="Status" value={status} onChange={setStatus} options={[{ value: '', label: 'All' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
        <Select label="Connector" value={connector} onChange={setConnector} options={[{ value: '', label: 'Any' }, ...CONNECTORS.map((c) => ({ value: c, label: c + (vehicle?.connector === c ? ' (your car)' : '') }))]} />
        <Select label="Speed" value={minKw} onChange={setMinKw} options={[{ value: '', label: 'Any' }, { value: '22', label: '22 kW+' }, { value: '50', label: '50 kW+' }, { value: '120', label: '120 kW+' }]} />
        <div className="inp" style={{ height: 32, width: 220 }}><Icon name="search" size={14} className="faint" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or area" aria-label="Filter by name or area" /></div>
        <span style={{ flex: 1 }} />
        {filtersOn && <button className="btn ghost sm" onClick={clear}>Clear filters</button>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(600px, 660px) 1fr', gap: 16, flex: 1, minHeight: 0 }}>
        <div className="panel" style={{ overflow: 'auto' }}>
          <table>
            <thead><tr>{th('name', 'Station')}{th(null, 'Status')}{th(null, 'Plug')}{th('power', 'kW', 1)}{th('price', 'Rs/kWh', 1)}{th('distance', 'Dist.', 1)}</tr></thead>
            <tbody>
              {!items && [0, 1, 2, 3, 4, 5].map((i) => <tr key={i}>{[150, 70, 50, 30, 30, 50].map((w, j) => <td key={j}><div className="skel" style={{ width: w, marginLeft: j > 2 ? 'auto' : 0 }} /></td>)}</tr>)}
              {items?.map((s, i) => (
                <motion.tr key={s._id} className={s._id === selectedId ? 'selrow' : ''} onClick={() => select(s._id)} tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && select(s._id)} aria-selected={s._id === selectedId}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.02 }}>
                  <td><div className="nm">{s.name}</div><div className="ar">{s.area}{s.city !== 'Karachi' ? `, ${s.city}` : ''}</div></td>
                  <td><span className={`st ${s.status}`}>{s.status}</span></td>
                  <td>{s.connectors.join(', ')}</td>
                  <td className="n">{s.powerKw}</td>
                  <td className="n">{s.pricePerKwh ?? '–'}</td>
                  <td className="n">{s.distanceKm.toFixed(1)} km</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {items?.length === 0 && (
            <div className="empty">
              <Icon name="pin" size={22} />
              <div><b style={{ color: 'var(--ink)' }}>No stations match these filters.</b><br />Try a different connector or speed.</div>
              <button className="btn sec sm" onClick={clear}>Clear filters</button>
            </div>
          )}
        </div>

        <MapView stations={items || []} selectedId={selectedId} onSelect={select} zoom={11.2} legend={!selected}>
          <AnimatePresence>
            {selected && (
              <motion.div key={selected._id} className="panel" style={{ position: 'absolute', left: 12, right: 12, bottom: 12, zIndex: 3, boxShadow: 'var(--shadow-float)' }}
                initial={{ opacity: 0, y: 60, rotateX: -18 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: 30, rotateX: -10 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }} transformTemplate={(_, t) => `perspective(1000px) ${t}`}>
                <div style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--line)' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ fontWeight: 600, fontSize: 16 }}>{selected.name}</span><span className={`st ${selected.status}`}>{selected.status}</span></div>
                    <div className="muted" style={{ marginTop: 3 }}>{selected.area}, {selected.city} · {selected.hours}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="iconbtn" aria-label="Edit station" title="Edit" onClick={() => setForm({ ...selected })}><Icon name="edit" /></button>
                    <button className="iconbtn" aria-label="Delete station" title="Delete" onClick={() => setConfirmDel(selected)}><Icon name="trash" /></button>
                    <button className="iconbtn" aria-label="Close details" onClick={() => select(null)}><Icon name="x" /></button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)' }}>
                  {[['Connectors', selected.connectors.join(', ')], ['Max power', `${selected.powerKw} kW`], ['Price', selected.pricePerKwh != null ? `Rs ${selected.pricePerKwh} /kWh` : 'Not listed'], ['Bays free', `${selected.baysFree} / ${selected.bays}`]].map(([k, v], i) => (
                    <div key={k} style={{ padding: '12px 18px', borderRight: i < 3 ? '1px solid var(--line)' : 0 }}>
                      <div className="faint" style={{ fontSize: 12 }}>{k}</div><div className={i ? 'mono' : ''} style={{ marginTop: 4, fontWeight: i ? 400 : 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '12px 18px', borderTop: '1px solid var(--line)', display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Segmented id="setstatus" label="Set status" value={selected.status} onChange={(st) => setStationStatus(selected, st)} options={STATUSES} />
                  {vehicle && !selected.connectors.includes(vehicle.connector) && <span className="st Busy" style={{ fontSize: 12 }}>No {vehicle.connector} plug</span>}
                  <span style={{ flex: 1 }} />
                  <button className="btn sec" onClick={() => { navigator.clipboard?.writeText(`${selected.name}, ${selected.area}, ${selected.city}`); toast('Address copied'); }}><Icon name="copy" />Copy</button>
                  <button className="btn pri" onClick={() => nav(`/planner?${new URLSearchParams({ to: `${selected.name} (${selected.area})` })}`)}>Plan route here<Icon name="arrow" /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </MapView>
      </div>

      <StationForm value={form} onClose={() => setForm(null)} onSaved={(s) => { setForm(null); load(); refreshPlaces(); select(s._id); }} />

      <Modal open={!!confirmDel} title="Delete station?" onClose={() => setConfirmDel(null)}
        footer={<><button className="btn sec" onClick={() => setConfirmDel(null)}>Cancel</button><button className="btn danger" onClick={remove}>Delete station</button></>}>
        <div className="mb"><p><b>{confirmDel?.name}</b> will be removed from the network and from route planning. This cannot be undone.</p></div>
      </Modal>
    </Page>
  );
}

function StationForm({ value, onClose, onSaved }) {
  const { toast } = useApp();
  const [f, setF] = useState(value);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  useEffect(() => { setF(value); setTouched(false); }, [value]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value }));
  const errors = useMemo(() => {
    if (!f) return {};
    const e = {};
    if (!f.name?.trim()) e.name = 'Give the station a name.';
    if (!f.area?.trim()) e.area = 'Add an area or street.';
    if (!(f.lat >= 23.5 && f.lat <= 26.5)) e.lat = 'Latitude should be within Sindh (23.5 – 26.5).';
    if (!(f.lng >= 66 && f.lng <= 69.5)) e.lng = 'Longitude should be within Sindh (66 – 69.5).';
    if (!f.connectors?.length) e.connectors = 'Pick at least one connector.';
    if (!(f.powerKw >= 3 && f.powerKw <= 400)) e.powerKw = 'Power must be 3 – 400 kW.';
    if (!(f.bays >= 1 && f.bays <= 20)) e.bays = '1 – 20 bays.';
    if (f.baysFree > f.bays) e.baysFree = 'Cannot exceed total bays.';
    return e;
  }, [f]);
  const valid = Object.keys(errors).length === 0;
  const err = (k) => touched && errors[k] ? <span className="err">{errors[k]}</span> : null;

  const save = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    setBusy(true);
    try {
      const body = { ...f, pricePerKwh: f.pricePerKwh === '' ? undefined : f.pricePerKwh };
      const s = f._id ? await api.updateStation(f._id, body) : await api.createStation(body);
      toast(f._id ? 'Station updated' : 'Station added');
      onSaved(s);
    } catch (er) { toast(er.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <Modal open={!!value} title={value?._id ? 'Edit station' : 'Add station'} onClose={onClose} width={560}>
      {f && (
        <form onSubmit={save} noValidate>
          <div className="mb">
            <div className="field"><label htmlFor="sf-name">Name</label><div className={`inp ${err('name') ? 'invalid' : ''}`}><input id="sf-name" value={f.name} onChange={set('name')} autoFocus /></div>{err('name')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div className="field"><label htmlFor="sf-area">Area / street</label><div className={`inp ${err('area') ? 'invalid' : ''}`}><input id="sf-area" value={f.area} onChange={set('area')} /></div>{err('area')}</div>
              <div className="field"><label htmlFor="sf-city">City</label><div className="inp"><input id="sf-city" value={f.city} onChange={set('city')} /></div></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field"><label htmlFor="sf-lat">Latitude</label><div className="inp"><input id="sf-lat" type="number" step="0.0001" value={f.lat} onChange={set('lat')} /></div>{err('lat')}</div>
              <div className="field"><label htmlFor="sf-lng">Longitude</label><div className="inp"><input id="sf-lng" type="number" step="0.0001" value={f.lng} onChange={set('lng')} /></div>{err('lng')}</div>
            </div>
            <div className="field"><span className="lbl">Connectors</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {CONNECTORS.map((c) => {
                  const on = f.connectors.includes(c);
                  return <button type="button" key={c} className={`inp radio ${on ? 'on' : ''}`} aria-pressed={on} style={{ height: 34 }}
                    onClick={() => setF((x) => ({ ...x, connectors: on ? x.connectors.filter((y) => y !== c) : [...x.connectors, c] }))}>
                    {on ? <Icon name="check" size={14} /> : <span className="dot" style={{ borderRadius: 3 }} />}{c}</button>;
                })}
              </div>{err('connectors')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
              <div className="field"><label htmlFor="sf-kw">Power</label><div className="inp"><input id="sf-kw" type="number" value={f.powerKw} onChange={set('powerKw')} /><span className="u">kW</span></div>{err('powerKw')}</div>
              <div className="field"><label htmlFor="sf-pr">Price</label><div className="inp"><input id="sf-pr" type="number" value={f.pricePerKwh ?? ''} onChange={set('pricePerKwh')} placeholder="–" /><span className="u">Rs</span></div></div>
              <div className="field"><label htmlFor="sf-b">Bays</label><div className="inp"><input id="sf-b" type="number" value={f.bays} onChange={set('bays')} /></div>{err('bays')}</div>
              <div className="field"><label htmlFor="sf-bf">Free</label><div className="inp"><input id="sf-bf" type="number" value={f.baysFree} onChange={set('baysFree')} /></div>{err('baysFree')}</div>
            </div>
            <div className="field"><span className="lbl">Status</span><Segmented id="formstatus" label="Status" value={f.status} onChange={(v) => setF((x) => ({ ...x, status: v }))} options={STATUSES} /></div>
          </div>
          <div className="mf">
            {touched && !valid && <span className="err" style={{ marginRight: 'auto', alignSelf: 'center', color: 'var(--bad)', fontSize: 13 }}>Fix the highlighted fields.</span>}
            <button type="button" className="btn sec" onClick={onClose}>Cancel</button>
            <button className="btn pri" disabled={busy}>{busy && <span className="spin" />}{f._id ? 'Save changes' : 'Add station'}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
