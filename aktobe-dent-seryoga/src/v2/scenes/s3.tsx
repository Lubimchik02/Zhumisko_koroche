// Сцена 3 (9–13 с): осмотр — наезд в рот → рот в разрезе
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bg, Captions, clamp, Tag } from "../kit";
import { MouthX, Seryoga } from "../chars";

export const MOUTH_POS = { left: 90, top: 420, w: 900 };

export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 50], [1, 7.5], { ...clamp, easing: Easing.in(Easing.cubic) });
  const open = interpolate(f, [8, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const reveal = interpolate(f, [50, 62], [1.12, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Bg />
      {f < 50 ? (
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 360,
            transform: `translateY(${interpolate(zoom, [1, 7.5], [0, 960 - 360 - 656])}px) scale(${zoom})`,
            transformOrigin: "400px 656px",
          }}
        >
          <Seryoga w={800} mouth="open" open={open} swell={0.8} brows="pain" />
        </div>
      ) : (
        <div style={{ position: "absolute", left: MOUTH_POS.left, top: MOUTH_POS.top, transform: `scale(${reveal})` }}>
          <MouthX w={MOUTH_POS.w} />
        </div>
      )}
      <Tag text="ОСМОТР" from={58} />
      <Captions chunks={[{ from: 56, text: "ВРАЧ СМОТРИТ…" }, { from: 88, text: "А ТАМ *КАРИЕС*" }]} y={1460} />
    </AbsoluteFill>
  );
};
