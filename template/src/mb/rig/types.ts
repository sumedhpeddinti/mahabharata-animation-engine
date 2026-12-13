import React from 'react';
import { CharacterDef, Costume } from '../characters/schema';
import { Joints, View } from './skeleton';
import { Expr } from './expressions';

export type Lod = 'full' | 'mid' | 'far' | 'tiny';
export type Part = { z: number; el: React.ReactNode; key: string };
export type DrawCtx = {
  j: Joints; v: View; def: CharacterDef; costume: Costume; ex: Expr;
  mouth: number; blink: boolean; ow: number; lod: Lod; ink: string; uid: string;
  t: number; // seconds (for deterministic secondary motion)
  sway: number; // cloth follow-through driver (-1..1), from gait/velocity
  speed: number; // m/s actor speed (cloth streaming)
};
