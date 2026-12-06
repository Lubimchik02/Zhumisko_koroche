import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {C, fontFamily} from '../theme';
import {At, clamp, usePop, useExit} from '../ui';

const CX = 540;
const CY = 950;

export const Ready: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const e = useExit(dur);
  const medal = usePop(16, 10);
  const rays = usePop(12, 14);
  const t1 = usePop(20, 9);
  const t2 = usePop(26, 9);
  const confetti = new Array(46).fill(0).map((_, i) => {
    const t = f - 20;
    if (t < 0) return null;
    const a = random('a' + i) * Math.PI * 2;
    const sp = 18 + random('v' + i) * 18;
    const vx = Math.cos(a) * sp;
    const vy = Math.sin(a) * sp - 14;
    const x = CX + vx * t * 0.9;
    const y = CY + vy * t * 0.9 + 0.55 * 1.2 * t * t;
    const o = interpolate(t, [50, 66], [1, 0], clamp);
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 18,
          height: 30,
          borderRadius: 4,
          background: [C.orange, C.green, C.blue, C.pink, C.white, C.red][i % 6],
          opacity: o,
          transform: `rotate(${t * (8 + random('r' + i) * 14)}deg)`,
        }}
      />
    );
  });
  return (
    <>
      <At x={CX} y={CY}>
        <svg width={1300} height={1300} viewBox="-650 -650 1300 1300" style={{transform: `scale(${Math.max(0, rays) * e}) rotate(${f * 0.6}deg)`}}>
          {new Array(16).fill(0).map((_, i) => {
            const a1 = (i / 16) * Math.PI * 2;
            const a2 = a1 + Math.PI / 16;
            return (
              <polygon
                key={i}
                points={`0,0 ${650 * Math.cos(a1)},${650 * Math.sin(a1)} ${650 * Math.cos(a2)},${650 * Math.sin(a2)}`}
                fill="#FFFFFF"
                opacity={0.28}
              />
            );
          })}
        </svg>
      </At>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, transform: `scale(${Math.max(0, medal) * e})`, transformOrigin: `${CX}px ${CY}px`}}>
        <polygon points={`${CX - 120},${CY + 150} ${CX - 30},${CY + 170} ${CX - 110},${CY + 400} ${CX - 160},${CY + 350} ${CX - 220},${CY + 370}`} fill={C.green} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <polygon points={`${CX + 120},${CY + 150} ${CX + 30},${CY + 170} ${CX + 110},${CY + 400} ${CX + 160},${CY + 350} ${CX + 220},${CY + 370}`} fill={C.green} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={CX} cy={CY + 14} r={250} fill={C.ink} />
        <circle cx={CX} cy={CY} r={250} fill={C.blue} stroke={C.ink} strokeWidth={10} />
        <circle cx={CX} cy={CY} r={212} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
      </svg>
      {confetti}
      <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 130, lineHeight: 1.1}}>
        <div style={{color: C.ink, transform: `scale(${Math.max(0, t1) * e})`}}>Мектепке</div>
        <div
          style={{
            color: C.white,
            WebkitTextStroke: `20px ${C.ink}`,
            paintOrder: 'stroke fill',
            transform: `scale(${Math.max(0, t2) * e}) rotate(-3deg)`,
          }}
        >
          дайынбыз!
        </div>
      </div>
    </>
  );
};
