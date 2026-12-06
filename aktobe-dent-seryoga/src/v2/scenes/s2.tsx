// Сцена 2 (4–9 с): знакомство — Серёга пришёл в aktobe_dent
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Bg, Captions, clamp, FONT, INK, Logo, RED, TEAL } from "../kit";
import { Seryoga } from "../chars";

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const cardOp = interpolate(f, [4, 14], [0, 1], clamp);
  const cardY = interpolate(f, [4, 16], [30, 0], clamp);
  return (
    <AbsoluteFill>
      <Bg />
      {/* вывеска клиники на стене */}
      <div style={{ position: "absolute", left: 680, top: 980, width: 340, textAlign: "center" }}>
        <Logo size={320} style={{ boxShadow: "0 12px 30px rgba(43,34,51,0.25)" }} />
        <div style={{ fontFamily: FONT, fontSize: 30, color: TEAL, marginTop: 14 }}>СТОМАТОЛОГИЯ</div>
      </div>
      {/* Серёга */}
      <div style={{ position: "absolute", left: 50, top: 900 }}>
        <Seryoga w={620} mouth="frown" swell={0.8} hand brows="pain" look={[10, 2]} />
      </div>
      {/* бейдж */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 110,
          right: 110,
          background: "white",
          borderRadius: 34,
          boxShadow: "0 10px 30px rgba(43,34,51,0.10)",
          padding: "28px 40px 32px",
          opacity: cardOp,
          transform: `translateY(${cardY}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 110, height: 110, borderRadius: 55, background: "#2F3E66", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <span style={{ fontFamily: FONT, fontSize: 56, color: "white" }}>С</span>
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontSize: 88, color: INK, lineHeight: 1 }}>СЕРЁГА</div>
            <div style={{ fontFamily: FONT, fontSize: 42, color: RED, lineHeight: 1.25 }}>40 ЛЕТ</div>
          </div>
        </div>
        <div style={{ fontFamily: FONT, fontSize: 40, color: INK, marginTop: 14, opacity: 0.8 }}>ОХРАННИК ШКОЛЫ №7</div>
      </div>
      <Captions
        chunks={[
          { from: 16, text: "ПРИШЁЛ В *AKTOBE_DENT*" },
          { from: 70, text: "С *ОСТРОЙ* БОЛЬЮ" },
          { from: 108, text: "В ЗУБАХ" },
        ]}
        y={710}
      />
    </AbsoluteFill>
  );
};
