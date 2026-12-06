import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from '../theme';
import {At, Caption, Header, useExit} from '../ui';

export const Apple: React.FC<{size?: number}> = ({size = 170}) => (
  <svg width={size} height={size} viewBox="-62 -72 124 130">
    <path
      d="M0 -38 C -30 -58 -62 -30 -54 6 C -48 36 -22 56 0 46 C 22 56 48 36 54 6 C 62 -30 30 -58 0 -38 Z"
      fill={C.red}
      stroke={C.ink}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M0 -38 Q 2 -56 10 -64" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M6 -52 C 20 -70 42 -64 44 -56 C 34 -46 16 -44 6 -52 Z" fill={C.green} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={-28} cy={-8} rx={9} ry={16} fill="#fff" opacity={0.6} transform="rotate(20 -28 -8)" />
  </svg>
);

const Y = 860;

export const MathScene: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = useExit(dur);
  const sp = (d: number, damping = 10) => spring({frame: f - d, fps, config: {damping, stiffness: 160, mass: 0.7}});
  const fall = (x: number, d: number) => {
    const p = sp(d, 9);
    return (
      <At x={x} y={-200 + (Y + 200) * p}>
        <div style={{transform: `scale(${e}) rotate(${(1 - p) * 30}deg)`}}>
          <Apple />
        </div>
      </At>
    );
  };
  const sym = (ch: string, x: number, d: number, y = Y, size = 140) => (
    <At x={x} y={y}>
      <div style={{transform: `scale(${Math.max(0, sp(d)) * e})`, fontFamily, fontWeight: 900, fontSize: size, color: C.ink, lineHeight: 1}}>{ch}</div>
    </At>
  );
  const p3 = sp(44, 8);
  return (
    <>
      <Header text="МАТЕМАТИКА" color={C.orange} dur={dur} />
      {fall(150, 6)}
      {sym('+', 300, 16)}
      {fall(430, 22)}
      {fall(590, 27)}
      {sym('=', 752, 36)}
      {sym('1', 150, 16, 1030, 90)}
      {sym('2', 510, 34, 1030, 90)}
      <At x={915} y={Y}>
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: C.orange,
            border: `9px solid ${C.ink}`,
            boxShadow: `0 12px 0 ${C.ink}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily,
            fontWeight: 900,
            fontSize: 150,
            color: C.white,
            lineHeight: 1,
            paddingBottom: 10,
            transform: `scale(${Math.max(0, p3) * e}) rotate(${(1 - p3) * -180}deg)`,
          }}
        >
          3
        </div>
      </At>
      <Caption text="Санау — оңай!" dur={dur} delay={52} />
    </>
  );
};
