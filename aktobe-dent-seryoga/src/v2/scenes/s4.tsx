// Сцена 4 (13–17 с): врач находит больной зуб (нижний левый у Серёги = справа от нас)
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bg, Captions, clamp, INK, RED, Tag } from "../kit";
import { BAD_TOOTH, MouthX } from "../chars";
import { MOUTH_POS } from "./s3";

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 28], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const scale = 1 + 1.5 * k;
  const s = MOUTH_POS.w / 900;
  const tx = MOUTH_POS.left + BAD_TOOTH.x * s;
  const ty = MOUTH_POS.top + BAD_TOOTH.y * s;
  const ring = interpolate(f, [30, 38], [0, 1], clamp);
  const mirror = interpolate(f, [34, 50], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Bg />
      <div
        style={{
          position: "absolute",
          left: MOUTH_POS.left,
          top: MOUTH_POS.top,
          transformOrigin: `${BAD_TOOTH.x * s}px ${BAD_TOOTH.y * s}px`,
          transform: `translate(${(540 - tx) * k}px, ${(900 - ty) * k}px) scale(${scale})`,
        }}
      >
        <MouthX w={MOUTH_POS.w} />
      </div>
      {/* выделение зуба */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: ring }}>
        <circle cx={540} cy={900} r={175} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="22 14" />
      </svg>
      {/* стоматологическое зеркальце */}
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", transform: `translate(${mirror * 500}px, ${-mirror * 300}px)` }}
      >
        <line x1={760} y1={760} x2={1180} y2={500} stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <line x1={760} y1={760} x2={1180} y2={500} stroke="#C9D3DA" strokeWidth={18} strokeLinecap="round" />
        <circle cx={730} cy={780} r={58} fill="#DDEFF7" stroke={INK} strokeWidth={8} />
        <path d="M700 760 Q715 745 735 748" stroke="white" strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      <Tag text="ПРИЧИНА БОЛИ" from={34} bg={RED} />
      <Captions
        chunks={[
          { from: 6, text: "ВОТ *ОН*" },
          { from: 40, text: "НИЖНИЙ *ЛЕВЫЙ*" },
          { from: 78, text: "ГЛУБОКИЙ *КАРИЕС*" },
        ]}
        y={1460}
      />
    </AbsoluteFill>
  );
};
