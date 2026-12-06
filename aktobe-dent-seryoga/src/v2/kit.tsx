import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Минималистичный стиль для аккаунта стоматологии
export const FONT = '"Arial Black", "Segoe UI Black", Arial, sans-serif';
export const INK = "#2B2233";
export const TEAL = "#14A3A0";
export const TEAL_L = "#E3F4F3";
export const BG = "#F5F8F8";
export const RED = "#E5534B";
export const YELLOW = TEAL; // акцентный цвет субтитров
export const BRAND = "AKTOBE_DENT";
export const HANDLE = "@aktobe_dent";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// мягкое появление без отскока
export const usePop = (start: number, damping = 200, stiffness = 120) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - start, fps, config: { damping, stiffness } });
};

export const Bg: React.FC<{ color?: string }> = ({ color = BG }) => <AbsoluteFill style={{ background: color }} />;

// Обычный жирный текст (без толстой обводки)
export const Outline: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  stroke?: string;
  sw?: number;
  style?: React.CSSProperties;
}> = ({ children, size, color = INK, style }) => (
  <span
    style={{
      fontFamily: FONT,
      fontSize: size,
      color,
      lineHeight: 1.1,
      textTransform: "uppercase",
      whiteSpace: "pre-line",
      ...style,
    }}
  >
    {children}
  </span>
);

// Субтитры в белой плашке, *слово* — бирюзовое
export type Chunk = { from: number; text: string };
export const Captions: React.FC<{ chunks: Chunk[]; y?: number; size?: number }> = ({
  chunks,
  y = 1330,
  size = 64,
}) => {
  const f = useCurrentFrame();
  let idx = -1;
  chunks.forEach((c, i) => {
    if (c.from <= f) idx = i;
  });
  if (idx < 0) return null;
  const c = chunks[idx];
  const op = interpolate(f - c.from, [0, 5], [0, 1], clamp);
  const words = c.text.split(" ");
  return (
    <div style={{ position: "absolute", top: y, left: 80, right: 80, textAlign: "center", opacity: op }}>
      <div
        style={{
          display: "inline-block",
          boxSizing: "border-box",
          background: "white",
          borderRadius: 28,
          padding: "14px 34px 18px",
          boxShadow: "0 8px 24px rgba(43,34,51,0.12)",
          maxWidth: 920,
          textAlign: "center",
        }}
      >
        {words.map((w, i) => {
          const hl = w.startsWith("*") && w.endsWith("*");
          return (
            <Outline key={i} size={size} color={hl ? TEAL : INK} style={{ marginRight: i < words.length - 1 ? 18 : 0 }}>
              {w.replace(/\*/g, "")}
            </Outline>
          );
        })}
      </div>
    </div>
  );
};

// Плашка-ярлык сверху (ровная, без наклона)
export const Tag: React.FC<{
  text: string;
  from: number;
  bg?: string;
  color?: string;
  y?: number;
  rotate?: number;
  size?: number;
  until?: number;
}> = ({ text, from, bg = TEAL, color = "white", y = 290, size = 56, until }) => {
  const f = useCurrentFrame();
  if (f < from || (until !== undefined && f >= until)) return null;
  const op = interpolate(f - from, [0, 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: y, width: "100%", display: "flex", justifyContent: "center", opacity: op }}>
      <div style={{ background: bg, borderRadius: 999, padding: "14px 40px 16px" }}>
        <Outline size={size} color={color}>
          {text}
        </Outline>
      </div>
    </div>
  );
};

// Карточка-заголовок: однотонный фон, мягкое появление
export const PunchCard: React.FC<{ text: string; a: string; b?: string; icon?: React.ReactNode; size?: number }> = ({
  text,
  a,
  icon,
  size = 120,
}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 10], [0, 1], clamp);
  const y = interpolate(f, [0, 12], [40, 0], clamp);
  return (
    <AbsoluteFill style={{ background: a }}>
      <AbsoluteFill
        style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", opacity: op, transform: `translateY(${y}px)` }}
      >
        {icon && <div style={{ marginBottom: 40 }}>{icon}</div>}
        <div style={{ textAlign: "center", padding: "0 80px" }}>
          <Outline size={size} color="white">
            {text}
          </Outline>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Строка списка: иконка + текст + ✓ / ✗
export const ListRow: React.FC<{
  from: number;
  y: number;
  icon: React.ReactNode;
  text: string;
  ok: boolean;
}> = ({ from, y, icon, text, ok }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const op = interpolate(f - from, [0, 8], [0, 1], clamp);
  const dy = interpolate(f - from, [0, 10], [30, 0], clamp);
  const bop = interpolate(f - from, [6, 12], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 70,
        right: 70,
        height: 200,
        display: "flex",
        alignItems: "center",
        background: "white",
        borderRadius: 36,
        boxShadow: "0 10px 30px rgba(43,34,51,0.10)",
        opacity: op,
        transform: `translateY(${dy}px)`,
      }}
    >
      <div style={{ width: 200, height: 200, display: "flex", justifyContent: "center", alignItems: "center" }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <span style={{ fontFamily: FONT, fontSize: 48, color: INK, lineHeight: 1.08, whiteSpace: "pre-line" }}>{text}</span>
      </div>
      <div
        style={{
          width: 110,
          height: 110,
          marginRight: 36,
          borderRadius: 55,
          background: ok ? TEAL : RED,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          opacity: bop,
        }}
      >
        <svg width={64} height={64} viewBox="0 0 80 80">
          {ok ? (
            <path d="M14 42 L33 60 L66 20" stroke="white" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M18 18 L62 62 M62 18 L18 62" stroke="white" strokeWidth={13} strokeLinecap="round" />
          )}
        </svg>
      </div>
    </div>
  );
};

// Настоящий логотип клиники (круглый, вырезан из аватарки Instagram)
export const Logo: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile("logo.png")} style={{ width: size, height: size, borderRadius: "50%", ...style }} />
);

// Плашка бренда клиники
export const BrandPill: React.FC<{ size?: number; dark?: boolean }> = ({ size = 56, dark }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 18,
      background: dark ? INK : "white",
      borderRadius: 999,
      padding: `${size * 0.28}px ${size * 0.7}px`,
      boxShadow: "0 8px 24px rgba(43,34,51,0.12)",
    }}
  >
    <Logo size={size * 1.3} />
    <span style={{ fontFamily: FONT, fontSize: size, color: dark ? "white" : INK }}>{HANDLE}</span>
  </div>
);
