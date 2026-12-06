import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from './theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const usePop = (delay = 0, damping = 11) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness: 170, mass: 0.7}});
};

// 1 → 0 in the last frames of a scene (with a little "anticipation" bump)
export const useExit = (dur: number, len = 9) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [dur - len, dur], [1, 0], {...clamp, easing: Easing.in(Easing.back(1.6))});
};

export const At: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}>{children}</div>
);

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const dots = new Array(14).fill(0).map((_, i) => {
    const x = random('x' + i) * 1080;
    const sp = 0.6 + random('s' + i) * 1.2;
    const y = (((random('y' + i) * 2100 - f * sp) % 2100) + 2100) % 2100 - 90;
    const col = [C.white, C.orange, C.green, C.blue][i % 4];
    const size = 14 + random('r' + i) * 22;
    return (
      <div
        key={i}
        style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: col, opacity: 0.35}}
      />
    );
  });
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(43,38,38,.07) 3px, transparent 3px), linear-gradient(90deg, rgba(43,38,38,.07) 3px, transparent 3px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${f * 0.6}px`,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,.4), rgba(255,255,255,0) 62%)'}} />
      {dots}
      <AbsoluteFill style={{boxShadow: 'inset 0 0 240px rgba(255,140,0,.35)'}} />
    </AbsoluteFill>
  );
};

export const Header: React.FC<{text: string; color: string; dur: number}> = ({text, color, dur}) => {
  const p = usePop(0, 10);
  const e = useExit(dur);
  return (
    <div style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${p * e}) rotate(${(1 - p) * -12}deg)`,
          background: color,
          color: C.white,
          fontFamily,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.1,
          padding: '14px 56px 24px',
          borderRadius: 80,
          border: `8px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}`,
          letterSpacing: 3,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Caption: React.FC<{text: string; dur: number; delay?: number; size?: number}> = ({text, dur, delay = 18, size = 76}) => {
  const p = usePop(delay, 12);
  const e = useExit(dur);
  return (
    <div style={{position: 'absolute', top: 1300, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `translateY(${(1 - p) * 90}px) scale(${e})`,
          opacity: Math.min(1, Math.max(0, p)),
          background: C.white,
          border: `7px solid ${C.ink}`,
          borderRadius: 40,
          padding: '18px 48px 26px',
          fontFamily,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.1,
          color: C.ink,
          boxShadow: `0 12px 0 ${C.ink}`,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Tile: React.FC<{ch: string; color: string; size?: number}> = ({ch, color, size = 200}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.2,
      background: C.white,
      border: `8px solid ${C.ink}`,
      boxShadow: `0 12px 0 ${C.ink}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily,
      fontWeight: 900,
      fontSize: size * 0.66,
      lineHeight: 1,
      paddingBottom: size * 0.05,
      boxSizing: 'border-box',
      color,
    }}
  >
    {ch}
  </div>
);

const starPath = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 100 : 50;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
})();

export const StarShape: React.FC<{size?: number; blink?: boolean}> = ({size = 200, blink = false}) => (
  <svg width={size} height={size} viewBox="-112 -112 224 224">
    <path d={starPath} fill={C.orange} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -40 -30 L -22 -52" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={9} strokeLinecap="round" />
    {blink ? (
      <>
        <path d="M -32 -2 Q -22 4 -12 -2" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M 12 -2 Q 22 4 32 -2" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <ellipse cx={-22} cy={-4} rx={8} ry={12} fill={C.ink} />
        <ellipse cx={22} cy={-4} rx={8} ry={12} fill={C.ink} />
        <circle cx={-19} cy={-9} r={3} fill="#fff" />
        <circle cx={25} cy={-9} r={3} fill="#fff" />
      </>
    )}
    <circle cx={-40} cy={16} r={9} fill={C.pink} opacity={0.7} />
    <circle cx={40} cy={16} r={9} fill={C.pink} opacity={0.7} />
    <path d="M -16 20 Q 0 36 16 20" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
  </svg>
);

type K = {f: number; x: number; y: number; s: number};
const L = 160;
const R = 920;
const TOP = 545;
const KEYS: K[] = [
  {f: 0, x: 540, y: 1080, s: 0},
  {f: 14, x: 540, y: 1080, s: 1.6},
  {f: 68, x: 540, y: 1080, s: 1.6},
  {f: 84, x: R, y: TOP, s: 0.7},
  {f: 160, x: R, y: TOP, s: 0.7},
  {f: 176, x: L, y: TOP, s: 0.7},
  {f: 250, x: L, y: TOP, s: 0.7},
  {f: 266, x: R, y: TOP, s: 0.7},
  {f: 340, x: R, y: TOP, s: 0.7},
  {f: 356, x: L, y: TOP, s: 0.7},
  {f: 415, x: L, y: TOP, s: 0.7},
  {f: 431, x: R, y: TOP, s: 0.7},
  {f: 505, x: R, y: TOP, s: 0.7},
  {f: 521, x: L, y: TOP, s: 0.7},
  {f: 598, x: L, y: TOP, s: 0.7},
  {f: 618, x: 540, y: 950, s: 2.2},
  {f: 688, x: 540, y: 950, s: 2.2},
  {f: 706, x: 790, y: 455, s: 0.75},
];

export const HeroStar: React.FC = () => {
  const f = useCurrentFrame();
  const i = KEYS.findIndex((k, j) => j < KEYS.length - 1 && f >= k.f && f < KEYS[j + 1].f);
  let x: number;
  let y: number;
  let s: number;
  let spin = 0;
  if (i === -1) {
    const k = KEYS[KEYS.length - 1];
    x = k.x;
    y = k.y;
    s = k.s;
  } else {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    const raw = (f - a.f) / (b.f - a.f);
    const t = i === 0 ? Easing.out(Easing.back(2.2))(raw) : Easing.inOut(Easing.cubic)(raw);
    x = a.x + (b.x - a.x) * t;
    y = a.y + (b.y - a.y) * t;
    s = a.s + (b.s - a.s) * t;
    if (a.x !== b.x || a.y !== b.y) {
      y -= Math.sin(Math.PI * t) * 220;
      spin = 360 * t * (b.x >= a.x ? 1 : -1);
    }
  }
  const blink = f % 70 >= 60 && f % 70 < 64;
  const rot = Math.sin(f / 9) * 8 + spin;
  const bob = Math.sin(f / 7) * 6;
  const size = 200;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2 + bob,
        width: size,
        height: size,
        transform: `scale(${s}) rotate(${rot}deg)`,
        filter: 'drop-shadow(0 10px 0 rgba(43,38,38,.25))',
      }}
    >
      <StarShape size={size} blink={blink} />
    </div>
  );
};
