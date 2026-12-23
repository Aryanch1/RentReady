import { useWindowDimensions } from 'react-native';
/**
 * RentReady design tokens.
 * Identity: "the blueprint floorplan". Deep blueprint navy on paper,
 * one disciplined coral accent used like a red flag stamp, Archivo
 * ExtraBold display type, squarer stamped corners, left rail on wide
 * screens and a flat labeled bottom bar on phones, floorplan grid hero
 * with room blocks and a rotated score stamp. Deliberately unlike
 * WarmCheck (Fraunces serif, warm amber hearth arch, cream, dock only).
 */
export const palette = {
  deep: '#12355B', deepDark: '#0B2440', creamSoft: '#E3EDF8',
  ember: '#FF5A3C', emberDeep: '#C93A20', emberSoft: '#FFE4DC',
  amber: '#E8A13A', amberDeep: '#9A6410', amberSoft: '#FCEED3',
  clay: '#4A6FA5', claySoft: '#DCE8F5',
  ground: '#F4F7FB', groundDeep: '#E3EDF8',
  surface: '#FFFFFF', surfaceSoft: '#EEF4FA',
  ink: '#12355B', inkSoft: '#3D5A7A', inkLight: '#7C93AC',
  body: '#24466B', muted: '#C9D9EA', line: 'rgba(18, 53, 91, 0.18)',
  ok: '#1E7A46', okSoft: '#DDF2E3', warn: '#9A6410', warnSoft: '#FCEED3',
  error: '#C0392B', errorSoft: '#FDE3E0', success: '#1E7A46', successSoft: '#DDF2E3',
  glass: 'rgba(255, 255, 255, 0.84)', glassStrong: 'rgba(255, 255, 255, 0.96)',
  teal: '#12355B', tealDeep: '#0B2440', tealSoft: '#DCE8F5',
  coral: '#FF5A3C', coralDeep: '#C93A20', coralSoft: '#FFE4DC',
  ice: '#7FB2E0', iceDeep: '#2E5F8F', iceSoft: '#DCE8F5', mintSoft: '#E3EDF8',
  blueprint: '#12355B', paper: '#F4F7FB', gridLine: 'rgba(127, 178, 224, 0.35)',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 8, md: 12, card: 18, sheet: 22, pill: 999, input: 12 } as const;
export const font = { display: 'Archivo_800ExtraBold', displayHeavy: 'Archivo_800ExtraBold', bold: 'Archivo_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 34, lineHeight: 39, letterSpacing: -0.4 },
  displayWide: { fontFamily: font.display, fontSize: 48, lineHeight: 54, letterSpacing: -0.6 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#12355B', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#FF5A3C', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#12355B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; rail: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded, 1024 and 1440 desktop. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, rail: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 24, columns: 3, twoPane: false, rail: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 980, pad: 30, columns: 4, twoPane: true, rail: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 36, columns: 4, twoPane: true, rail: true, display: type.displayWide };
}
