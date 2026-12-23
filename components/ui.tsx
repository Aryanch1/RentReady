import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { RentMark } from '@/lib/icons';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import { BAND_LABEL, money, type TourBand } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** Paper sheet resting on a blueprint under-sheet, offset like a drawing stack. */
export function SheetCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={styles.sheetWrap}>
      <View style={styles.sheetUnder} />
      <View style={[styles.sheetCard, shadows.float, style]}>{children}</View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'ember' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'ember' | 'coral' | 'teal' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'teal' ? [palette.deep, palette.deepDark] as const : [palette.ember, palette.emberDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress, danger }: { label: string; icon?: string; selected: boolean; onPress: () => void; danger?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const selectedStyle = danger ? styles.chipDanger : styles.chipSelected;
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.1, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? selectedStyle : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.deep} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange, format }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.deep} />
        </Pressable>
        <Text style={styles.stepValue}>{format ? format(value) : value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.deep} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const BAND_STYLE: Record<TourBand, { bg: string; fg: string; icon: string }> = {
  strong: { bg: palette.okSoft, fg: palette.ok, icon: 'key' },
  promising: { bg: palette.claySoft, fg: palette.deep, icon: 'home' },
  caution: { bg: palette.amberSoft, fg: palette.amberDeep, icon: 'flag-outline' },
  walkaway: { bg: palette.errorSoft, fg: palette.error, icon: 'flag' },
};
export function BandPill({ band }: { band: TourBand }) {
  const s = BAND_STYLE[band];
  return (
    <View style={[styles.bandPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.bandText, { color: s.fg }]}>{BAND_LABEL[band]}</Text>
    </View>
  );
}
export function bandColor(band: TourBand): string {
  return band === 'walkaway' ? palette.error : band === 'caution' ? palette.amber
    : band === 'promising' ? palette.clay : palette.ok;
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Blueprint floorplan hero: grid paper, room blocks with door swings,
 * red flag pins for observed issues, and a rotated coral score stamp.
 * No photo, no dial.
 */
export function FloorplanHero({ score, band, flagCount, trueMonthly, moveInCost }: {
  score: number; band: TourBand; flagCount: number; trueMonthly: number; moveInCost: number;
}) {
  const color = bandColor(band);
  const sway = useSharedValue(0);
  useEffect(() => { sway.value = withRepeat(withTiming(1, { duration: 2600 }), -1, true); }, [sway]);
  const stamp = useAnimatedStyle(() => ({ transform: [{ rotate: '-7deg' }, { scale: 1 + sway.value * 0.03 }] }));
  const pins = Array.from({ length: Math.min(6, flagCount) }, (_, i) => i);
  const pinPos: [number, number][] = [[70, 52], [196, 40], [258, 84], [96, 128], [214, 132], [150, 88]];
  const gridX = Array.from({ length: 16 }, (_, i) => 20 + i * 20);
  const gridY = Array.from({ length: 9 }, (_, i) => 10 + i * 20);
  return (
    <View style={styles.planWrap}>
      <Svg width={320} height={190} viewBox="0 0 320 190">
        <Rect x={4} y={4} width={312} height={182} rx={10} fill={palette.blueprint} />
        {gridX.map((x) => <Line key={'x' + x} x1={x} y1={8} x2={x} y2={182} stroke={palette.gridLine} strokeWidth={1} />)}
        {gridY.map((y) => <Line key={'y' + y} x1={8} y1={y} x2={312} y2={y} stroke={palette.gridLine} strokeWidth={1} />)}
        <Rect x={24} y={22} width={128} height={82} fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" strokeWidth={3} />
        <Rect x={152} y={22} width={84} height={56} fill="none" stroke={palette.ice} strokeWidth={3} />
        <Rect x={236} y={22} width={60} height={82} fill="none" stroke="#FFFFFF" strokeWidth={3} />
        <Rect x={24} y={104} width={76} height={62} fill="none" stroke={palette.ice} strokeWidth={3} />
        <Rect x={100} y={104} width={136} height={62} fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" strokeWidth={3} />
        <Rect x={236} y={104} width={60} height={62} fill="none" stroke={palette.ice} strokeWidth={3} />
        <Path d="M152 104 A34 34 0 0 1 186 138" stroke="#FFFFFF" strokeWidth={2} fill="none" />
        <Path d="M100 104 A28 28 0 0 0 72 132" stroke={palette.ice} strokeWidth={2} fill="none" />
        <Rect x={160} y={30} width={34} height={16} rx={3} fill="none" stroke="#FFFFFF" strokeWidth={2} />
        <Circle cx={266} cy={52} r={11} fill="none" stroke="#FFFFFF" strokeWidth={2} />
        {pins.map((i) => (
          <React.Fragment key={i}>
            <Line x1={pinPos[i][0]} y1={pinPos[i][1]} x2={pinPos[i][0]} y2={pinPos[i][1] - 16} stroke={palette.coral} strokeWidth={3} strokeLinecap="round" />
            <Path d={`M${pinPos[i][0]} ${pinPos[i][1] - 16} L${pinPos[i][0] + 14} ${pinPos[i][1] - 11} L${pinPos[i][0]} ${pinPos[i][1] - 6} Z`} fill={palette.coral} />
          </React.Fragment>
        ))}
      </Svg>
      <Animated.View style={[styles.stamp, stamp, { borderColor: color }]}>
        <Text style={[styles.stampLabel, { color }]}>TOUR SCORE</Text>
        <Text style={[styles.stampNumber, { color }]}>{score}<Text style={styles.stampOf}> / 100</Text></Text>
        <Text style={[styles.stampBand, { color }]}>{BAND_LABEL[band].toUpperCase()}</Text>
      </Animated.View>
      <View style={styles.costRow}>
        <View style={styles.costCell}>
          <Text style={styles.costLabel}>TRUE MONTHLY</Text>
          <Text style={styles.costValue}>{money(trueMonthly)}</Text>
        </View>
        <View style={styles.costCell}>
          <Text style={styles.costLabel}>MOVE IN COST</Text>
          <Text style={styles.costValue}>{money(moveInCost)}</Text>
        </View>
        <View style={styles.costCell}>
          <Text style={styles.costLabel}>RED FLAGS</Text>
          <Text style={[styles.costValue, { color: flagCount ? palette.emberDeep : palette.ok }]}>{flagCount}</Text>
        </View>
      </View>
    </View>
  );
}
/**
 * Custom refresh motif: a key turning in its lock, charging as it
 * refreshes. On web the header button triggers it; native pull uses
 * RefreshControl with the same coral tint.
 */
export function KeyRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
    else t.value = withSpring(0.2, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const key = useAnimatedStyle(() => ({
    transform: [{ rotate: (-30 + t.value * 90) + 'deg' }, { scale: 0.92 + t.value * 0.16 }],
    opacity: 0.65 + t.value * 0.35,
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh tour check" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={key}>
          <Ionicons name="key" size={24} color={palette.ember} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Tour', icon: 'home' },
  { href: '/flags', label: 'Flags', icon: 'flag' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles' },
  { href: '/history', label: 'History', icon: 'time' },
  { href: '/settings', label: 'Settings', icon: 'settings-outline' },
];
function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href === '/' && pathname === '/index');
}
/** Flat labeled bottom bar for phones. Not a floating pill. */
export function BottomBar() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={styles.dockTab}>
            <View style={[styles.dockIcon, active ? styles.dockIconActive : null]}>
              <Ionicons name={t.icon as never} size={20} color={active ? '#FFFFFF' : palette.inkSoft} />
            </View>
            <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Blueprint left rail for wide screens (tablet, foldable open, desktop). */
export function LeftRail() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.rail, { paddingTop: insets.top + 20, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <RentMark size={52} fill={0.7} />
      <Text style={styles.railName}>RentReady</Text>
      <Text style={styles.railSub}>TOUR CHECKER</Text>
      <View style={styles.railTabs}>
        {TABS.map((t) => {
          const active = isActive(pathname, t.href);
          return (
            <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
              onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
              style={[styles.railTab, active ? styles.railTabActive : null]}>
              <Ionicons name={t.icon as never} size={20} color={active ? '#FFFFFF' : palette.ice} />
              <Text style={[styles.railText, active ? styles.railTextActive : null]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.railFoot}>True cost, red flags,{'\n'}landlord questions.</Text>
    </View>
  );
}
/** Paper screen: left rail on wide, flat bottom bar on phone, header, scroll body. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  const main = (
    <View style={{ flex: 1 }}>
      <View style={[styles.header, { paddingTop: r.rail ? 22 : insets.top + 14, paddingHorizontal: r.pad }]}>
        <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
          <View style={styles.headerRow}>
            {r.rail ? null : <RentMark size={46} fill={0.7} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={[r.display, styles.headerTitle]}>{title}</Text>
            </View>
            {onRefresh ? <KeyRefresh active={!!refreshing} onPress={onRefresh} /> : null}
          </View>
          {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.ember} colors={[palette.ember, palette.deep]} /> : undefined}>
        <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
      </ScrollView>
      {hideTabs || r.rail ? null : <BottomBar />}
    </View>
  );
  return (
    <LinearGradient colors={['#F4F7FB', '#E3EDF8', '#EEF4FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {!hideTabs && r.rail ? <LeftRail /> : null}
        {main}
      </View>
    </LinearGradient>
  );
}
export function ScreenShell({ children }: { children: React.ReactNode }) {
  const r = useResponsive();
  return (
    <LinearGradient colors={['#F4F7FB', '#E3EDF8', '#EEF4FA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {r.rail ? <LeftRail /> : null}
        <View style={{ flex: 1 }}>
          {children}
          {r.rail ? null : <BottomBar />}
        </View>
      </View>
    </LinearGradient>
  );
}
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>RENTREADY</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.emberDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 620 },
  body: { paddingTop: 14 },
  dock: { flexDirection: 'row', backgroundColor: palette.glassStrong, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 8, paddingHorizontal: 8 },
  dockTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 },
  dockIcon: { width: 44, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dockIconActive: { backgroundColor: palette.deep },
  dockText: { fontSize: 12, fontWeight: '700', color: palette.inkSoft },
  dockTextActive: { color: palette.deep },
  rail: { width: 196, backgroundColor: palette.blueprint, paddingHorizontal: 18, gap: 6 },
  railName: { fontFamily: font.display, fontSize: 21, color: '#FFFFFF', marginTop: 8 },
  railSub: { ...type.label, color: palette.ice },
  railTabs: { marginTop: 22, gap: 6, flex: 1 },
  railTab: { flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 50, borderRadius: 12, paddingHorizontal: 13 },
  railTabActive: { backgroundColor: palette.ember },
  railText: { fontWeight: '700', fontSize: 15, color: palette.iceSoft },
  railTextActive: { color: '#FFFFFF' },
  railFoot: { ...type.caption, color: palette.ice, lineHeight: 17 },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  glassInner: { padding: 20, gap: 10 },
  sheetWrap: { position: 'relative' },
  sheetUnder: { position: 'absolute', left: 10, right: 10, bottom: -8, top: 14, borderRadius: radii.card, backgroundColor: palette.claySoft, opacity: 0.95 },
  sheetCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 10 },
  primaryButton: { minHeight: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.deep },
  chip: { minHeight: 46, borderRadius: 10, paddingHorizontal: 14, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.deep, borderColor: palette.deep },
  chipDanger: { backgroundColor: palette.ember, borderColor: palette.emberDeep },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.deep },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 150 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 10, backgroundColor: palette.claySoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: font.display, fontSize: 20, color: palette.ink },
  stepUnit: { fontFamily: font.bold, fontSize: 12, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.amberSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.deepDark },
  bandPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  bandText: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0.4 },
  planWrap: { alignItems: 'center', gap: 10, position: 'relative' },
  stamp: { position: 'absolute', top: 108, right: 6, borderWidth: 3, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 7, alignItems: 'center', backgroundColor: 'rgba(244,247,251,0.92)' },
  stampLabel: { ...type.label, fontSize: 10 },
  stampNumber: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.5 },
  stampOf: { fontSize: 14, color: palette.inkSoft },
  stampBand: { fontFamily: font.bold, fontSize: 12, letterSpacing: 1.4 },
  costRow: { flexDirection: 'row', gap: 10, width: '100%' },
  costCell: { flex: 1, backgroundColor: palette.surfaceSoft, borderWidth: 1, borderColor: palette.line, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center', gap: 2 },
  costLabel: { ...type.label, fontSize: 10, color: palette.inkLight, textAlign: 'center' },
  costValue: { fontFamily: font.display, fontSize: 20, color: palette.ink },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 46, height: 46, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.ember },
});
