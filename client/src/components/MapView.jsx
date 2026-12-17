import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useReducedMotion } from 'framer-motion';
import { useApp } from '../store';
import Icon from './Icon';

const STYLE = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};
const KARACHI = { lat: 24.87, lng: 67.06 };
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

function circle(center, km, n = 72) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * Math.PI;
    pts.push([center.lng + (km / (111.32 * Math.cos((center.lat * Math.PI) / 180))) * Math.cos(a), center.lat + (km / 110.57) * Math.sin(a)]);
  }
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
}

/**
 * Real map (OpenStreetMap data via OpenFreeMap) with 3D buildings,
 * status-coloured station markers, an optional route and smooth camera moves.
 */
export default function MapView({ stations = [], selectedId, onSelect, home, radiusKm, route, zoom = 11.3, legend = true, note, children, style }) {
  const el = useRef(null);
  const map = useRef(null);
  const markers = useRef(new Map());
  const routeMarkers = useRef([]);
  const data = useRef({});
  const { theme } = useApp();
  const reduce = useReducedMotion();
  const [styleTick, setStyleTick] = useState(0);
  const [is3d, setIs3d] = useState(false);
  data.current = { route, home, radiusKm };

  /* ---- create once ---- */
  useEffect(() => {
    const m = new maplibregl.Map({
      container: el.current,
      style: STYLE[document.documentElement.dataset.theme] || STYLE.light,
      center: [(home || KARACHI).lng, (home || KARACHI).lat],
      zoom,
      maxPitch: 70,
      attributionControl: { compact: true },
    });
    m.on('style.load', () => setStyleTick((t) => t + 1));
    m.on('pitchend', () => setIs3d(m.getPitch() > 10));
    map.current = m;
    return () => { m.remove(); map.current = null; markers.current.clear(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- theme switch ---- */
  const firstTheme = useRef(true);
  useEffect(() => {
    if (firstTheme.current) { firstTheme.current = false; return; }
    map.current?.setStyle(STYLE[theme], { diff: false });
  }, [theme]);

  /* ---- layers that live inside the style (re-added after every style load) ---- */
  useEffect(() => {
    const m = map.current;
    if (!m || !styleTick) return;
    const st = m.getStyle?.();
    if (!st?.layers) return; // style is still (re)loading; style.load will run this again
    const dark = document.documentElement.dataset.theme === 'dark';
    const firstLabel = st.layers.find((l) => l.type === 'symbol')?.id;

    if (m.getSource('openmaptiles') && !m.getLayer('vw-buildings')) {
      m.addLayer({
        id: 'vw-buildings', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 13,
        paint: {
          'fill-extrusion-color': dark ? '#24282b' : '#e4e3dd',
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.9,
        },
      }, firstLabel);
    }

    const { home: h, radiusKm: rk, route: r } = data.current;
    const ink = cssVar('--ink');
    for (const id of ['vw-radius-fill', 'vw-radius-line', 'vw-route-glow', 'vw-route-line', 'vw-route-dash']) if (m.getLayer(id)) m.removeLayer(id);
    for (const id of ['vw-radius', 'vw-route']) if (m.getSource(id)) m.removeSource(id);

    if (h && rk) {
      m.addSource('vw-radius', { type: 'geojson', data: circle(h, rk) });
      m.addLayer({ id: 'vw-radius-fill', type: 'fill', source: 'vw-radius', paint: { 'fill-color': ink, 'fill-opacity': 0.035 } }, firstLabel);
      m.addLayer({ id: 'vw-radius-line', type: 'line', source: 'vw-radius', paint: { 'line-color': ink, 'line-opacity': 0.35, 'line-width': 1, 'line-dasharray': [3, 3] } }, firstLabel);
    }
    if (r?.coords?.length) {
      m.addSource('vw-route', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'LineString', coordinates: r.coords } } });
      m.addLayer({ id: 'vw-route-glow', type: 'line', source: 'vw-route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ink, 'line-opacity': 0.14, 'line-width': 14 } });
      m.addLayer({ id: 'vw-route-line', type: 'line', source: 'vw-route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ink, 'line-width': 4.5 } });
      m.addLayer({ id: 'vw-route-dash', type: 'line', source: 'vw-route', layout: { 'line-cap': 'round' }, paint: { 'line-color': cssVar('--accent'), 'line-width': 2, 'line-dasharray': [0.5, 3] } });
    }
  }, [styleTick, route, home, radiusKm]);

  /* ---- station markers (DOM, survive style changes) ---- */
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const seen = new Set();
    for (const s of stations) {
      seen.add(s._id);
      let entry = markers.current.get(s._id);
      if (!entry) {
        const wrap = document.createElement('div');
        const node = document.createElement('button');
        wrap.appendChild(node);
        node.onclick = (e) => { e.stopPropagation(); entry.onSelect?.(s._id); };
        const mk = new maplibregl.Marker({ element: wrap }).setLngLat([s.lng, s.lat]).addTo(m);
        entry = { node, mk };
        markers.current.set(s._id, entry);
      }
      entry.onSelect = onSelect;
      entry.mk.setLngLat([s.lng, s.lat]);
      entry.node.className = `mk ${s.status} ${s._id === selectedId ? 'sel' : ''} ${s.dim ? 'dim' : ''}`;
      entry.node.setAttribute('aria-label', `${s.name}, ${s.status}`);
      entry.node.title = s.name;
      if (s._id === selectedId) entry.mk.getElement().style.zIndex = 2; else entry.mk.getElement().style.zIndex = '';
    }
    for (const [id, e] of markers.current) if (!seen.has(id)) { e.mk.remove(); markers.current.delete(id); }
  }, [stations, selectedId, onSelect]);

  /* ---- home marker (and centre on it once known) ---- */
  const centred = useRef(false);
  useEffect(() => {
    if (!map.current || !home || route) return;
    if (!centred.current && !selectedId) { map.current.jumpTo({ center: [home.lng, home.lat] }); centred.current = true; }
    const node = document.createElement('div');
    node.className = 'mk home';
    node.title = 'You (sample location)';
    const mk = new maplibregl.Marker({ element: node }).setLngLat([home.lng, home.lat]).addTo(map.current);
    return () => mk.remove();
  }, [home, route]);

  /* ---- fly to a selected station in 3D ---- */
  useEffect(() => {
    const s = stations.find((x) => x._id === selectedId);
    if (!s || !map.current) return;
    map.current.flyTo({ center: [s.lng, s.lat], zoom: 14.8, pitch: 58, bearing: -18, offset: [0, -90], duration: reduce ? 0 : 1600, essential: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  /* ---- route markers + 3D fly-over ---- */
  useEffect(() => {
    const m = map.current;
    routeMarkers.current.forEach((x) => x.remove());
    routeMarkers.current = [];
    if (!m || !route?.coords?.length) return;
    const add = (lngLat, cls, html, title) => {
      const n = document.createElement('div');
      n.className = `mk ${cls}`;
      if (html) n.textContent = html;
      n.title = title;
      routeMarkers.current.push(new maplibregl.Marker({ element: n }).setLngLat(lngLat).addTo(m));
    };
    add(route.coords[0], 'start', '', 'Start');
    add(route.coords.at(-1), 'end', '', 'Destination');
    route.stops?.forEach((s, i) => add([s.lng, s.lat], 'stop', String(i + 1), s.name));

    const b = route.coords.reduce((bb, c) => bb.extend(c), new maplibregl.LngLatBounds(route.coords[0], route.coords[0]));
    const cam = m.cameraForBounds(b, { padding: 70 });
    if (!cam) return;
    if (reduce) { m.jumpTo(cam); return; }
    m.flyTo({ ...cam, zoom: cam.zoom - 0.55, pitch: 48, bearing: -12, duration: 2000, essential: true });
  }, [route, reduce]);

  const toggle3d = () => map.current?.easeTo({ pitch: is3d ? 0 : 55, bearing: is3d ? 0 : -18, duration: reduce ? 0 : 900 });
  const recenter = () => map.current?.flyTo({ center: [(home || KARACHI).lng, (home || KARACHI).lat], zoom, pitch: 0, bearing: 0, duration: reduce ? 0 : 1200 });

  return (
    <div className="map" style={style}>
      <div ref={el} className="gl" />
      {note && <div className="panel mapnote">{note}</div>}
      <div className="mctl">
        <button aria-label="Zoom in" onClick={() => map.current?.zoomIn()}><Icon name="plus" /></button>
        <button aria-label="Zoom out" onClick={() => map.current?.zoomOut()}><Icon name="minus" /></button>
        <button aria-label="Toggle 3D view" aria-pressed={is3d} title="3D view" onClick={toggle3d}><Icon name="cube" /></button>
        <button aria-label="Back to my area" title="Back to my area" onClick={recenter}><Icon name="locate" /></button>
      </div>
      {legend && !children && (
        <div className="legend">{legend === true ? <><span className="st Available">Free</span><span className="st Busy">Busy</span><span className="st Offline">Offline</span></> : legend}</div>
      )}
      {children}
    </div>
  );
}
