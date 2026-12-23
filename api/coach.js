/**
 * RentReady coach endpoint (Vercel Node serverless function).
 *
 * POST /api/coach with the tour as JSON returns
 * { message, tips, source: "live" | "demo", score, trueMonthly, moveInCost }.
 * GET /api/coach returns a health payload.
 *
 * Live answers come from Google Gemini (gemini-3.5-flash-lite) called
 * server side only, with the key in the GEMINI_API_KEY environment
 * variable. Without a key, or if the call fails, the endpoint answers
 * with the labelled demo coach (source "demo"). The key never reaches
 * app code or the repo.
 *
 * General guidance only, not legal advice. Verify the lease locally.
 */

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

const ISSUE_POINTS = {
  waterStains: 14, mustySmell: 10, weakLocks: 13, noHeatControl: 9, pestSigns: 15,
  loudStreet: 7, poorLight: 6, lowPressure: 8, crackedWalls: 7, brokenAppliances: 10,
  noSmokeAlarm: 14, draftyWindows: 7, pressureToSign: 12, vagueFees: 11, unsafeArea: 12,
  noLaundry: 5, tinyKitchen: 5, poorPhoneSignal: 6,
};
const ISSUE_LABEL = {
  waterStains: 'water stains', mustySmell: 'musty smell', weakLocks: 'weak locks',
  noHeatControl: 'no heat control', pestSigns: 'pest signs', loudStreet: 'loud street',
  poorLight: 'poor light', lowPressure: 'low water pressure', crackedWalls: 'cracked walls',
  brokenAppliances: 'broken appliances', noSmokeAlarm: 'no smoke alarm',
  draftyWindows: 'drafty windows', pressureToSign: 'pressure to sign',
  vagueFees: 'vague fees', unsafeArea: 'feels unsafe', noLaundry: 'no laundry',
  tinyKitchen: 'tiny kitchen', poorPhoneSignal: 'poor phone signal',
};
const POSITIVE_POINTS = {
  inUnitLaundry: 3, dishwasher: 2, centralAir: 3, goodLight: 3, quietStreet: 3,
  secureEntry: 3, responsiveLandlord: 3, parkingIncluded: 2, utilitiesIncluded: 3,
  recentlyRenovated: 2, storageSpace: 2, outdoorSpace: 2,
};

function num(payload, key, fallback, low, high) {
  const value = Number(payload && payload[key]);
  if (!Number.isFinite(value)) return fallback;
  return Math.max(low, Math.min(high, value));
}
function list(payload, key, allowed) {
  const raw = payload && Array.isArray(payload[key]) ? payload[key] : [];
  return [...new Set(raw.filter((v) => Object.prototype.hasOwnProperty.call(allowed, v)))];
}

export function normalize(payload) {
  const p = payload && typeof payload === 'object' ? payload : {};
  return {
    kind: ['verdict', 'landlord', 'negotiate'].includes(p.kind) ? p.kind : 'verdict',
    placeName: String(p.placeName || 'Unnamed tour').slice(0, 80),
    rent: num(p, 'rent', 1500, 0, 20000),
    monthlyFees: num(p, 'monthlyFees', 0, 0, 3000),
    utilities: num(p, 'utilities', 120, 0, 3000),
    parking: num(p, 'parking', 0, 0, 2000),
    deposit: num(p, 'deposit', 1500, 0, 40000),
    applicationFee: num(p, 'applicationFee', 50, 0, 2000),
    leaseMonths: Math.max(1, Math.round(num(p, 'leaseMonths', 12, 1, 48))),
    commuteMinutes: num(p, 'commuteMinutes', 20, 0, 240),
    monthlyIncome: num(p, 'monthlyIncome', 0, 0, 50000),
    issues: list(p, 'issues', ISSUE_POINTS),
    positives: list(p, 'positives', POSITIVE_POINTS),
    note: String(p.note || '').slice(0, 500),
  };
}

/** Mirror of the on-device engine in lib/rent.ts (score and costs). */
export function assess(t) {
  const trueMonthly = t.rent + t.monthlyFees + t.utilities + t.parking;
  const effectiveMonthly = trueMonthly + (t.deposit + t.applicationFee) / t.leaseMonths;
  const moveInCost = t.deposit + trueMonthly + t.applicationFee;
  const feesShare = t.rent > 0 ? (t.monthlyFees + t.utilities + t.parking) / t.rent : 0;
  const incomeShare = t.monthlyIncome > 0 ? trueMonthly / t.monthlyIncome : null;
  let score = 100;
  const flags = [];
  for (const id of t.issues) {
    score -= ISSUE_POINTS[id];
    flags.push({ label: ISSUE_LABEL[id], points: ISSUE_POINTS[id] });
  }
  const cost = (label, points) => { score -= points; flags.push({ label: label.toLowerCase(), points }); };
  if (feesShare >= 0.35) cost('Hidden costs over 35% of rent', 12);
  else if (feesShare >= 0.2) cost('Hidden costs over 20% of rent', 8);
  else if (feesShare >= 0.1) cost('Extra monthly costs over 10% of rent', 4);
  if (t.rent > 0 && t.deposit > t.rent * 2) cost('Deposit over two months rent', 10);
  else if (t.rent > 0 && t.deposit > t.rent * 1.5) cost('Deposit over 1.5 months rent', 6);
  if (t.applicationFee >= 150) cost('High application fee', 5);
  if (t.commuteMinutes >= 60) cost('Commute over an hour', 9);
  else if (t.commuteMinutes >= 45) cost('Long commute', 6);
  else if (t.commuteMinutes >= 30) cost('Commute over 30 minutes', 3);
  if (incomeShare !== null) {
    if (incomeShare >= 0.5) cost('True cost over half of income', 14);
    else if (incomeShare >= 0.4) cost('True cost over 40% of income', 9);
    else if (incomeShare >= 0.3) cost('True cost over 30% of income', 5);
    else score += 3;
  }
  if (t.leaseMonths >= 24) score -= 3;
  if (t.leaseMonths <= 6) score -= 2;
  let bonus = 0;
  for (const id of t.positives) bonus += POSITIVE_POINTS[id];
  score += Math.min(12, bonus);
  score = Math.max(0, Math.min(100, Math.round(score)));
  const band = score >= 80 ? 'strong' : score >= 65 ? 'promising' : score >= 45 ? 'caution' : 'walkaway';
  flags.sort((a, b) => b.points - a.points);
  return { score, band, trueMonthly, effectiveMonthly, moveInCost, flags };
}

function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }

export function demoMessage(t, report) {
  const top = report.flags.slice(0, 3).map((f) => f.label).join(', ');
  if (t.kind === 'landlord') {
    return 'Hello, thank you for the tour of ' + t.placeName + '. Before I decide, could you please '
      + 'answer in writing: what is the itemised total due before keys, which monthly fees can rise '
      + 'during the lease, how are maintenance requests handled, and what earns a full deposit refund? '
      + 'My understanding is ' + money(report.trueMonthly) + ' a month all in, about '
      + money(report.moveInCost) + ' due before keys. Please correct me if that is wrong.'
      + (t.note ? ' One more thing: ' + t.note : '');
  }
  if (t.kind === 'negotiate') {
    return 'For ' + t.placeName + ' (' + report.score + ' of 100, ' + report.band + '), open with the '
      + 'numbers: true cost is ' + money(report.trueMonthly) + ' a month against ' + money(t.rent)
      + ' advertised rent. Name the top flags' + (top ? ' (' + top + ')' : '')
      + ' and ask for one concrete trade: a fee waived, repairs finished before move in, a lower '
      + 'deposit, or a rent cut for a longer lease. Get any yes in writing.'
      + (t.note ? ' Your note: ' + t.note : '');
  }
  return t.placeName + ' scores ' + report.score + ' of 100 (' + report.band + '). True cost is '
    + money(report.trueMonthly) + ' a month, move in about ' + money(report.moveInCost) + ' up front. '
    + (top ? 'Biggest flags: ' + top + '. Settle those in writing before signing.'
      : 'No red flags tapped. Still read the lease at home and verify ownership before paying.')
    + (t.note ? ' You added: ' + t.note : '');
}

const TIPS = [
  'True cost beats advertised rent. Compare tours by true monthly and move in cost.',
  'Every repair promise needs to be in writing with a date before you sign.',
  'General guidance only, not legal advice. Verify the lease and deposit rules locally.',
];

async function liveMessage(t, report, apiKey) {
  const prompt = 'You are a plain words apartment renting coach. A renter toured "' + t.placeName
    + '". Rent ' + money(t.rent) + ', true monthly cost ' + money(report.trueMonthly)
    + ', move in cost ' + money(report.moveInCost) + ', lease ' + t.leaseMonths + ' months, commute '
    + t.commuteMinutes + ' minutes. Tour score ' + report.score + ' of 100 (' + report.band + '). '
    + 'Red flags: ' + (report.flags.map((f) => f.label).join(', ') || 'none tapped') + '. '
    + 'Task kind: ' + t.kind + ' (verdict = plain words verdict, landlord = polite message to the '
    + 'landlord asking the key questions, negotiate = negotiation script). '
    + (t.note ? 'Renter note: ' + t.note + '. ' : '')
    + 'Write under 180 words, warm and concrete. Never give legal advice; remind them to verify the '
    + 'lease locally.';
  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
    body: JSON.stringify({
      model: GEMINI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.6,
    }),
  });
  if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
  const data = await res.json();
  const text = data && data.choices && data.choices[0] && data.choices[0].message
    && data.choices[0].message.content;
  if (!text) throw new Error('Empty Gemini reply');
  return String(text).trim();
}

export default async function handler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (req.method === 'GET') {
    res.status(200).json({ status: 'ok', app: 'rentready', coach: apiKey ? 'live' : 'demo', model: GEMINI_MODEL });
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { payload = {}; }
  }
  const tour = normalize(payload);
  const report = assess(tour);
  let message = null;
  let source = 'demo';
  if (apiKey) {
    try {
      message = await liveMessage(tour, report, apiKey);
      source = 'live';
    } catch {
      message = null;
    }
  }
  if (!message) message = demoMessage(tour, report);
  res.status(200).json({
    message, tips: TIPS, source,
    score: report.score, band: report.band,
    trueMonthly: report.trueMonthly, moveInCost: report.moveInCost,
  });
}
