import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {C, fontFamily} from '../theme';
import {At, usePop} from '../ui';

export const Cta: React.FC<{dur: number}> = () => {
  const f = useCurrentFrame();
  const logo = usePop(4, 10);
  const l1 = usePop(14, 11);
  const l2 = usePop(20, 11);
  const btn = usePop(28, 9);
  const hint = usePop(38, 11);
  const pulse = f > 45 ? 1 + 0.045 * Math.sin((f - 45) / 5) : 1;
  const arrowBob = Math.sin(f / 5) * 10;
  return (
    <>
      <At x={540} y={620}>
        <div
          style={{
            width: 380,
            height: 380,
            borderRadius: '50%',
            border: `10px solid ${C.ink}`,
            boxShadow: `0 14px 0 ${C.ink}`,
            overflow: 'hidden',
            background: C.bg,
            transform: `scale(${Math.max(0, logo)}) rotate(${(1 - logo) * -90}deg)`,
          }}
        >
          <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%'}} />
        </div>
      </At>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center', fontFamily, fontWeight: 900, color: C.ink}}>
        <div style={{fontSize: 88, transform: `scale(${Math.max(0, l1)})`}}>Мектепке дайындық</div>
        <div style={{fontSize: 68, marginTop: 10, opacity: 0.85, transform: `scale(${Math.max(0, l2)})`}}>5–6 жас · Ақтөбе</div>
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            transform: `scale(${Math.max(0, btn) * pulse})`,
            background: C.green,
            color: C.white,
            fontFamily,
            fontWeight: 900,
            fontSize: 78,
            lineHeight: 1.1,
            padding: '20px 60px 30px',
            borderRadius: 80,
            border: `8px solid ${C.ink}`,
            boxShadow: `0 14px 0 ${C.ink}`,
          }}
        >
          Жазылу — WhatsApp
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1300,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 20,
          fontFamily,
          fontWeight: 900,
          fontSize: 60,
          color: C.ink,
          transform: `scale(${Math.max(0, hint)})`,
        }}
      >
        <svg width={60} height={80} viewBox="0 0 60 80" style={{transform: `translateY(${arrowBob}px)`}}>
          <path d="M30 74 L30 10 M8 32 L30 8 L52 32" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Сілтеме — профильде
      </div>
    </>
  );
};
