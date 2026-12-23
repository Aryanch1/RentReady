import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const FAQS: [string, string][] = [
  ['How is the tour score worked out?', 'It starts at 100 and subtracts the red flags you tap, hidden monthly costs, a heavy deposit, a long commute and affordability strain, then adds back a capped bonus for positives. Every factor is shown on the Tour screen. It is a transparent estimate, not an inspection.'],
  ['What do the bands mean?', 'Strong means verify the paperwork and move. Promising means good bones with questions to answer first. Caution means the flags decide it. Walk away means do not sign unless the big flags are fixed in writing.'],
  ['What is true monthly cost?', 'Rent plus monthly fees, utilities and parking. Effective monthly also spreads the deposit and application fee across the lease, so tours with different deposits compare fairly. Move in cost is deposit plus first true month plus application fee.'],
  ['Which fees should I ask about?', 'Amenity, trash, pest control, package room, parking, pet rent, admin and utility billing fees are the usual surprises. Ask for every monthly and one time charge itemised in writing, and which can rise during the lease.'],
  ['How much deposit is normal?', 'It varies by place and local law often caps it. A deposit over one and a half months of rent deserves a question, and over two months deserves a check of your local cap before you pay anything.'],
  ['What are scam signals?', 'Pressure to sign or pay today, a landlord who cannot show the unit or prove ownership, prices far below similar places, and payment by wire or gift cards. Read the lease at home and verify ownership first.'],
  ['What should I photograph?', 'Water stains, cracks, damage, meter readings and every room on move in day, with dates. Send copies to the landlord so the deposit conversation later has evidence.'],
];
export default function HelpScreen() {
  return (
    <Screen eyebrow="RENTREADY · HELP" title="Help and renting basics" sub={DEMO_NOTE}>
      {FAQS.map(([q, a], i) => (
        <Rise key={q} index={i}>
          <GlassCard>
            <SectionTitle>{q}</SectionTitle>
            <Text style={styles.body}>{a}</Text>
          </GlassCard>
        </Rise>
      ))}
      <Rise index={FAQS.length}>
        <GlassCard>
          <SectionTitle>Important</SectionTitle>
          <Text style={styles.body}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
