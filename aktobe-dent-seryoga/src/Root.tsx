import React from "react";
import { AbsoluteFill, Composition, interpolate, useCurrentFrame } from "remotion";
import { SeryogaV2, TOTAL } from "./v2/Video";

const Test: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#111", justifyContent: "center", alignItems: "center" }}>
      <div style={{ color: "white", fontSize: 120, fontFamily: "Arial", opacity }}>Тест</div>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Test" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="SeryogaV2" component={SeryogaV2} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  </>
);
