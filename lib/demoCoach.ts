import { assessTour, tourTitle } from './rent';
import { BAND_LABEL, money, type CoachKind, type CoachResult, type TourInput } from './types';

/**
 * Labelled DEMO coach: plain words templates over the on-device tour
 * assessment, used until the server backend answers with a live key.
 * General guidance only, not legal advice.
 */
export function demoCoach(kind: CoachKind, input: TourInput, note: string): CoachResult {
  const report = assessTour(input);
  const place = tourTitle(input);
  const topFlags = report.flags.slice(0, 3).map((f) => f.label.toLowerCase()).join(', ');
  let message: string;
  if (kind === 'landlord') {
    message = 'Hello, thank you for the tour of ' + place + '. Before I decide, could you please answer a few questions in writing? '
      + report.questions.slice(0, 5).join(' ')
      + ' My understanding of the cost is ' + money(report.trueMonthly) + ' a month all in, with about '
      + money(report.moveInCost) + ' due before keys. Please correct me if that is wrong.'
      + (note.trim() ? ' One more thing: ' + note.trim() : '');
  } else if (kind === 'negotiate') {
    message = 'For ' + place + ' (' + report.score + ' of 100, ' + BAND_LABEL[report.band].toLowerCase()
      + '), open with the numbers, not feelings: true cost is ' + money(report.trueMonthly)
      + ' a month against ' + money(input.rent) + ' advertised rent. Name the top flags'
      + (topFlags ? ' (' + topFlags + ')' : '') + ' and ask for one concrete trade: a fee waived, '
      + 'repairs finished before move in, a lower deposit, or a rent cut for a longer lease. '
      + 'Get any yes in writing before you sign, and be ready to walk away politely.'
      + (note.trim() ? ' Your note: ' + note.trim() : '');
  } else {
    message = report.verdict + ' '
      + (report.flags.length
        ? 'Flags to settle first: ' + report.flags.slice(0, 4).map((f) => f.label + ' (' + f.severity + ')').join(', ') + '. '
        : 'Nothing flagged yet. Still read the lease at home and verify ownership before paying. ')
      + 'Ask first: ' + report.questions[0]
      + (note.trim() ? ' You added: ' + note.trim() : '');
  }
  return {
    message,
    tips: [
      'True cost beats advertised rent. Compare tours by true monthly and move in cost.',
      'Every repair promise needs to be in writing with a date before you sign.',
      'General guidance only, not legal advice. Verify the lease and deposit rules locally.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, input: TourInput): string {
  const q = question.toLowerCase();
  const report = assessTour(input);
  if (q.includes('deposit')) {
    return 'This tour asks ' + money(input.deposit) + ' deposit against ' + money(input.rent)
      + ' rent. Ask where it is held, the exact return deadline, and what condition earns a full refund. '
      + 'Check your local deposit cap before paying. Move in total here is about ' + money(report.moveInCost) + '.';
  }
  if (q.includes('fee') || q.includes('hidden') || q.includes('cost')) {
    return 'Advertised rent is ' + money(input.rent) + ', but true monthly cost is ' + money(report.trueMonthly)
      + ' once fees, utilities and parking are added. That gap is ' + Math.round(report.feesShare * 100)
      + '% of rent. Ask for every charge itemised in writing.';
  }
  if (q.includes('scam') || q.includes('pressure') || q.includes('sign')) {
    return 'Never pay before reading the full lease at home and verifying the landlord or manager actually controls the unit. '
      + 'Pressure to sign or wire money today is the biggest scam signal there is.';
  }
  if (q.includes('mould') || q.includes('mold') || q.includes('water') || q.includes('stain')) {
    return 'Water stains and musty smells often travel together. Ask what leaked, when it was fixed, and for the repair record. '
      + 'Photograph it with dates, and do not accept a fresh coat of paint as a repair.';
  }
  if (q.includes('negotiat') || q.includes('lower') || q.includes('discount')) {
    return 'Negotiate with the true cost gap and the top flags, and ask for one concrete trade: fee waived, repairs done, '
      + 'deposit lowered, or rent cut for a longer lease. This tour scores ' + report.score + ' of 100, which is your leverage.';
  }
  if (q.includes('commute')) {
    return 'This commute is ' + input.commuteMinutes + ' minutes each way. Price those hours into the rent: '
      + 'a cheaper unit with a long commute can cost more than a pricier one nearby.';
  }
  return 'This tour scores ' + report.score + ' of 100 (' + BAND_LABEL[report.band].toLowerCase()
    + '). ' + report.headline + ' Ask me about deposits, hidden fees, scams, mould, negotiating, or the commute.';
}
