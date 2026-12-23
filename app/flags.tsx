import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { assessTour, tourTitle, type Severity } from '@/lib/rent';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER, money } from '@/lib/types';

const SEVERITY_STYLE: Record<Severity, { bg: string; fg: string }> = {
  critical: { bg: palette.errorSoft, fg: palette.error },
  high: { bg: palette.emberSoft, fg: palette.emberDeep },
  medium: { bg: palette.amberSoft, fg: palette.amberDeep },
  low: { bg: palette.claySoft, fg: palette.deep },
};
export default function FlagsScreen() {
  const router = useRouter();
  const { input, checked, toggleChecked } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const report = useMemo(() => assessTour(input), [input]);
  const asked = report.questions.filter((q) => checked.includes(q)).length;
  const checklist = (title: string, items: string[], index: number) => (
    <Rise index={index}>
      <SheetCard>
        <SectionTitle>{title}</SectionTitle>
        {items.map((item) => {
          const done = checked.includes(item);
          return (
            <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: done }}
              onPress={() => toggleChecked(item)} style={styles.checkRow}>
              <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={26}
                color={done ? palette.ok : palette.inkLight} />
              <Text style={[styles.body, { flex: 1 }, done ? styles.doneText : null]}>{item}</Text>
            </Pressable>
          );
        })}
      </SheetCard>
    </Rise>
  );
  return (
    <Screen eyebrow="RENTREADY · FLAGS AND QUESTIONS" title={'Flags: ' + tourTitle(input)}
      sub="Every red flag with its severity, the exact questions to ask the landlord, and checklists for before signing, a second visit, and move in day. Tick questions off as you ask them."
      refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); }}>
      <Rise index={0}>
        <GlassCard>
          <View style={styles.scoreRow}>
            <Text style={styles.score}>{report.score}<Text style={styles.scoreOf}> of 100</Text></Text>
            <BandPill band={report.band} />
          </View>
          <Text style={styles.headline}>{report.headline}</Text>
          <Text style={styles.body}>
            True monthly {money(report.trueMonthly)} · effective {money(report.effectiveMonthly)} · move in {money(report.moveInCost)} · whole lease {money(report.totalLeaseCost)}
          </Text>
          <Text style={styles.progress}>{asked} of {report.questions.length} landlord questions asked</Text>
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <SheetCard>
          <SectionTitle>Red flags by severity</SectionTitle>
          {report.flags.length === 0 ? (
            <Text style={styles.body}>No red flags from what you entered. Still read the lease at home, verify ownership, and visit once at night before signing.</Text>
          ) : report.flags.map((flag) => (
            <View key={flag.id} style={styles.flagRow}>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={styles.flagHead}>
                  <Ionicons name="flag" size={16} color={SEVERITY_STYLE[flag.severity].fg} />
                  <Text style={styles.flagLabel}>{flag.label}</Text>
                  <View style={[styles.sevPill, { backgroundColor: SEVERITY_STYLE[flag.severity].bg }]}>
                    <Text style={[styles.sevText, { color: SEVERITY_STYLE[flag.severity].fg }]}>{flag.severity.toUpperCase()} · -{flag.points}</Text>
                  </View>
                </View>
                <Text style={styles.body}>{flag.detail}</Text>
              </View>
            </View>
          ))}
        </SheetCard>
      </Rise>
      <Rise index={2}>
        <SheetCard>
          <SectionTitle>Questions to ask the landlord</SectionTitle>
          {report.questions.map((q) => {
            const done = checked.includes(q);
            return (
              <Pressable key={q} accessibilityRole="checkbox" accessibilityState={{ checked: done }}
                onPress={() => toggleChecked(q)} style={styles.checkRow}>
                <Ionicons name={done ? 'checkmark-circle' : 'help-circle-outline'} size={26}
                  color={done ? palette.ok : palette.ember} />
                <Text style={[styles.body, { flex: 1 }, done ? styles.doneText : null]}>{q}</Text>
              </Pressable>
            );
          })}
        </SheetCard>
      </Rise>
      {checklist('Before signing', report.beforeSigning, 3)}
      {checklist('Second visit checks', report.revisit, 4)}
      {checklist('Move in day', report.moveInDay, 5)}
      <Rise index={6}>
        <GlassCard>
          <PrimaryButton label="Ask the coach in plain words" onPress={() => router.replace('/coach' as never)} />
          <GhostButton label="Back to the tour" onPress={() => router.replace('/' as never)} />
          <Text style={styles.caption}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
  score: { fontFamily: 'Archivo_800ExtraBold', fontSize: 44, lineHeight: 48, color: palette.ink },
  scoreOf: { fontSize: 15, color: palette.inkSoft },
  headline: { ...type.subtitle, color: palette.ink },
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkLight, lineHeight: 17 },
  progress: { ...type.bodyStrong, color: palette.emberDeep },
  flagRow: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: palette.line },
  flagHead: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  flagLabel: { ...type.bodyStrong, color: palette.ink },
  sevPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  sevText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 4 },
  doneText: { textDecorationLine: 'line-through', color: palette.inkLight },
});
