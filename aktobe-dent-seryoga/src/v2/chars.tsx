import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { INK } from "./kit";

const SKIN = "#F6C9A2";
const SKIN_D = "#E3A47E";
const NAVY = "#2F3E66";
const HAIR = "#5B3F2A";

// ---------- Серёга ----------
export type SeryogaProps = {
  w: number;
  mouth: "frown" | "scream" | "open" | "smile";
  open?: number; // 0..1 для mouth="open"
  swell?: number; // 0..1 флюс на щеке (его левая = справа от нас)
  hand?: boolean; // держится за щёку
  brows?: "pain" | "happy";
  pain?: boolean; // красные волны боли
  look?: [number, number];
  fancy?: boolean; // нарядный: укладка, костюм, золотой галстук, без щетины
};

const SUIT = "#1E2230";
const GOLD = "#D4AF37";
// гладкая укладка-помпадур
const POMP_D =
  "M104 318 Q86 175 205 118 Q300 72 410 108 Q522 150 500 318 Q478 238 400 214 Q340 200 300 214 Q240 196 178 226 Q122 258 104 318 Z";

const hairPath = () => {
  const pts: string[] = [];
  const N = 16;
  for (let i = 0; i <= N; i++) {
    const a = ((196 + (i * 148) / N) * Math.PI) / 180;
    const r = i % 2 === 0 ? 212 : 262;
    pts.push(`${300 + r * Math.cos(a) * 1.0} ${345 + r * Math.sin(a) * 1.02}`);
  }
  const inner: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = ((344 - (i * 148) / 12) * Math.PI) / 180;
    inner.push(`${300 + 182 * Math.cos(a)} ${330 + 140 * Math.sin(a)}`);
  }
  return `M${pts.join(" L")} L${inner.join(" L")} Z`;
};
const HAIR_D = hairPath();

const STUBBLE: [number, number][] = [
  [190, 430], [215, 465], [240, 500], [270, 520], [330, 522], [360, 502], [385, 468], [410, 432],
  [205, 495], [300, 535], [395, 497], [250, 455], [350, 455], [228, 528], [372, 528], [300, 410],
  [275, 425], [325, 425], [180, 465], [420, 465],
];

export const Seryoga: React.FC<SeryogaProps> = ({
  w,
  mouth,
  open = 1,
  swell = 0,
  hand = false,
  brows = "pain",
  pain = false,
  look = [0, 0],
  fancy = false,
}) => {
  const BODY = fancy ? SUIT : NAVY;
  const f = useCurrentFrame();
  const blink = f % 75 > 70 ? 0.15 : 1;
  const sw = 7;
  const pulse = (f % 18) / 18;
  return (
    <svg width={w} height={(w * 1000) / 600} viewBox="0 0 600 1000" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="headClip">
          <ellipse cx={300} cy={345} rx={205} ry={222} />
        </clipPath>
      </defs>
      {/* туловище */}
      <rect x={262} y={530} width={76} height={80} fill={SKIN} stroke={INK} strokeWidth={sw} />
      <path
        d="M95 1000 L105 735 Q115 615 250 592 L350 592 Q485 615 495 735 L505 1000 Z"
        fill={BODY}
        stroke={INK}
        strokeWidth={sw}
      />
      {fancy ? (
        <g strokeLinejoin="round">
          {/* рубашка */}
          <path d="M240 592 L300 800 L360 592 Z" fill="white" stroke={INK} strokeWidth={sw} />
          {/* воротник */}
          <path d="M250 592 L300 640 L268 668 Z M350 592 L300 640 L332 668 Z" fill="white" stroke={INK} strokeWidth={5} />
          {/* галстук */}
          <path d="M288 640 L312 640 L318 662 L300 676 L282 662 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
          <path d="M284 674 L316 674 L328 780 L300 812 L272 780 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
          {/* лацканы */}
          <path d="M240 592 L300 800 L230 700 L262 680 Z" fill="#2A3042" stroke={INK} strokeWidth={5} />
          <path d="M360 592 L300 800 L370 700 L338 680 Z" fill="#2A3042" stroke={INK} strokeWidth={5} />
          {/* платок в кармане */}
          <rect x={385} y={735} width={70} height={10} fill={INK} />
          <path d="M392 736 L404 714 L416 730 L428 712 L440 736 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
          <circle cx={300} cy={870} r={9} fill={GOLD} stroke={INK} strokeWidth={4} />
        </g>
      ) : (
        <>
          <path d="M250 592 L300 660 L350 592" fill="#9FB4E0" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <line x1={300} y1={660} x2={300} y2={1000} stroke={INK} strokeWidth={5} />
          {[720, 800, 880].map((y) => (
            <circle key={y} cx={300} cy={y} r={9} fill="#D9DDE8" stroke={INK} strokeWidth={4} />
          ))}
          <rect x={312} y={738} width={118} height={44} rx={9} fill="#FFD43B" stroke={INK} strokeWidth={5} />
          <text x={371} y={769} textAnchor="middle" fontFamily='"Arial Black", Arial' fontSize={23} fill={INK}>
            ОХРАНА
          </text>
        </>
      )}
      {/* левая рука вдоль тела (справа от нас — если не держится за щёку) */}
      {!hand && (
        <>
          <path d="M478 690 Q520 820 505 1000" stroke={INK} strokeWidth={84} fill="none" strokeLinecap="round" />
          <path d="M478 690 Q520 820 505 1000" stroke={BODY} strokeWidth={70} fill="none" strokeLinecap="round" />
        </>
      )}
      <path d="M122 690 Q80 820 95 1000" stroke={INK} strokeWidth={84} fill="none" strokeLinecap="round" />
      <path d="M122 690 Q80 820 95 1000" stroke={BODY} strokeWidth={70} fill="none" strokeLinecap="round" />

      {/* уши */}
      <ellipse cx={98} cy={365} rx={36} ry={52} fill={SKIN} stroke={INK} strokeWidth={sw} />
      <ellipse cx={502} cy={365} rx={36} ry={52} fill={SKIN} stroke={INK} strokeWidth={sw} />
      {/* флюс: выпуклость */}
      {swell > 0 && (
        <circle cx={448} cy={455} r={40 + 62 * swell} fill={SKIN} stroke={INK} strokeWidth={sw} />
      )}
      {/* голова */}
      <ellipse cx={300} cy={345} rx={205} ry={222} fill={SKIN} stroke={INK} strokeWidth={sw} />
      {swell > 0 && (
        <>
          <circle cx={448} cy={455} r={34 + 62 * swell} fill={SKIN} />
          <ellipse cx={455} cy={462} rx={30 + 40 * swell} ry={22 + 26 * swell} fill="#F08A8A" opacity={0.55} />
        </>
      )}
      {/* щетина */}
      {!fancy && (
        <g clipPath="url(#headClip)">
          <ellipse cx={300} cy={485} rx={190} ry={105} fill="#6E6685" opacity={0.2} />
          {STUBBLE.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3.2} fill="#4A4258" opacity={0.6} />
          ))}
        </g>
      )}
      {/* волосы */}
      {fancy ? (
        <g>
          <path d={POMP_D} fill="#3A2A1E" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          {/* пробор и блеск укладки */}
          <path d="M215 140 Q250 175 250 205" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M280 110 Q370 100 440 150" stroke="white" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d="M300 140 Q360 135 410 165" stroke="white" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.35} />
        </g>
      ) : (
        <path d={HAIR_D} fill={HAIR} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {/* морщины на лбу */}
      {fancy ? (
        <path d="M245 240 Q300 228 355 240" stroke={SKIN_D} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
      ) : (
        <path d="M225 222 Q300 205 375 222" stroke={SKIN_D} strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
      {!fancy && <path d="M240 246 Q300 232 360 246" stroke={SKIN_D} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {/* брови */}
      {brows === "pain" ? (
        <>
          <path d="M165 285 L262 255" stroke={INK} strokeWidth={17} strokeLinecap="round" />
          <path d="M338 255 L435 285" stroke={INK} strokeWidth={17} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M172 272 Q215 245 262 265" stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" />
          <path d="M338 265 Q385 245 428 272" stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" />
        </>
      )}
      {/* глаза */}
      {[225, 375].map((x) => (
        <g key={x} transform={`translate(${x} 325) scale(1 ${blink})`}>
          <circle r={41} fill="white" stroke={INK} strokeWidth={sw} />
          <circle cx={look[0]} cy={look[1]} r={14} fill={INK} />
          <circle cx={look[0] + 5} cy={look[1] - 5} r={4} fill="white" />
        </g>
      ))}
      {/* мешки под глазами */}
      {!fancy && [225, 375].map((x) => (
        <g key={x}>
          <path d={`M${x - 36} 378 Q${x} 404 ${x + 36} 378`} stroke="#A07090" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M${x - 24} 396 Q${x} 410 ${x + 24} 396`} stroke="#A07090" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
      {/* нос */}
      <path d="M300 345 Q268 410 290 422 Q318 432 335 410" fill={SKIN_D} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* рот */}
      {mouth === "frown" && (
        <path d="M245 495 Q300 462 355 495" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      )}
      {(mouth === "open" || mouth === "scream") && (() => {
        const o = mouth === "scream" ? 0.85 : open;
        const ry = 8 + 72 * o;
        const top = 492 - ry;
        const th = Math.min(26, ry * 0.6); // высота зубов не больше половины рта
        return (
          <g>
            <defs>
              <clipPath id="openMouthClip">
                <ellipse cx={300} cy={492} rx={78} ry={ry} />
              </clipPath>
            </defs>
            <ellipse cx={300} cy={492} rx={78} ry={ry} fill="#5E1626" />
            <g clipPath="url(#openMouthClip)">
              <path
                d={`M220 ${top - 4} L380 ${top - 4} L380 ${top + th * 0.4} L364 ${top + th * 0.5} L352 ${top + th} L336 ${top + th * 0.55} L318 ${top + th * 0.95} L303 ${top + th * 0.5} L286 ${top + th} L270 ${top + th * 0.55} L252 ${top + th * 0.9} L236 ${top + th * 0.5} L220 ${top + th * 0.4} Z`}
                fill="#E2C964"
                stroke={INK}
                strokeWidth={4}
              />
              <ellipse cx={300} cy={492 + ry * 0.75} rx={46} ry={Math.max(4, ry * 0.3)} fill="#FF8FA3" />
              {/* зубы нижней челюсти — у нижнего края рта */}
              {o > 0.4 && (
                <path
                  d={`M232 ${492 + ry + 4} L232 ${492 + ry - 12} L250 ${492 + ry - 20} L268 ${492 + ry - 13} L350 ${492 + ry - 13} L368 ${492 + ry - 19} L368 ${492 + ry + 4} Z`}
                  fill="#D9C36E"
                  stroke={INK}
                  strokeWidth={4}
                />
              )}
            </g>
            <ellipse cx={300} cy={492} rx={78} ry={ry} fill="none" stroke={INK} strokeWidth={sw} />
          </g>
        );
      })()}
      {mouth === "smile" && (
        <g>
          <path d="M215 465 Q300 575 385 465 Z" fill="white" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M228 480 L372 480" stroke={INK} strokeWidth={4} />
          {[255, 285, 315, 345].map((x) => (
            <line key={x} x1={x} y1={467} x2={x} y2={505} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
      {/* рука на щеке */}
      {hand && (
        <>
          <path d="M478 690 Q600 640 540 500" stroke={INK} strokeWidth={84} fill="none" strokeLinecap="round" />
          <path d="M478 690 Q600 640 540 500" stroke={NAVY} strokeWidth={70} fill="none" strokeLinecap="round" />
          <ellipse cx={520} cy={455} rx={62} ry={74} fill={SKIN} stroke={INK} strokeWidth={sw} transform="rotate(-18 520 455)" />
          <path d="M478 430 Q470 400 495 392" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M488 470 Q478 450 492 440" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      )}
      {/* волны боли */}
      {pain &&
        [0, 0.5].map((o) => {
          const p = (pulse + o) % 1;
          return (
            <g key={o} opacity={1 - p}>
              <path d={`M${560 + 50 * p} ${380 - 30 * p} Q${600 + 70 * p} 455 ${560 + 50 * p} ${530 + 30 * p}`}
                stroke="#E8412F" strokeWidth={12} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
    </svg>
  );
};

// ---------- Рот в разрезе ----------
const UP_COL = ["#E9DA96", "#D9C374", "#F1E5B4", "#E4CF80", "#D2BA66", "#EDE0A6", "#DCC678"];
const LO_COL = ["#E6D38A", "#000", "#EADB9C", "#D6BE6C", "#E9D896", "#000", "#DEC97E"];
const UP_ROT = [-6, 4, -3, 7, -5, 3, -8];
const LO_ROT = [5, 0, -4, 6, -7, 0, 4];
const UP_LEN = [150, 165, 140, 170, 120, 160, 145];
const LO_LEN = [140, 0, 150, 135, 155, 160, 138];
const HOLES_UP: Record<number, [number, number, number][]> = { 1: [[0, 60, 13]], 4: [[10, 40, 16]], 6: [[-10, 70, 11]] };
const HOLES_LO: Record<number, [number, number, number][]> = { 0: [[8, -50, 12]], 3: [[-6, -60, 15]] };

export const BAD_TOOTH = { x: 149 + 5 * 86 + 43, y: 720 }; // в координатах 900×1000

export const MouthX: React.FC<{ w: number; wobble?: number; painFrom?: number }> = ({ w, wobble = 0, painFrom }) => {
  const f = useCurrentFrame();
  const sw = 6;
  const tooth = (i: number, row: "up" | "lo") => {
    const x = 149 + i * 86;
    if (row === "up") {
      const len = UP_LEN[i];
      return (
        <g key={`u${i}`} transform={`rotate(${UP_ROT[i]} ${x + 43} 215)`}>
          <rect x={x + 4} y={200} width={78} height={len} rx={18} fill={UP_COL[i]} stroke={INK} strokeWidth={sw} />
          <rect x={x + 8} y={204} width={70} height={20} fill="#A9843E" opacity={0.75} />
          {(HOLES_UP[i] || []).map(([dx, dy, r], k) => (
            <ellipse key={k} cx={x + 43 + dx} cy={200 + dy} rx={r} ry={r * 1.3} fill="#3B2A1E" />
          ))}
        </g>
      );
    }
    const len = LO_LEN[i];
    if (len === 0) return null; // выпавший зуб
    if (i === 5) {
      const wob = Math.sin(f * 0.9) * wobble;
      return (
        <g key={`l${i}`} transform={`rotate(${wob} ${x + 43} 800)`}>
          <rect x={x + 4} y={800 - len} width={78} height={len} rx={18} fill="#3D2B20" stroke={INK} strokeWidth={sw} />
          <path d={`M${x + 50} ${800 - len} L${x + 36} ${800 - len + 45} L${x + 52} ${800 - len + 70} L${x + 40} ${800 - len + 110}`}
            stroke="#8A6A4E" strokeWidth={5} fill="none" />
          <circle cx={x + 28} cy={710} r={11} fill="white" />
          <circle cx={x + 58} cy={710} r={11} fill="white" />
          <circle cx={x + 30} cy={713} r={5} fill={INK} />
          <circle cx={x + 56} cy={713} r={5} fill={INK} />
          <path d={`M${x + 18} 695 L${x + 36} 702 M${x + 68} 695 L${x + 50} 702`} stroke="white" strokeWidth={4} strokeLinecap="round" />
          <path d={`M${x + 24} 748 Q${x + 34} 738 ${x + 43} 748 Q${x + 52} 758 ${x + 62} 748`} stroke="white" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g key={`l${i}`} transform={`rotate(${LO_ROT[i]} ${x + 43} 800)`}>
        <rect x={x + 4} y={800 - len} width={78} height={len} rx={18} fill={LO_COL[i]} stroke={INK} strokeWidth={sw} />
        <rect x={x + 8} y={776} width={70} height={20} fill="#A9843E" opacity={0.75} />
        {(HOLES_LO[i] || []).map(([dx, dy, r], k) => (
          <ellipse key={k} cx={x + 43 + dx} cy={800 + dy} rx={r} ry={r * 1.3} fill="#3B2A1E" />
        ))}
      </g>
    );
  };
  const painP = painFrom !== undefined && f >= painFrom ? ((f - painFrom) % 20) / 20 : -1;
  return (
    <svg width={w} height={(w * 1000) / 900} viewBox="0 0 900 1000" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="mouthIn">
          <ellipse cx={450} cy={500} rx={360} ry={400} />
        </clipPath>
      </defs>
      <ellipse cx={450} cy={500} rx={425} ry={470} fill="#EE8597" stroke={INK} strokeWidth={10} />
      <ellipse cx={450} cy={500} rx={360} ry={400} fill="#5E1626" stroke={INK} strokeWidth={8} />
      <g clipPath="url(#mouthIn)">
        <rect x={60} y={80} width={780} height={150} fill="#E9707F" />
        <rect x={60} y={770} width={780} height={160} fill="#E9707F" />
        <ellipse cx={450} cy={510} rx={235} ry={95} fill="#FF8FA3" stroke={INK} strokeWidth={6} />
        <path d="M450 440 L450 560" stroke="#E46A82" strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => tooth(i, "up"))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => tooth(i, "lo"))}
      </g>
      {painP >= 0 &&
        [0, 0.5].map((o) => {
          const p = (painP + o) % 1;
          return (
            <circle key={o} cx={BAD_TOOTH.x} cy={BAD_TOOTH.y} r={70 + 90 * p} fill="none" stroke="#FF3B30"
              strokeWidth={10 * (1 - p) + 2} opacity={1 - p} />
          );
        })}
    </svg>
  );
};

// ---------- Микроб ----------
export const Germ: React.FC<{ size: number; color: string; chew?: boolean }> = ({ size, color, chew }) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 50 : 38;
    pts.push(`${60 + r * Math.cos(a)} ${60 + r * Math.sin(a)}`);
  }
  const m = chew ? Math.abs(Math.sin(f * 0.6)) : 0.4;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <polygon points={pts.join(" ")} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={47} cy={52} r={10} fill="white" stroke={INK} strokeWidth={3} />
      <circle cx={73} cy={52} r={10} fill="white" stroke={INK} strokeWidth={3} />
      <circle cx={49} cy={54} r={4} fill={INK} />
      <circle cx={71} cy={54} r={4} fill={INK} />
      <path d="M38 40 L54 46 M82 40 L66 46" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={60} cy={78} rx={14} ry={3 + 9 * m} fill="#5E1626" stroke={INK} strokeWidth={3} />
    </svg>
  );
};

// ---------- Большой зуб (для объяснения) ----------
export const BigTooth: React.FC<{ w: number; hole: number }> = ({ w, hole }) => (
  <svg width={w} height={(w * 520) / 460} viewBox="0 0 460 520">
    <path
      d="M60 90 Q60 20 140 20 Q190 20 230 50 Q270 20 320 20 Q400 20 400 90 Q400 200 360 270 L330 470 Q320 505 290 470 L250 330 Q230 310 210 330 L170 470 Q140 505 130 470 L100 270 Q60 200 60 90 Z"
      fill="#F3E9C6"
      stroke={INK}
      strokeWidth={9}
      strokeLinejoin="round"
    />
    <path d="M110 80 Q120 50 160 48" stroke="white" strokeWidth={14} fill="none" strokeLinecap="round" />
    {hole > 0 && (
      <path
        d={`M${230 - 70 * hole} 60 Q230 ${60 + 160 * hole} ${230 + 70 * hole} 60 Z`}
        fill="#3B2A1E"
        stroke={INK}
        strokeWidth={6}
      />
    )}
  </svg>
);

// ---------- Иконки ----------
const box = (children: React.ReactNode, s = 150) => (
  <svg width={s} height={s} viewBox="0 0 150 150">
    {children}
  </svg>
);
export const Icon: React.FC<{ name: string; s?: number }> = ({ name, s = 150 }) => {
  const st = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (name) {
    case "brush":
      return box(<>
        <rect x={20} y={95} width={110} height={22} rx={11} fill="#33B5E5" {...st} transform="rotate(-30 75 106)" />
        <rect x={88} y={30} width={40} height={36} rx={6} fill="white" {...st} transform="rotate(-30 108 48)" />
        {[0, 1, 2].map((i) => <line key={i} x1={92 + i * 12} y1={34 - i * 7} x2={98 + i * 12} y2={22 - i * 7} {...st} strokeWidth={4} />)}
      </>, s);
    case "paste":
      return box(<>
        <path d="M30 50 L110 40 L125 75 L110 110 L30 100 Z" fill="white" {...st} />
        <rect x={110} y={58} width={26} height={34} rx={5} fill="#E8412F" {...st} />
        <text x={70} y={84} textAnchor="middle" fontFamily='"Arial Black"' fontSize={22} fill="#2F7BD9">F</text>
      </>, s);
    case "floss":
      return box(<>
        <rect x={35} y={35} width={80} height={80} rx={20} fill="#7ED6A0" {...st} />
        <path d="M75 75 Q110 40 135 20" fill="none" {...st} strokeWidth={4} stroke="#2B2233" />
        <circle cx={75} cy={75} r={14} fill="white" {...st} />
      </>, s);
    case "doctor":
      return box(<>
        <rect x={25} y={35} width={100} height={90} rx={10} fill="white" {...st} />
        <rect x={25} y={35} width={100} height={26} fill="#E8412F" {...st} />
        <text x={75} y={110} textAnchor="middle" fontFamily='"Arial Black"' fontSize={40} fill={INK}>6</text>
        <text x={75} y={82} textAnchor="middle" fontFamily='"Arial Black"' fontSize={16} fill={INK}>МЕС</text>
      </>, s);
    case "heat":
      return box(<>
        <rect x={30} y={40} width={90} height={90} rx={28} fill="#E8412F" {...st} />
        <rect x={60} y={22} width={30} height={22} rx={5} fill="#B52E22" {...st} />
        {[50, 75, 100].map((x) => <path key={x} d={`M${x} 110 Q${x - 8} 95 ${x} 82 Q${x + 8} 69 ${x} 56`} fill="none" stroke="white" strokeWidth={5} strokeLinecap="round" />)}
      </>, s);
    case "pill":
      return box(<>
        <g transform="rotate(-35 75 75)">
          <rect x={20} y={52} width={110} height={46} rx={23} fill="white" {...st} />
          <path d="M75 52 L97 52 Q130 52 130 75 Q130 98 97 98 L75 98 Z" fill="#F2A33A" {...st} />
        </g>
      </>, s);
    case "bottle":
      return box(<>
        <path d="M60 20 L90 20 L90 50 Q115 65 115 90 L115 130 L35 130 L35 90 Q35 65 60 50 Z" fill="#4CAF6A" {...st} />
        <rect x={55} y={10} width={40} height={16} rx={4} fill="#FFD43B" {...st} />
      </>, s);
    case "clock":
      return box(<>
        <circle cx={75} cy={80} r={52} fill="white" {...st} />
        <path d="M75 80 L75 48 M75 80 L98 92" {...st} />
        <text x={118} y={36} fontFamily='"Arial Black"' fontSize={26} fill="#2F7BD9">z</text>
        <text x={132} y={20} fontFamily='"Arial Black"' fontSize={18} fill="#2F7BD9">z</text>
      </>, s);
    case "tea":
      return box(<>
        <path d="M25 50 L110 50 L102 120 Q100 132 88 132 L47 132 Q35 132 33 120 Z" fill="#FFFFFF" {...st} />
        <path d="M108 66 Q140 66 136 90 Q132 108 104 106" fill="none" {...st} />
        <rect x={30} y={56} width={75} height={16} fill="#B5651D" />
        {[0, 1, 2].map((i) => <rect key={i} x={40 + i * 24} y={14 + (i % 2) * 10} width={20} height={20} fill="white" {...st} strokeWidth={4} />)}
      </>, s);
    case "cig":
      return box(<>
        <g transform="rotate(-20 75 75)">
          <rect x={15} y={66} width={95} height={22} fill="white" {...st} />
          <rect x={110} y={66} width={28} height={22} fill="#F2A33A" {...st} />
          <rect x={10} y={66} width={10} height={22} fill="#E8412F" {...st} strokeWidth={4} />
        </g>
        <path d="M20 50 Q10 35 22 22 Q32 10 22 0" fill="none" stroke="#9AA0A6" strokeWidth={5} strokeLinecap="round" />
      </>, s);
    case "dusty":
      return box(<>
        <rect x={20} y={95} width={110} height={22} rx={11} fill="#33B5E5" {...st} transform="rotate(-30 75 106)" />
        <rect x={88} y={30} width={40} height={36} rx={6} fill="white" {...st} transform="rotate(-30 108 48)" />
        <path d="M10 10 L60 10 M10 10 L10 60 M10 10 L50 50 M25 10 Q20 25 10 25 M40 10 Q32 32 10 40" stroke="#8A8F98" strokeWidth={3} fill="none" />
      </>, s);
    case "candy":
      return box(<>
        <circle cx={75} cy={75} r={34} fill="#FF6FA8" {...st} />
        <path d="M41 75 L12 55 L12 95 Z M109 75 L138 55 L138 95 Z" fill="#FF6FA8" {...st} />
        <path d="M58 55 Q75 75 92 95" stroke="white" strokeWidth={6} fill="none" />
      </>, s);
    case "sugar":
      return box(<>
        <path d="M30 55 L75 35 L120 55 L120 110 L75 130 L30 110 Z" fill="white" {...st} />
        <path d="M30 55 L75 75 L120 55 M75 75 L75 130" fill="none" {...st} />
      </>, s);
    case "sparkle":
      return box(<path d="M75 5 Q85 65 145 75 Q85 85 75 145 Q65 85 5 75 Q65 65 75 5 Z" fill="white" {...st} />, s);
    case "question":
      return box(<>
        <circle cx={75} cy={75} r={62} fill="#FFD43B" {...st} />
        <text x={75} y={105} textAnchor="middle" fontFamily='"Arial Black"' fontSize={90} fill={INK}>?</text>
      </>, s);
    default:
      return null;
  }
};

export const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
