import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useApp } from './store';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/CommandPalette';
import Overview from './pages/Overview';
import Stations from './pages/Stations';
import Planner from './pages/Planner';
import Vehicle from './pages/Vehicle';

const GO = { o: '/', s: '/stations', r: '/planner', v: '/vehicle' };

/** Keyboard shortcuts: Ctrl/⌘+K opens search, "g" then a letter jumps to a page. */
function useShortcuts() {
  const { setPaletteOpen } = useApp();
  const nav = useNavigate();
  const pendingG = useRef(0);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((o) => !o); return; }
      const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'g') { pendingG.current = Date.now(); return; }
      if (GO[k] && Date.now() - pendingG.current < 900) { nav(GO[k]); pendingG.current = 0; }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, setPaletteOpen]);
}

export default function App() {
  const location = useLocation();
  useShortcuts();
  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Sidebar />
        <div className="main">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Overview />} />
              <Route path="/stations" element={<Stations />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/vehicle" element={<Vehicle />} />
              <Route path="*" element={<Overview />} />
            </Routes>
          </AnimatePresence>
        </div>
      </div>
      <CommandPalette />
    </MotionConfig>
  );
}
