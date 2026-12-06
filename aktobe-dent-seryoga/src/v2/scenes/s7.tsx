// Сцена 7 (36–42 с): чего НЕ делать — 4 крестика
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Bg, Captions, INK, ListRow, PunchCard } from "../kit";
import { Icon } from "../chars";

const List: React.FC = () => (
  <AbsoluteFill>
    <Bg color="#FBEFEE" />
    <ListRow from={3} y={330} icon={<Icon name="heat" />} text={"НЕ ГРЕЙ\nЩЁКУ"} ok={false} />
    <ListRow from={30} y={580} icon={<Icon name="pill" />} text={"НЕ КЛАДИ ТАБЛЕТКУ\nНА ДЕСНУ"} ok={false} />
    <ListRow from={57} y={830} icon={<Icon name="bottle" />} text={"НЕ ОТКРЫВАЙ\nБУТЫЛКИ ЗУБАМИ"} ok={false} />
    <ListRow from={84} y={1080} icon={<Icon name="clock" />} text={"НЕ ЖДИ, ЧТО\n«САМО ПРОЙДЁТ»"} ok={false} />
    <Captions chunks={[{ from: 105, text: "БОЛИТ? *СРАЗУ К ВРАЧУ*" }]} y={1400} />
  </AbsoluteFill>
);

export const S7: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={40}>
      <PunchCard text={"ЧЕГО\nНЕ ДЕЛАТЬ"} a={INK} />
    </Sequence>
    <Sequence from={40}>
      <List />
    </Sequence>
  </AbsoluteFill>
);
