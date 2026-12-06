import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { S1 } from "./scenes/s1";
import { S2 } from "./scenes/s2";
import { S3 } from "./scenes/s3";
import { S4 } from "./scenes/s4";
import { S5 } from "./scenes/s5";
import { S6 } from "./scenes/s6";
import { S7 } from "./scenes/s7";
import { S8 } from "./scenes/s8";

// длительности сцен в кадрах (30 к/с)
export const SCENES = [120, 150, 120, 120, 300, 270, 180, 150];
export const TOTAL = SCENES.reduce((a, b) => a + b, 0);

export const SeryogaV2: React.FC = () => {
  const comps = [S1, S2, S3, S4, S5, S6, S7, S8];
  return (
    <AbsoluteFill style={{ background: "white" }}>
      <Series>
        {comps.map((C, i) => (
          <Series.Sequence key={i} durationInFrames={SCENES[i]}>
            <C />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
