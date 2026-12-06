// Сцена 8 (42–47 с): финал — Серёга преображается (укладка, костюм), призыв записаться в aktobe_dent
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, FONT, HANDLE, INK, Logo, Outline, TEAL } from "../kit";
import { Icon, Seryoga } from "../chars";

export const SWAP = 20; // кадр превращения

export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const fancy = f >= SWAP;
  const t1 = interpolate(f, [SWAP + 4, SWAP + 14], [0, 1], clamp);
  const t2 = interpolate(f, [45, 55], [0, 1], clamp);
  const glow = interpolate(f, [SWAP - 6, SWAP, SWAP + 10], [0, 0.85, 0], clamp);
  const burst = interpolate(f, [SWAP - 6, SWAP + 14], [0, 1], clamp);
  const twinkle = 0.6 + 0.4 * Math.sin(f * 0.3);
  return (
    <AbsoluteFill style={{ background: TEAL }}>
      <div style={{ position: "absolute", left: 150, top: 560 }}>
        <Seryoga w={780} mouth="smile" brows="happy" fancy={fancy} />
      </div>
      {/* мягкая вспышка превращения */}
      <div
        style={{
          position: "absolute",
          left: 540 - 420,
          top: 900 - 420,
          width: 840,
          height: 840,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.6) 40%, rgba(255,255,255,0) 70%)",
          opacity: glow,
        }}
      />
      {/* блёстки разлетаются */}
      {burst > 0 && burst < 1 &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + 0.4;
          const r = 120 + 320 * burst;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 540 + Math.cos(a) * r - 45,
                top: 880 + Math.sin(a) * r - 45,
                opacity: 1 - burst,
                transform: `scale(${0.6 + 0.6 * (1 - burst)})`,
              }}
            >
              <Icon name="sparkle" s={90} />
            </div>
          );
        })}
      {/* блеск на укладке */}
      {fancy && (
        <div style={{ position: "absolute", left: 690, top: 600, transform: `scale(${twinkle})`, opacity: t1 }}>
          <Icon name="sparkle" s={70} />
        </div>
      )}
      <div style={{ position: "absolute", top: 280, width: "100%", textAlign: "center", opacity: t1, transform: `translateY(${(1 - t1) * 30}px)` }}>
        <Outline size={96} color="white">{"СЕРЁГА СНОВА\nУЛЫБАЕТСЯ"}</Outline>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1340,
          left: 80,
          right: 80,
          background: "white",
          borderRadius: 40,
          padding: "30px 40px",
          whiteSpace: "pre-line",
          boxShadow: "0 12px 36px rgba(43,34,51,0.2)",
          opacity: t2,
          transform: `translateY(${(1 - t2) * 40}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 30, textAlign: "left" }}>
          <Logo size={190} />
          <div>
            <div style={{ fontFamily: FONT, fontSize: 52, color: INK, lineHeight: 1.1 }}>{"ЗАПИШИСЬ\nНА ОСМОТР"}</div>
            <div style={{ fontFamily: FONT, fontSize: 46, color: TEAL, marginTop: 10 }}>{HANDLE}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
