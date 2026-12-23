import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { assessTour } from '@/lib/rent';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { dateLabel, money, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { savedTours, history, loadTour, deleteTour, reuseHistory, clearHistory } = useApp();
  const [note, setNote] = useState<string | null>(null);
  return (
    <Screen eyebrow="RENTREADY · HISTORY" title="Saved tours and history"
      sub="Selections start fresh every visit. Saved tours and past checks stay here for one tap reuse, so you can compare places side by side.">
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <Rise index={0}>
        <GlassCard>
          <SectionTitle>Saved tours</SectionTitle>
          {savedTours.length === 0 ? (
            <Text style={styles.body}>No saved tours yet. Score a place on the Tour screen and tap Save this tour.</Text>
          ) : savedTours.map((tour) => {
            const report = assessTour(tour);
            return (
              <View key={tour.id} style={styles.row}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name}>{tour.placeName}</Text>
                  <Text style={styles.body}>
                    {report.score} of 100 · true monthly {money(report.trueMonthly)} · move in {money(report.moveInCost)} · {report.flags.length} flags · saved {dateLabel(tour.savedAt)}
                  </Text>
                  <BandPill band={report.band} />
                </View>
                <View style={styles.actions}>
                  <Pressable accessibilityRole="button" style={styles.smallBtn}
                    onPress={() => { loadTour(tour, tour.placeName); router.replace('/' as never); }}>
                    <Text style={styles.smallBtnText}>Use</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" style={styles.smallBtn}
                    onPress={() => { deleteTour(tour.id); setNote('Deleted saved tour: ' + tour.placeName + '.'); }}>
                    <Text style={[styles.smallBtnText, { color: palette.error }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <GlassCard>
          <SectionTitle>Past checks</SectionTitle>
          {history.length === 0 ? (
            <Text style={styles.body}>No history yet. Tour checks, saved tours and coach drafts will appear here.</Text>
          ) : history.map((entry) => (
            <Pressable key={entry.id} accessibilityRole="button" style={styles.histRow}
              onPress={() => {
                if (reuseHistory(entry)) { setNote('Reused: ' + entry.title + '. Opening the tour.'); router.replace('/' as never); }
                else setNote('That entry has no tour to reload.');
              }}>
              <Text style={[styles.body, { flex: 1 }]}>{entry.title}</Text>
              <Text style={styles.histTime}>{dateLabel(entry.at)} {timeLabel(entry.at)}</Text>
            </Pressable>
          ))}
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  note: { ...type.bodyStrong, color: palette.emberDeep },
  body: { ...type.body, color: palette.body },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: palette.line },
  name: { ...type.bodyStrong, color: palette.ink },
  actions: { gap: 8, justifyContent: 'center' },
  smallBtn: { minHeight: 44, minWidth: 72, borderRadius: 10, borderWidth: 1.5, borderColor: palette.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, backgroundColor: palette.surface },
  smallBtnText: { fontWeight: '700', fontSize: 14, color: palette.deep },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderTopWidth: 1, borderTopColor: palette.line },
  histTime: { ...type.caption, color: palette.inkLight },
});
