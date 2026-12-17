import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, animate, AnimatePresence } from 'framer-motion';
import Icon from './Icon';

/** Card that tilts a few degrees toward the cursor – adds depth without distraction. */
export function Tilt({ children, max = 3, className = '', style, as = 'div', ...rest }) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const M = motion[as];
  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
  };
  const reset = () => { rx.set(0); ry.set(0); };
  return (
    <M className={className} style={{ ...style, rotateX: rx, rotateY: ry, transformPerspective: 900 }} onMouseMove={onMove} onMouseLeave={reset} {...rest}>
      {children}
    </M>
  );
}

/** Animated number that counts to its value. */
export function Count({ value, decimals = 0 }) {
  const ref = useRef(null);
  const prev = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (value == null || !ref.current) return;
    if (reduce) { ref.current.textContent = value.toFixed(decimals); return; }
    const c = animate(prev.current, value, {
      duration: 0.8, ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = v.toFixed(decimals); },
    });
    prev.current = value;
    return () => c.stop();
  }, [value, decimals, reduce]);
  return <span ref={ref}>{value == null ? '–' : '0'}</span>;
}

/** 10-segment battery gauge. */
export function BatterySeg({ pct = 0, low = false }) {
  return (
    <div className={`seg ${low ? 'low' : ''}`} role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Battery level">
      {Array.from({ length: 10 }, (_, i) => {
        const f = Math.max(0, Math.min(1, (pct - i * 10) / 10));
        return (
          <i key={i}>
            <motion.b initial={{ scaleX: 0 }} animate={{ scaleX: f }} transition={{ delay: i * 0.03, duration: 0.4 }} />
          </i>
        );
      })}
    </div>
  );
}

/** Segmented control with a sliding knob. */
export function Segmented({ options, value, onChange, label, id }) {
  return (
    <div className="segc" role="group" aria-label={label}>
      {options.map((o) => {
        const v = typeof o === 'object' ? o.value : o;
        const l = typeof o === 'object' ? o.label : o;
        const on = v === value;
        return (
          <button key={String(v)} type="button" aria-pressed={on} onClick={() => onChange(v)}>
            {on && <motion.i className="knob" layoutId={`seg-${id || label}`} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span>{l}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Icon name="chev" size={14} />
    </label>
  );
}

export function Modal({ open, title, onClose, children, footer, width = 520 }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="modal" role="dialog" aria-modal="true" aria-label={title} style={{ width }}
            initial={{ opacity: 0, y: 24, rotateX: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}>
            {title && <div className="mh"><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close"><Icon name="x" /></button></div>}
            {children}
            {footer && <div className="mf">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useDebounced(value, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

/** Page wrapper: top bar + animated content that rises in with depth. */
export function Page({ crumb, badge, tools, children, style }) {
  return (
    <>
      <header className="top">
        <div className="crumb">{crumb.map((c, i) => i < crumb.length - 1 ? <span key={i}>{c} <span className="faint">/</span></span> : <b key={i}>{c}</b>)}</div>
        <div className="tools">{badge && <span className="badge dot">{badge}</span>}{tools}</div>
      </header>
      <motion.main className="page"
        initial={{ opacity: 0, y: 18, rotateX: 4, filter: 'blur(3px)' }}
        animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -8, rotateX: -2, filter: 'blur(2px)', transition: { duration: 0.15 } }}
        transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
        style={{ transformOrigin: '50% 0%', ...style }}>
        {children}
      </motion.main>
    </>
  );
}

export const stagger = {
  show: { transition: { staggerChildren: 0.05 } },
};
export const rise = {
  hidden: { opacity: 0, y: 14, rotateX: 8 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] } },
};
