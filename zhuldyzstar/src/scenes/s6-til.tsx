import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, fontFamily} from '../theme';
import {Caption, Header, useExit} from '../ui';

const bubbles = [
  {t: 'Сәлем!', c: C.green, side: 'left' as const, top: 640, d: 6},
  {t: 'Привет!', c: C.blue, side: 'right' as const, top: 850, d: 20},
  {t: 'Hello!', c: C.orange, side: 'left' as const, top: 1060, d: 34},
];

export const Til: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = useExit(dur);
  return (
    <>
      <Header text="ТІЛ ДАМЫТУ" color={C.blue} dur={dur} />
      {bubbles.map((b, i) => {
        const p = spring({frame: f - b.d, fps, config: {damping: 9, stiffness: 170, mass: 0.7}});
        const left = b.side === 'left';
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: b.top,
              ...(left ? {left: 130} : {right: 130}),
              transformOrigin: left ? 'bottom left' : 'bottom right',
              transform: `scale(${Math.max(0, p) * e}) rotate(${(1 - p) * (left ? -15 : 15) + Math.sin(f / 9 + i) * 2}deg)`,
            }}
          >
            <div
              style={{
                position: 'relative',
                background: b.c,
                color: C.white,
                fontFamily,
                fontWeight: 900,
                fontSize: 100,
                lineHeight: 1.1,
                padding: '18px 60px 30px',
                borderRadius: 70,
                border: `8px solid ${C.ink}`,
                boxShadow: `0 12px 0 ${C.ink}`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  bottom: -34,
                  ...(left ? {left: 60} : {right: 60}),
                  width: 50,
                  height: 50,
                  background: b.c,
                  borderRight: `8px solid ${C.ink}`,
                  borderBottom: `8px solid ${C.ink}`,
                  transform: 'rotate(45deg)',
                }}
              />
              <span style={{position: 'relative'}}>{b.t}</span>
            </div>
          </div>
        );
      })}
      <Caption text="Сөйлеу және тілдер" dur={dur} delay={46} />
    </>
  );
};
