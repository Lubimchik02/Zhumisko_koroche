// Сцена 6 (27–36 с): как сохранить зубы — 4 галочки, последняя — осмотр в aktobe_dent
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Bg, Captions, ListRow, PunchCard, TEAL, TEAL_L } from "../kit";
import { Icon } from "../chars";

const List: React.FC = () => (
  <AbsoluteFill>
    <Bg color={TEAL_L} />
    <ListRow from={4} y={330} icon={<Icon name="brush" />} text={"2 РАЗА В ДЕНЬ\nПО 2 МИНУТЫ"} ok />
    <ListRow from={44} y={580} icon={<Icon name="paste" />} text={"ПАСТА\nСО ФТОРОМ"} ok />
    <ListRow from={84} y={830} icon={<Icon name="floss" />} text={"ЗУБНАЯ НИТЬ\nПЕРЕД СНОМ"} ok />
    <ListRow from={124} y={1080} icon={<Icon name="doctor" />} text={"ОСМОТР В AKTOBE_DENT\nРАЗ В ПОЛГОДА"} ok />
    <Captions chunks={[{ from: 124, text: "РАЗ В *ПОЛГОДА*" }]} y={1400} />
  </AbsoluteFill>
);

export const S6: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={45}>
      <PunchCard text={"КАК СОХРАНИТЬ\nЗУБЫ"} a={TEAL} />
    </Sequence>
    <Sequence from={45}>
      <List />
    </Sequence>
  </AbsoluteFill>
);
