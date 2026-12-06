import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {Caption, Header, clamp, usePop, useExit} from '../ui';

const N = 240;
const wave = (t: number) => ({x: 190 + 700 * t, y: 800 + 48 * Math.sin(t * Math.PI * 2 * 3.5)});
const loops = (t: number) => {
  const u = t * Math.PI * 2 * 6;
  return {x: 190 + 700 * t - 34 * Math.sin(u), y: 1060 - 50 * Math.cos(u)};
};
const partial = (fn: (t: number) => {x: number; y: number}, p: number) => {
  const k = Math.floor(p * N);
  if (k < 1) return '';
  const pts: string[] = [];
  for (let i = 0; i <= k; i++) {
    const q = fn(i / N);
    pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};

const Pencil: React.FC = () => (
  <g>
    <polygon points="0,0 50,-22 50,22" fill="#F6D7A7" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <polygon points="0,0 16,-7 16,7" fill={C.ink} />
    <rect x={50} y={-22} width={180} height={44} fill={C.blue} stroke={C.ink} strokeWidth={6} />
    <rect x={230} y={-22} width={16} height={44} fill="#C9C9C9" stroke={C.ink} strokeWidth={6} />
    <rect x={246} y={-22} width={36} height={44} rx={10} fill={C.pink} stroke={C.ink} strokeWidth={6} />
  </g>
);

export const Jazu: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const e = useExit(dur);
  const pop = usePop(3, 12);
  const p1 = interpolate(f, [8, 44], [0, 1], clamp);
  const p2 = interpolate(f, [46, 80], [0, 1], clamp);
  const tip = p1 < 1 ? wave(p1) : loops(p2);
  const wiggle = Math.sin(f / 2) * 4;
  return (
    <>
      <Header text="ЖАЗУ" color={C.blue} dur={dur} />
      <svg
        width={1080}
        height={1920}
        style={{position: 'absolute', left: 0, top: 0, transform: `scale(${Math.max(0, pop) * e})`, transformOrigin: '540px 930px'}}
      >
        <rect x={100} y={652} width={880} height={580} rx={36} fill={C.ink} />
        <rect x={100} y={640} width={880} height={580} rx={36} fill={C.white} stroke={C.ink} strokeWidth={8} />
        {[752, 848, 1010, 1110].map((y) => (
          <line key={y} x1={110} x2={970} y1={y} y2={y} stroke={C.blue} strokeOpacity={0.35} strokeWidth={4} />
        ))}
        <line x1={160} x2={160} y1={648} y2={1212} stroke={C.red} strokeOpacity={0.5} strokeWidth={4} />
        <path d={partial(wave, p1)} stroke={C.blue} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={partial(loops, p2)} stroke={C.orange} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${tip.x} ${tip.y}) rotate(${-50 + wiggle})`}>
          <Pencil />
        </g>
      </svg>
      <Caption text="Қолды жазуға дайындаймыз" dur={dur} delay={20} size={62} />
    </>
  );
};
