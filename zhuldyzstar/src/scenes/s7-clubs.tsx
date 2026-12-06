import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, fontFamily} from '../theme';
import {Caption, Header, clamp, usePop, useExit} from '../ui';

const CELL = 88;
const BX = 49;
const BY = 50;
const cellPos = (c: number, r: number) => ({x: BX + c * CELL + CELL / 2, y: BY + r * CELL + CELL / 2});
const moves: [number, number, number][] = [
  [0, 3, 28],
  [1, 1, 56],
  [3, 0, 84],
];

const Card: React.FC<{left: number; delay: number; dur: number; label: string; children: React.ReactNode}> = ({left, delay, dur, label, children}) => {
  const p = usePop(delay, 11);
  const e = useExit(dur);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: 640,
        width: 450,
        height: 560,
        background: C.white,
        borderRadius: 40,
        border: `8px solid ${C.ink}`,
        boxShadow: `0 14px 0 ${C.ink}`,
        boxSizing: 'border-box',
        transform: `scale(${Math.max(0, p) * e}) rotate(${(1 - p) * 10}deg)`,
        overflow: 'hidden',
      }}
    >
      {children}
      <div style={{position: 'absolute', top: 430, left: 0, right: 0, textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 64, color: C.ink}}>
        {label}
      </div>
    </div>
  );
};

export const Clubs: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  // knight position: hop from move to move
  let kx = cellPos(moves[0][0], moves[0][1]).x;
  let ky = cellPos(moves[0][0], moves[0][1]).y;
  for (let i = 0; i < moves.length - 1; i++) {
    const a = cellPos(moves[i][0], moves[i][1]);
    const b = cellPos(moves[i + 1][0], moves[i + 1][1]);
    const start = moves[i][2];
    const t = interpolate(f, [start, start + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    if (f >= start) {
      kx = a.x + (b.x - a.x) * t;
      ky = a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * 70;
    }
  }
  const notes = [0, 1, 2, 3].map((i) => {
    const ph = (f + i * 15) % 60;
    const x = 225 + (i % 2 ? 95 : -95) + Math.sin(ph / 8 + i) * 30;
    const y = 300 - ph * 4.2;
    const o = interpolate(ph, [0, 10, 45, 60], [0, 1, 1, 0]);
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x - 30,
          top: y - 50,
          fontFamily: 'Segoe UI Symbol, sans-serif',
          fontSize: 84,
          color: [C.orange, C.green, C.pink, C.blue][i],
          opacity: o,
          transform: `rotate(${Math.sin(ph / 6) * 15}deg)`,
        }}
      >
        {i % 2 ? '♫' : '♪'}
      </div>
    );
  });
  const mic = 1 + 0.05 * Math.sin(f / 4);
  return (
    <>
      <Header text="ҮЙІРМЕЛЕР" color={C.orange} dur={dur} />
      <Card left={70} delay={4} dur={dur} label="ШАХМАТ">
        {[0, 1, 2, 3].flatMap((r) =>
          [0, 1, 2, 3].map((c) => (
            <div
              key={`${r}-${c}`}
              style={{
                position: 'absolute',
                left: BX + c * CELL,
                top: BY + r * CELL,
                width: CELL,
                height: CELL,
                background: (r + c) % 2 ? C.green : C.paper,
              }}
            />
          )),
        )}
        <div style={{position: 'absolute', left: BX, top: BY, width: CELL * 4, height: CELL * 4, border: `6px solid ${C.ink}`, boxSizing: 'border-box'}} />
        <div
          style={{
            position: 'absolute',
            left: kx - 50,
            top: ky - 62,
            width: 100,
            textAlign: 'center',
            fontFamily: 'Segoe UI Symbol, sans-serif',
            fontSize: 96,
            lineHeight: 1.2,
            color: C.ink,
          }}
        >
          ♞
        </div>
      </Card>
      <Card left={560} delay={10} dur={dur} label="ӘН">
        {notes}
        <svg width={450} height={420} viewBox="0 0 450 420" style={{position: 'absolute', left: 0, top: 0}}>
          <g transform={`translate(225 200) scale(${mic})`}>
            <path d="M -70 0 Q -70 90 0 90 Q 70 90 70 0" stroke={C.ink} strokeWidth={12} fill="none" strokeLinecap="round" />
            <line x1={0} y1={90} x2={0} y2={150} stroke={C.ink} strokeWidth={12} />
            <rect x={-60} y={150} width={120} height={18} rx={9} fill={C.ink} />
            <rect x={-48} y={-130} width={96} height={170} rx={48} fill={C.blue} stroke={C.ink} strokeWidth={9} />
            {[-90, -60, -30].map((y) => (
              <line key={y} x1={-34} x2={34} y1={y} y2={y} stroke={C.ink} strokeWidth={6} strokeOpacity={0.5} strokeLinecap="round" />
            ))}
            <path d="M -28 -110 Q -36 -80 -30 -50" stroke="#fff" strokeOpacity={0.6} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        </svg>
      </Card>
      <Caption text="Шахмат және ән" dur={dur} delay={30} />
    </>
  );
};
