import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * RentReady mark: a blueprint floorplan tile, room blocks outlined in
 * paper white on blueprint navy, with one coral red flag stamp dot.
 * Fill 0..1 raises the coral flag block.
 */
export function RentMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const flagH = 6 + fill * 10;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={12} fill={palette.blueprint} />
      <Rect x={10} y={12} width={26} height={22} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
      <Rect x={36} y={12} width={18} height={14} fill="none" stroke={palette.ice} strokeWidth={2.5} />
      <Rect x={10} y={34} width={16} height={18} fill="none" stroke={palette.ice} strokeWidth={2.5} />
      <Rect x={26} y={34} width={28} height={18} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
      <Path d="M36 34 A10 10 0 0 1 46 44" stroke="#FFFFFF" strokeWidth={2} fill="none" />
      <Rect x={42} y={52 - flagH} width={8} height={flagH} rx={2} fill={palette.coral} />
      <Circle cx={16} cy={18} r={2.4} fill={palette.coral} />
    </Svg>
  );
}
export const WarmMark = RentMark;
export const LoopMark = RentMark;
export const StepMark = RentMark;
