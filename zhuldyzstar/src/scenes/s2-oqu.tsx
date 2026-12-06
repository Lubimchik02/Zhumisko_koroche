import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {At, Caption, Header, Tile, clamp, useExit} from '../ui';

const letters = [
  {ch: 'А', c: C.orange},
  {ch: 'Н', c: C.blue},
  {ch: 'А', c: C.green},
];

export const Oqu: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = useExit(dur);
  const w = interpolate(f, [38, 52], [0, 860], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <>
      <Header text="ОҚУ" color={C.green} dur={dur} />
      {letters.map((l, i) => {
        const p = spring({frame: f - (6 + i * 7), fps, config: {damping: 9, stiffness: 150, mass: 0.8}});
        const y = -300 + (860 + 300) * p;
        const b = f - 46 - i * 5;
        const bounce = b > 0 && b < 12 ? Math.sin((b / 12) * Math.PI) * 0.16 : 0;
        return (
          <At key={i} x={240 + i * 300} y={y}>
            <div style={{transform: `scale(${(1 + bounce) * e}) rotate(${(1 - p) * (i - 1) * 40}deg)`}}>
              <Tile ch={l.ch} color={l.c} size={240} />
            </div>
          </At>
        );
      })}
      <div
        style={{
          position: 'absolute',
          top: 1020,
          left: 540 - w / 2,
          width: w,
          height: 18,
          borderRadius: 9,
          background: C.ink,
          transform: `scaleX(${e})`,
        }}
      />
      <Caption text="Әріптен — сөзге" dur={dur} delay={30} />
    </>
  );
};
