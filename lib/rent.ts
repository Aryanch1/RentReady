import type { IssueId, PositiveId, TourBand, TourInput } from './types';

/**
 * RentReady apartment tour engine (on device, transparent, no runtime
 * imports so Node tests can import it directly). Starts at 100 and
 * subtracts observed red flags, hidden cost burden, deposit weight,
 * commute and affordability strain; adds back a capped bonus for
 * positives. Every factor is returned so the app shows its working.
 * General guidance only, not legal advice and not an inspection.
 */
export interface IssueDef {
  id: IssueId; label: string; icon: string; points: number;
  detail: string; question: string;
}
export const ISSUES: IssueDef[] = [
  { id: 'waterStains', label: 'Water stains', icon: 'water', points: 14, detail: 'Stains or bubbling paint can mean an active leak or past flooding, and mould often follows.', question: 'What caused the water stains, when was the leak fixed, and can I see the repair record?' },
  { id: 'mustySmell', label: 'Musty smell', icon: 'cloud-outline', points: 10, detail: 'A musty smell often means hidden moisture or mould behind walls, under sinks or in carpets.', question: 'Has this unit had mould or moisture problems, and how were they treated?' },
  { id: 'weakLocks', label: 'Weak locks', icon: 'lock-open-outline', points: 13, detail: 'A flimsy door, loose deadbolt or broken window lock is a safety problem, not a cosmetic one.', question: 'Will the locks be rekeyed and the deadbolt and window locks fixed before move in?' },
  { id: 'noHeatControl', label: 'No heat control', icon: 'thermometer-outline', points: 9, detail: 'No thermostat or broken radiators means winter bills and comfort are out of your hands.', question: 'Who controls the heat, what does heating cost in winter, and who pays it?' },
  { id: 'pestSigns', label: 'Pest signs', icon: 'bug-outline', points: 15, detail: 'Droppings, roach casings, traps or bait stations suggest an active pest problem in the building.', question: 'What pest treatment is done, how often, and when was this unit last treated?' },
  { id: 'loudStreet', label: 'Loud street', icon: 'volume-high-outline', points: 7, detail: 'Traffic, bars or a bus stop outside will be loudest exactly when you want to sleep.', question: 'How loud is it at night and on weekends, and are the windows double glazed?' },
  { id: 'poorLight', label: 'Poor light', icon: 'moon-outline', points: 6, detail: 'Dark rooms raise lighting bills and mood costs, and hide dirt and damage on tours.', question: 'Which direction do the windows face, and can I tour again in daylight?' },
  { id: 'lowPressure', label: 'Low water pressure', icon: 'shower-outline', points: 8, detail: 'Weak pressure can mean old pipes, a shared line, or a water heater that will struggle.', question: 'Is the water pressure always like this, and how old is the water heater?' },
  { id: 'crackedWalls', label: 'Cracked walls', icon: 'construct-outline', points: 7, detail: 'Cracks can be settling, or water and structural movement. Either way, get them documented.', question: 'Will cracks be repaired and painted before move in, and noted in the move in photos?' },
  { id: 'brokenAppliances', label: 'Broken appliances', icon: 'warning-outline', points: 10, detail: 'Anything broken on tour day tends to stay broken after you sign unless it is written down.', question: 'Which appliances will be repaired or replaced before move in, in writing?' },
  { id: 'noSmokeAlarm', label: 'No smoke alarm', icon: 'alert-circle-outline', points: 14, detail: 'Missing or expired smoke and carbon monoxide alarms are a serious safety and legal flag.', question: 'Will working smoke and carbon monoxide alarms be fitted and tested before move in?' },
  { id: 'draftyWindows', label: 'Drafty windows', icon: 'snow-outline', points: 7, detail: 'Drafts mean higher heating and cooling bills every single month of the lease.', question: 'What do utility bills look like in the coldest and hottest months?' },
  { id: 'pressureToSign', label: 'Pressure to sign', icon: 'timer-outline', points: 12, detail: 'Rushing you to sign or pay before reading the lease is a classic rental scam and regret signal.', question: 'Can I take the full lease home to read, and verify ownership before any payment?' },
  { id: 'vagueFees', label: 'Vague fees', icon: 'help-circle-outline', points: 11, detail: 'Fees that nobody can itemise tend to grow after signing: amenity, trash, pest, package, admin.', question: 'Please itemise every monthly and one time fee, and which can change during the lease.' },
  { id: 'unsafeArea', label: 'Feels unsafe', icon: 'shield-outline', points: 12, detail: 'Broken entry lights, propped doors or an unlit walk home matter more than a nice kitchen.', question: 'What security is there: entry locks, lighting, cameras, and who fixes them when they break?' },
  { id: 'noLaundry', label: 'No laundry', icon: 'shirt-outline', points: 5, detail: 'No in unit or building laundry adds weekly cost and hours across the whole lease.', question: 'Where is the nearest laundry, what does it cost, and is a hookup allowed?' },
  { id: 'tinyKitchen', label: 'Tiny kitchen', icon: 'restaurant-outline', points: 5, detail: 'A kitchen you cannot cook in pushes spending toward takeout every week.', question: 'Is there counter and storage space I am missing, and are extra appliances allowed?' },
  { id: 'poorPhoneSignal', label: 'Poor phone signal', icon: 'cellular-outline', points: 6, detail: 'Dead zones make calls, codes and remote work painful, and fibre may not be available.', question: 'Which internet providers serve this unit, and what speeds do tenants actually get?' },
];
export const ISSUE_MAP: Record<IssueId, IssueDef> = Object.fromEntries(ISSUES.map((i) => [i.id, i])) as Record<IssueId, IssueDef>;

export interface PositiveDef { id: PositiveId; label: string; icon: string; points: number; }
export const POSITIVES: PositiveDef[] = [
  { id: 'inUnitLaundry', label: 'In unit laundry', icon: 'shirt', points: 3 },
  { id: 'dishwasher', label: 'Dishwasher', icon: 'water-outline', points: 2 },
  { id: 'centralAir', label: 'Central air', icon: 'snow', points: 3 },
  { id: 'goodLight', label: 'Great natural light', icon: 'sunny', points: 3 },
  { id: 'quietStreet', label: 'Quiet street', icon: 'leaf', points: 3 },
  { id: 'secureEntry', label: 'Secure entry', icon: 'lock-closed', points: 3 },
  { id: 'responsiveLandlord', label: 'Responsive landlord', icon: 'chatbubble-ellipses', points: 3 },
  { id: 'parkingIncluded', label: 'Parking included', icon: 'car', points: 2 },
  { id: 'utilitiesIncluded', label: 'Utilities included', icon: 'flash', points: 3 },
  { id: 'recentlyRenovated', label: 'Recently renovated', icon: 'sparkles', points: 2 },
  { id: 'storageSpace', label: 'Good storage', icon: 'cube', points: 2 },
  { id: 'outdoorSpace', label: 'Balcony or yard', icon: 'flower', points: 2 },
];
export const POSITIVE_MAP: Record<PositiveId, PositiveDef> = Object.fromEntries(POSITIVES.map((p) => [p.id, p])) as Record<PositiveId, PositiveDef>;

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export interface Flag { id: string; label: string; severity: Severity; points: number; detail: string; question: string; }
export interface Factor { label: string; points: number; }
export interface TourReport {
  score: number;
  band: TourBand;
  headline: string;
  verdict: string;
  trueMonthly: number;
  effectiveMonthly: number;
  moveInCost: number;
  totalLeaseCost: number;
  feesShare: number;
  incomeShare: number | null;
  flags: Flag[];
  questions: string[];
  factors: Factor[];
  beforeSigning: string[];
  revisit: string[];
  moveInDay: string[];
}
export function bandFor(score: number): TourBand {
  if (score >= 80) return 'strong';
  if (score >= 65) return 'promising';
  if (score >= 45) return 'caution';
  return 'walkaway';
}
function severityFor(points: number): Severity {
  if (points >= 13) return 'critical';
  if (points >= 10) return 'high';
  if (points >= 7) return 'medium';
  return 'low';
}
function money(n: number): string { return '$' + Math.round(n).toLocaleString('en-US'); }
export function tourTitle(input: TourInput): string {
  return input.placeName.trim() || 'Unnamed tour';
}
export function assessTour(input: TourInput): TourReport {
  const rent = Math.max(0, input.rent);
  const fees = Math.max(0, input.monthlyFees);
  const utilities = Math.max(0, input.utilities);
  const parking = Math.max(0, input.parking);
  const deposit = Math.max(0, input.deposit);
  const appFee = Math.max(0, input.applicationFee);
  const months = Math.max(1, Math.round(input.leaseMonths) || 12);
  const trueMonthly = rent + fees + utilities + parking;
  const effectiveMonthly = trueMonthly + (deposit + appFee) / months;
  const moveInCost = deposit + trueMonthly + appFee;
  const totalLeaseCost = trueMonthly * months + deposit + appFee;
  const feesShare = rent > 0 ? (fees + utilities + parking) / rent : 0;
  const incomeShare = input.monthlyIncome > 0 ? trueMonthly / input.monthlyIncome : null;

  const factors: Factor[] = [{ label: 'Starting point for a clean tour', points: 100 }];
  const flags: Flag[] = [];
  let score = 100;

  for (const id of input.issues) {
    const def = ISSUE_MAP[id];
    if (!def) continue;
    score -= def.points;
    factors.push({ label: def.label + ' observed on tour', points: -def.points });
    flags.push({ id: def.id, label: def.label, severity: severityFor(def.points), points: def.points, detail: def.detail, question: def.question });
  }
  // Cost burden flags, derived from the numbers.
  const addCost = (label: string, points: number, detail: string, question: string) => {
    score -= points;
    factors.push({ label, points: -points });
    flags.push({ id: 'cost-' + label, label, severity: severityFor(points), points, detail, question });
  };
  if (feesShare >= 0.35) addCost('Hidden costs over 35% of rent', 12, 'Fees, utilities and parking add ' + money(fees + utilities + parking) + ' a month on top of rent. The listing price is not the price.', 'Which of these monthly charges can rise during the lease, and by how much?');
  else if (feesShare >= 0.2) addCost('Hidden costs over 20% of rent', 8, 'Fees, utilities and parking add ' + money(fees + utilities + parking) + ' a month on top of rent.', 'Please itemise every monthly charge beyond rent, in writing.');
  else if (feesShare >= 0.1) addCost('Extra monthly costs over 10% of rent', 4, 'Fees, utilities and parking add ' + money(fees + utilities + parking) + ' a month on top of rent.', 'Are any of these monthly charges optional or negotiable?');
  if (rent > 0 && deposit > rent * 2) addCost('Deposit over two months rent', 10, 'A deposit of ' + money(deposit) + ' is more than two months of rent. Check your local deposit cap before paying.', 'What is the legal deposit limit here, where is it held, and when exactly is it returned?');
  else if (rent > 0 && deposit > rent * 1.5) addCost('Deposit over 1.5 months rent', 6, 'A deposit of ' + money(deposit) + ' ties up a lot of cash for the whole lease.', 'Can the deposit be reduced or split across the first months?');
  if (appFee >= 150) addCost('High application fee', 5, 'An application fee of ' + money(appFee) + ' is steep, especially if approval is not likely.', 'What does the application fee cover, and is any part refundable?');
  if (input.commuteMinutes >= 60) addCost('Commute over an hour', 9, 'A ' + input.commuteMinutes + ' minute commute each way is roughly ' + Math.round(input.commuteMinutes * 2 * 22 / 60) + ' hours a month on the road.', 'How is this commute at peak hours and in bad weather?');
  else if (input.commuteMinutes >= 45) addCost('Long commute', 6, 'A ' + input.commuteMinutes + ' minute commute each way adds up across a ' + months + ' month lease.', 'Is there a faster route or transit option at peak hours?');
  else if (input.commuteMinutes >= 30) addCost('Commute over 30 minutes', 3, 'A ' + input.commuteMinutes + ' minute commute each way is workable, but price it into the rent.', 'How reliable is this commute at peak hours?');
  if (incomeShare !== null) {
    if (incomeShare >= 0.5) addCost('True cost over half of income', 14, 'True monthly cost is ' + Math.round(incomeShare * 100) + '% of the income you entered. One surprise bill can break the month.', 'Is there a lower rent unit, a longer lease discount, or fees you can waive?');
    else if (incomeShare >= 0.4) addCost('True cost over 40% of income', 9, 'True monthly cost is ' + Math.round(incomeShare * 100) + '% of the income you entered, above the common 30% guide.', 'What would make this cheaper: longer lease, fewer fees, included parking?');
    else if (incomeShare >= 0.3) addCost('True cost over 30% of income', 5, 'True monthly cost is ' + Math.round(incomeShare * 100) + '% of the income you entered, past the common 30% guide.', 'Are any monthly fees negotiable before signing?');
    else { score += 3; factors.push({ label: 'True cost under 30% of income', points: 3 }); }
  }
  if (months >= 24) { score -= 3; factors.push({ label: 'Long lease locks you in (' + months + ' months)', points: -3 }); }
  if (months <= 6 && months > 0) { score -= 2; factors.push({ label: 'Short lease means moving again soon', points: -2 }); }

  let bonus = 0;
  for (const id of input.positives) {
    const def = POSITIVE_MAP[id];
    if (def) bonus += def.points;
  }
  bonus = Math.min(12, bonus);
  if (bonus > 0) {
    score += bonus;
    factors.push({ label: 'Positives observed on tour (capped)', points: bonus });
  }
  score = Math.max(0, Math.min(100, Math.round(score)));
  const band = bandFor(score);
  flags.sort((a, b) => b.points - a.points);

  const headline = band === 'strong' ? 'Strong tour. Verify the paperwork, then move.'
    : band === 'promising' ? 'Promising, with questions worth answering first.'
    : band === 'caution' ? 'Caution. The flags below decide this one.'
    : 'Walk away unless the big flags get fixed in writing.';
  const verdict = tourTitle(input) + ' scores ' + score + ' of 100. True cost is ' + money(trueMonthly)
    + ' a month (' + money(effectiveMonthly) + ' with deposit and fees spread over ' + months
    + ' months), and move in needs about ' + money(moveInCost) + ' up front. '
    + (flags.length ? 'Biggest flag: ' + flags[0].label.toLowerCase() + '. ' : 'No red flags tapped. ')
    + headline;

  const questions: string[] = [];
  const seen = new Set<string>();
  const pushQ = (q: string) => { if (!seen.has(q)) { seen.add(q); questions.push(q); } };
  for (const f of flags) pushQ(f.question);
  pushQ('What is the total due before keys, itemised, and what payment methods do you accept?');
  pushQ('How much can rent rise at renewal, and how much notice do you give?');
  pushQ('How do maintenance requests work, and what is the usual response time?');
  pushQ('What exactly must the unit look like to get the full deposit back, and when is it returned?');
  pushQ('What is the early lease break cost if I must move?');
  pushQ('Who is the landlord or manager of record, and can I verify ownership before paying?');

  return {
    score, band, headline, verdict, trueMonthly, effectiveMonthly, moveInCost,
    totalLeaseCost, feesShare, incomeShare, flags, questions: questions.slice(0, 12),
    factors,
    beforeSigning: [
      'Read the full lease at home, not at the tour. Check fees, renewal, break cost and deposit terms.',
      'Get every repair promise in writing with a date, signed by the landlord or manager.',
      'Verify ownership or management authority before sending any money.',
      'Confirm the itemised total due before keys matches ' + money(moveInCost) + ' or better.',
    ],
    revisit: [
      'Visit again at night and at a busy hour to hear the street and building.',
      'Run every tap, flush, switch, lock and appliance yourself.',
      'Check phone signal and ask which internet providers actually serve the unit.',
      'Photograph stains, cracks and damage with dates, before signing.',
    ],
    moveInDay: [
      'Photograph every room, meter reading and existing mark, and send copies to the landlord.',
      'Test smoke and carbon monoxide alarms on day one.',
      'Confirm locks were rekeyed and you hold every key.',
      'Keep the lease, deposit receipt and fee receipts in one folder.',
    ],
  };
}
