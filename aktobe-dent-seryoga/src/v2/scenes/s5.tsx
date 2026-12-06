// Сцена 5 (17–27 с): почему так — бактерии + сахар = кислота = дырка; причины
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Bg, Captions, clamp, FONT, INK, PunchCard, RED, Tag, TEAL } from "../kit";
import { BigTooth, Germ, Icon } from "../chars";

const Process: React.FC = () => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [5, 20], [-400, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sugar = interpolate(f, [55, 95], [1, 0], clamp);
  const hole = interpolate(f, [100, 135], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const germs: [number, number, string, number][] = [
    [-420, 250, "#7BC043", 20],
    [420, 230, "#9B59D0", 26],
    [-380, 440, "#33B5E5", 32],
  ];
  return (
    <AbsoluteFill>
      <Bg />
      <div style={{ position: "absolute", left: 270, top: 900 }}>
        <BigTooth w={540} hole={hole} />
      </div>
      <div style={{ position: "absolute", left: 445, top: 760 + drop, transform: `scale(${sugar})`, opacity: interpolate(f, [5, 12], [0, 1], clamp) }}>
        <Icon name="sugar" s={190} />
      </div>
      {germs.map(([x0, y0, c, start], i) => {
        const k = interpolate(f, [start, start + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const tx = [300, 600, 380][i];
        const ty = [700, 700, 830][i];
        const hop = Math.sin(f * 0.2 + i) * 6;
        return (
          <div key={i} style={{ position: "absolute", opacity: k, left: interpolate(k, [0, 1], [tx + x0 * 0.3, tx]), top: interpolate(k, [0, 1], [ty + y0 * 0.2, ty]) + hop }}>
            <Germ size={170} color={c} chew={f > 50 && f < 100} />
          </div>
        );
      })}
      {f > 80 &&
        [0, 1, 2].map((i) => {
          const t = ((f - 80 + i * 10) % 30) / 30;
          return (
            <svg key={i} width={36} height={50} viewBox="0 0 40 56" style={{ position: "absolute", left: 450 + i * 60, top: 830 + t * 150, opacity: 1 - t * 0.7 }}>
              <path d="M20 2 Q38 30 20 54 Q2 30 20 2 Z" fill="#9BE15D" stroke={INK} strokeWidth={4} />
            </svg>
          );
        })}
      <Tag text="САХАР" from={4} until={24} />
      <Tag text="БАКТЕРИИ" from={24} until={78} />
      <Tag text="КИСЛОТА" from={78} until={110} />
      <Tag text="КАРИЕС" from={110} bg={RED} />
      <Captions
        chunks={[
          { from: 4, text: "МИКРОБЫ *ЕДЯТ*" },
          { from: 30, text: "*САХАР*" },
          { from: 55, text: "И ВЫДЕЛЯЮТ" },
          { from: 78, text: "*КИСЛОТУ*" },
          { from: 103, text: "РАЗРУШАЕТ *ЭМАЛЬ*" },
        ]}
        y={1500}
      />
    </AbsoluteFill>
  );
};

const Culprit: React.FC<{ from: number; x: number; y: number; icon: string; label: string }> = ({ from, x, y, icon, label }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const op = interpolate(f - from, [0, 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 420, textAlign: "center", opacity: op, transform: `translateY(${(1 - op) * 24}px)` }}>
      <div style={{ width: 290, height: 290, margin: "0 auto", borderRadius: 145, background: "white", boxShadow: "0 10px 30px rgba(43,34,51,0.10)", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Icon name={icon} s={200} />
      </div>
      <div style={{ fontFamily: FONT, fontSize: 44, color: INK, marginTop: 18, lineHeight: 1.05, whiteSpace: "pre-line" }}>{label}</div>
    </div>
  );
};

const Culprits: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    <Tag text="ПРИЧИНЫ" from={0} />
    <Culprit from={4} x={90} y={470} icon="tea" label={"СЛАДКИЙ ЧАЙ"} />
    <Culprit from={26} x={570} y={470} icon="cig" label={"КУРЕНИЕ"} />
    <Culprit from={48} x={90} y={980} icon="candy" label={"ПЕРЕКУСЫ\nВЕСЬ ДЕНЬ"} />
    <Culprit from={70} x={570} y={980} icon="dusty" label={"РЕДКАЯ\nЧИСТКА"} />
    <Captions
      chunks={[
        { from: 4, text: "СЛАДКИЙ *ЧАЙ*" },
        { from: 26, text: "*КУРЕНИЕ*" },
        { from: 48, text: "*ПЕРЕКУСЫ*" },
        { from: 70, text: "РЕДКАЯ *ЧИСТКА*" },
      ]}
      y={1500}
    />
  </AbsoluteFill>
);

export const S5: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={45}>
      <PunchCard text="ПОЧЕМУ ТАК?" a={TEAL} />
    </Sequence>
    <Sequence from={45} durationInFrames={150}>
      <Process />
    </Sequence>
    <Sequence from={195}>
      <Culprits />
    </Sequence>
  </AbsoluteFill>
);
