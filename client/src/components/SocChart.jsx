import { motion } from 'framer-motion';

/** Battery level (%) against distance (km), with and without charging stops. */
export default function SocChart({ plan }) {
  const W = 860, H = 170, L = 40, R = 840, T = 16, B = 140;
  const total = Math.max(plan.distanceKm, plan.curve.at(-1)[0], 1);
  const x = (km) => L + (km / total) * (R - L);
  const y = (p) => B - (Math.max(0, Math.min(100, p)) / 100) * (B - T);
  const d = plan.curve.map(([k, p], i) => `${i ? 'L' : 'M'}${x(k).toFixed(1)} ${y(p).toFixed(1)}`).join(' ');
  const noStopEnd = Math.min(total, plan.rangeLimitKm);
  const showNoStop = plan.needsStops;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', flex: 1, fontFamily: 'var(--mono)' }} role="img"
      aria-label={`Battery starts at ${plan.startPct}% and ${plan.ok ? `arrives at ${plan.arrivePct}%` : 'runs low before the destination'}.`}>
      <rect x={L} y={y(plan.reservePct)} width={R - L} height={B - y(plan.reservePct)} fill="var(--bad)" opacity=".07" />
      {[100, 75, 50, 25].map((p) => <line key={p} x1={L} x2={R} y1={y(p)} y2={y(p)} stroke="var(--line)" />)}
      <line x1={L} x2={R} y1={B} y2={B} stroke="var(--line2)" />
      <g fontSize="10" fill="var(--faint)">
        {[100, 50].map((p) => <text key={p} x={L - 8} y={y(p) + 3} textAnchor="end">{p}</text>)}
        <text x={L - 8} y={y(plan.reservePct) + 3} textAnchor="end" fill="var(--bad)">{plan.reservePct}</text>
        <text x={L} y={H - 12}>0 km</text>
        <text x={R} y={H - 12} textAnchor="end">{total} km</text>
        {plan.stops.map((s, i) => <text key={i} x={x(s.km)} y={H - 12} textAnchor="middle">{s.km}</text>)}
      </g>
      {plan.stops.map((s, i) => <rect key={i} x={x(s.km) - 10} y={y(s.departPct) - 4} width="20" height={y(s.arrivePct) - y(s.departPct) + 8} rx="3" fill="var(--accent)" opacity=".12" />)}
      {showNoStop && (
        <motion.path d={`M${x(0)} ${y(plan.startPct)} L${x(noStopEnd)} ${y(plan.startPct - (noStopEnd / (plan.rangeLimitKm || 1)) * (plan.startPct - plan.reservePct))}`}
          stroke="var(--bad)" strokeWidth="1.5" strokeDasharray="5 4" fill="none"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />
      )}
      <motion.path d={d} stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }} />
      {plan.stops.map((s, i) => <text key={i} x={x(s.km) + 10} y={y(s.departPct) - 4} fontSize="11" fill="var(--accent)">{s.departPct}%</text>)}
      {plan.ok && <>
        <circle cx={x(total)} cy={y(plan.arrivePct)} r="4" fill="var(--ink)" />
        <text x={x(total) - 8} y={y(plan.arrivePct) - 8} fontSize="11" fill="var(--ink)" textAnchor="end">{plan.arrivePct}%</text>
      </>}
    </svg>
  );
}
