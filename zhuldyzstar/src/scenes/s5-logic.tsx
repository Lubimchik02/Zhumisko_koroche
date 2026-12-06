import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {At, Caption, Header, usePop, useExit} from '../ui';

const H = 115;
const pieces = [
  {dx: -1, dy: -1, c: C.orange, knobs: ['r', 'b'], d: 4},
  {dx: 1, dy: -1, c: C.blue, knobs: ['b'], d: 10},
  {dx: -1, dy: 1, c: C.green, knobs: ['r'], d: 16},
  {dx: 1, dy: 1, c: C.pink, knobs: [] as string[], d: 22},
];

export const Logic: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = useExit(dur);
  const check = usePop(38, 9);
  return (
    <>
      <Header text="ЛОГИКА" color={C.green} dur={dur} />
      {[...pieces].reverse().map((pc, i) => {
        const p = spring({frame: f - pc.d, fps, config: {damping: 13, stiffness: 140, mass: 0.8}});
        const x = 540 + pc.dx * 117 + pc.dx * 600 * (1 - p);
        const y = 880 + pc.dy * 117 + pc.dy * 800 * (1 - p);
        return (
          <At key={i} x={x} y={y}>
            <svg
              width={340}
              height={340}
              viewBox="-170 -170 340 340"
              style={{transform: `scale(${e}) rotate(${(1 - p) * pc.dx * pc.dy * 120}deg)`, overflow: 'visible'}}
            >
              <rect x={-H} y={-H + 12} width={2 * H} height={2 * H} rx={22} fill={C.ink} />
              <rect x={-H} y={-H} width={2 * H} height={2 * H} rx={22} fill={pc.c} stroke={C.ink} strokeWidth={8} />
              {pc.knobs.includes('r') && <circle cx={H} cy={0} r={36} fill={pc.c} stroke={C.ink} strokeWidth={8} />}
              {pc.knobs.includes('b') && <circle cx={0} cy={H} r={36} fill={pc.c} stroke={C.ink} strokeWidth={8} />}
              {pc.knobs.includes('r') && <rect x={H - 40} y={-30} width={36} height={60} fill={pc.c} />}
              {pc.knobs.includes('b') && <rect x={-30} y={H - 40} width={60} height={36} fill={pc.c} />}
            </svg>
          </At>
        );
      })}
      <At x={540} y={880}>
        <svg width={190} height={190} viewBox="-95 -95 190 190" style={{transform: `scale(${Math.max(0, check) * e})`}}>
          <circle r={82} fill={C.white} stroke={C.ink} strokeWidth={9} />
          <path d="M -38 2 L -10 30 L 42 -28" stroke={C.green} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </At>
      <Caption text="Ойлауды дамытамыз" dur={dur} delay={34} />
    </>
  );
};
