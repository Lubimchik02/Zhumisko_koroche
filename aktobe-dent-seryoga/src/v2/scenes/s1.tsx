// Сцена 1 (0–4 с): крючок — у Серёги болит зуб
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Bg, clamp, Outline, RED } from "../kit";
import { Seryoga } from "../chars";

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 120], [1, 1.06]);
  const close = f >= 60 ? 1.5 : 1; // второй план — крупнее (жёсткая склейка)
  const op = interpolate(f, [4, 12], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 520,
          transform: `scale(${push * close})`,
          transformOrigin: "50% 30%",
        }}
      >
        <Seryoga w={900} mouth="scream" swell={1} hand brows="pain" look={[-6, -4]} />
      </div>
      <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center", opacity: op }}>
        <Outline size={140}>
          ОЙ, <span style={{ color: RED }}>ЗУБ!</span>
        </Outline>
      </div>
    </AbsoluteFill>
  );
};
