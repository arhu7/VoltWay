import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './api';
import Icon from './components/Icon';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

/* ---------- theme: light | dark | system ---------- */
function useThemeState() {
  const [mode, setMode] = useState(() => localStorage.getItem('vw-theme') || 'system');
  const [resolved, setResolved] = useState(document.documentElement.dataset.theme || 'light');
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const t = mode === 'system' ? (mq.matches ? 'dark' : 'light') : mode;
      document.documentElement.dataset.theme = t;
      setResolved(t);
    };
    apply();
    localStorage.setItem('vw-theme', mode);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [mode]);
  return { mode, setMode, theme: resolved };
}

export function AppProvider({ children }) {
  const themeState = useThemeState();
  const [vehicle, setVehicle] = useState(null);
  const [trips, setTrips] = useState([]);
  const [places, setPlaces] = useState({ home: null, items: [] });
  const [toasts, setToasts] = useState([]);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const toast = useCallback((msg, type = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const refreshTrips = useCallback(() => api.trips().then(setTrips).catch(() => {}), []);
  const refreshPlaces = useCallback(() => api.places().then(setPlaces).catch(() => {}), []);

  useEffect(() => {
    api.vehicle().then(setVehicle).catch(() => toast('Cannot reach the server. Is it running?', 'error'));
    refreshTrips();
    refreshPlaces();
  }, [refreshTrips, refreshPlaces, toast]);

  const value = { ...themeState, vehicle, setVehicle, trips, refreshTrips, places, refreshPlaces, toast, paletteOpen, setPaletteOpen };
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} className={`toast ${t.type}`}
              initial={{ opacity: 0, y: 16, rotateX: -30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, x: 40 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
              <span className="ic"><Icon name={t.type === 'error' ? 'x' : 'check'} size={11} style={{ strokeWidth: 3 }} /></span>
              {t.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

/* ---------- helpers ---------- */
export const rangeNow = (v) => (v ? Math.round((v.batteryPct / 100) * v.rangeKm) : 0);
export const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m} min`);
