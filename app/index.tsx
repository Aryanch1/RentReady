import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, Field, FloorplanHero, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard, Stepper } from '@/components/ui';
import { ISSUES, POSITIVES, assessTour, tourTitle } from '@/lib/rent';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, money } from '@/lib/types';

export default function TourScreen() {
  const router = useRouter();
  const { input, setInput, toggleIssue, togglePositive, demoActive, clearDemo, loadDemo, saveTour, recordHistory, reuseNote, reuseTick } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const report = useMemo(() => assessTour(input), [input]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const heroCard = (
    <GlassCard>
      <FloorplanHero score={report.score} band={report.band} flagCount={report.flags.length}
        trueMonthly={report.trueMonthly} moveInCost={report.moveInCost} />
      <Text style={styles.headline}>{report.headline}</Text>
      <Text style={styles.body}>{report.verdict}</Text>
      <View style={styles.costRows}>
        <Text style={styles.body}>Effective monthly with deposit and fees spread out: <Text style={styles.strong}>{money(report.effectiveMonthly)}</Text></Text>
        <Text style={styles.body}>Whole lease, deposit included: <Text style={styles.strong}>{money(report.totalLeaseCost)}</Text></Text>
        {report.incomeShare !== null ? (
          <Text style={styles.body}>True cost is <Text style={styles.strong}>{Math.round(report.incomeShare * 100)}%</Text> of the income you entered.</Text>
        ) : null}
      </View>
      <PrimaryButton label="See red flags and questions" onPress={() => {
        recordHistory('Checked ' + tourTitle(input) + ': ' + report.score + ' of 100', 'check', input);
        router.replace('/flags' as never);
      }} />
      <GhostButton label="Save this tour" onPress={() => {
        const saved = saveTour();
        recordHistory('Saved tour ' + saved.placeName, 'setup', input);
        setSavedNote('Saved: ' + saved.placeName + '. Find it under History, in your saved tours.');
      }} />
      {savedNote ? <Text style={styles.savedNote}>{savedNote}</Text> : null}
    </GlassCard>
  );
  const inputsCard = (
    <SheetCard>
      <SectionTitle>The place and the price</SectionTitle>
      <Field label="Place name (optional)" placeholder="Maple Court 2B, the blue house" value={input.placeName}
        onChangeText={(v) => setInput({ placeName: v })} />
      <View style={styles.stepRow}>
        <Stepper label="Rent" value={input.rent} unit="/mo" step={25} min={0} max={20000} format={money}
          onChange={(v) => setInput({ rent: v })} />
        <Stepper label="Monthly fees" value={input.monthlyFees} unit="/mo" step={5} min={0} max={3000} format={money}
          onChange={(v) => setInput({ monthlyFees: v })} />
      </View>
      <View style={styles.stepRow}>
        <Stepper label="Utilities estimate" value={input.utilities} unit="/mo" step={10} min={0} max={3000} format={money}
          onChange={(v) => setInput({ utilities: v })} />
        <Stepper label="Parking" value={input.parking} unit="/mo" step={5} min={0} max={2000} format={money}
          onChange={(v) => setInput({ parking: v })} />
      </View>
      <View style={styles.stepRow}>
        <Stepper label="Deposit" value={input.deposit} unit="once" step={50} min={0} max={40000} format={money}
          onChange={(v) => setInput({ deposit: v })} />
        <Stepper label="Application fee" value={input.applicationFee} unit="once" step={5} min={0} max={2000} format={money}
          onChange={(v) => setInput({ applicationFee: v })} />
      </View>
      <View style={styles.stepRow}>
        <Stepper label="Lease length" value={input.leaseMonths} unit="months" step={1} min={1} max={48}
          onChange={(v) => setInput({ leaseMonths: v })} />
        <Stepper label="Commute one way" value={input.commuteMinutes} unit="min" step={5} min={0} max={240}
          onChange={(v) => setInput({ commuteMinutes: v })} />
      </View>
      <View style={styles.stepRow}>
        <Stepper label="Your monthly income (optional, 0 skips)" value={input.monthlyIncome} unit="/mo" step={100} min={0} max={50000} format={money}
          onChange={(v) => setInput({ monthlyIncome: v })} />
      </View>
      <Text style={styles.groupLabel}>RED FLAGS YOU OBSERVED</Text>
      <View style={styles.chipRow}>
        {ISSUES.map((issue) => (
          <Chip key={issue.id} label={issue.label} icon={issue.icon} danger
            selected={input.issues.includes(issue.id)} onPress={() => toggleIssue(issue.id)} />
        ))}
      </View>
      <Text style={styles.groupLabel}>POSITIVES YOU OBSERVED</Text>
      <View style={styles.chipRow}>
        {POSITIVES.map((positive) => (
          <Chip key={positive.id} label={positive.label} icon={positive.icon}
            selected={input.positives.includes(positive.id)} onPress={() => togglePositive(positive.id)} />
        ))}
      </View>
    </SheetCard>
  );
  return (
    <Screen eyebrow="RENTREADY · APARTMENT TOUR" title="Tour it. Score it. Then decide."
      sub="Enter rent, fees, deposit, lease and commute, tap what you actually saw on the tour, and RentReady stamps a 0 to 100 tour score with true monthly cost, move in cost, red flags and landlord questions."
      refreshing={refreshing} onRefresh={refresh}>
      {demoActive ? (
        <Rise index={0}>
          <GlassCard>
            <Badge label="DEMO TOUR" />
            <Text style={styles.body}>This is a seeded demo tour so you can see RentReady work: Maple Court 2B at $1,650 rent with $145 fees, a two month deposit, water stains, weak locks, a loud street and poor light. Change anything, or clear it and start your own tour.</Text>
            <GhostButton label="Clear demo, start my tour" onPress={clearDemo} />
          </GlassCard>
        </Rise>
      ) : (
        <Rise index={0}>
          <GhostButton label="Load the demo tour" onPress={loadDemo} />
        </Rise>
      )}
      {reuseNote ? <Text key={reuseTick} style={styles.savedNote}>Loaded: {reuseNote}. The floorplan below shows it.</Text> : null}
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.pane}>{heroCard}</View>
          <View style={styles.pane}>{inputsCard}</View>
        </View>
      ) : (<><Rise index={1}>{heroCard}</Rise><Rise index={2}>{inputsCard}</Rise></>)}
      <Rise index={3}>
        <GlassCard>
          <SectionTitle>Why this score</SectionTitle>
          {report.factors.map((f, i) => (
            <View key={f.label + i} style={styles.factorRow}>
              <Text style={[styles.body, { flex: 1 }]}>{f.label}</Text>
              <Text style={[styles.factorPoints, { color: f.points < 0 ? palette.emberDeep : palette.ok }]}>
                {f.points > 0 ? '+' : ''}{f.points}
              </Text>
            </View>
          ))}
          <Text style={styles.caption}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  headline: { ...type.subtitle, color: palette.ink, textAlign: 'center' },
  body: { ...type.body, color: palette.body },
  strong: { fontWeight: '800', color: palette.ink },
  costRows: { gap: 4 },
  caption: { ...type.caption, color: palette.inkLight, lineHeight: 17 },
  savedNote: { ...type.bodyStrong, color: palette.emberDeep },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  groupLabel: { ...type.label, color: palette.emberDeep, marginTop: 8 },
  stepRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  twoPane: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  pane: { flex: 1 },
  factorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 },
  factorPoints: { fontFamily: 'Archivo_800ExtraBold', fontSize: 16 },
});
