import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from '../theme';
import {At, Tile, clamp, usePop, useExit} from '../ui';

const items = [
  {ch: 'А', x: 190, y: 860, c: C.green, r: -12},
  {ch: 'Ә', x: 890, y: 850, c: C.blue, r: 10},
  {ch: '1', x: 175, y: 1310, c: C.orange, r: 8},
  {ch: '+', x: 905, y: 1300, c: C.green, r: -8},
  {ch: 'Ұ', x: 540, y: 1420, c: C.red, r: 6},
];

export const Hook: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = useExit(dur);
  const p1 = usePop(2, 10);
  const p2 = usePop(8, 9);
  const ring = interpolate(f, [3, 22], [0, 1], clamp);
  return (
    <>
      <At x={540} y={1080}>
        <div
          style={{
            width: 900 * ring,
            height: 900 * ring,
            borderRadius: '50%',
            border: `14px solid ${C.white}`,
            opacity: 1 - ring,
          }}
        />
      </At>
      {items.map((it, i) => {
        const p = spring({frame: f - (3 + i * 3), fps, config: {damping: 10, stiffness: 160, mass: 0.7}});
        const x = 540 + (it.x - 540) * p;
        const y = 1080 + (it.y - 1080) * p + Math.sin(f / 8 + i) * 8;
        return (
          <At key={i} x={x} y={y}>
            <div style={{transform: `scale(${Math.max(0, p) * e}) rotate(${it.r * p + Math.sin(f / 10 + i) * 4}deg)`}}>
              <Tile ch={it.ch} color={it.c} size={170} />
            </div>
          </At>
        );
      })}
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily, fontWeight: 900, fontSize: 82, color: C.ink, transform: `scale(${p1 * e})`}}>Мектепке дайындық:</div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 24,
            transform: `scale(${p2 * e}) rotate(-3deg)`,
            background: C.green,
            color: C.white,
            fontFamily,
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 1.1,
            padding: '10px 46px 22px',
            borderRadius: 40,
            border: `8px solid ${C.ink}`,
            boxShadow: `0 12px 0 ${C.ink}`,
          }}
        >
          не үйретеміз?
        </div>
      </div>
    </>
  );
};
