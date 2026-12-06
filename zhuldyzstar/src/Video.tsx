import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Background, HeroStar} from './ui';
import {Hook} from './scenes/s1-hook';
import {Oqu} from './scenes/s2-oqu';
import {Jazu} from './scenes/s3-jazu';
import {MathScene} from './scenes/s4-math';
import {Logic} from './scenes/s5-logic';
import {Til} from './scenes/s6-til';
import {Clubs} from './scenes/s7-clubs';
import {Ready} from './scenes/s8-ready';
import {Cta} from './scenes/s9-cta';

type SceneC = React.FC<{dur: number}>;
const SCENES: [SceneC, number, number][] = [
  [Hook, 0, 75],
  [Oqu, 75, 90],
  [Jazu, 165, 90],
  [MathScene, 255, 90],
  [Logic, 345, 75],
  [Til, 420, 90],
  [Clubs, 510, 90],
  [Ready, 600, 90],
  [Cta, 690, 120],
];

export const TOTAL = 810;

export const Main: React.FC = () => (
  <AbsoluteFill>
    <Background />
    {SCENES.map(([S, from, d], i) => (
      <Sequence key={i} from={from} durationInFrames={d}>
        <S dur={d} />
      </Sequence>
    ))}
    <HeroStar />
  </AbsoluteFill>
);
