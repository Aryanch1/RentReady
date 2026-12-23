// RentReady tour engine tests. Run: npm run test:rent
// Node strips the types from lib/rent.ts; the engine has no runtime imports.
import assert from 'node:assert/strict';
import { assessTour, bandFor, ISSUES, POSITIVES } from '../lib/rent.ts';

const base = {
  placeName: 'Test place', rent: 1500, monthlyFees: 0, utilities: 120, parking: 0,
  deposit: 1500, applicationFee: 50, leaseMonths: 12, commuteMinutes: 20,
  monthlyIncome: 0, issues: [], positives: [],
};

// Clean tour: high score, exact cost math.
const clean = assessTour(base);
assert.equal(clean.trueMonthly, 1620);
assert.equal(clean.moveInCost, 1500 + 1620 + 50);
assert.equal(clean.totalLeaseCost, 1620 * 12 + 1500 + 50);
assert.ok(Math.abs(clean.effectiveMonthly - (1620 + 1550 / 12)) < 0.01);
assert.ok(clean.score >= 90, 'clean score, got ' + clean.score);
assert.equal(clean.band, 'strong');
assert.equal(clean.flags.length, 0);
assert.ok(clean.questions.length >= 6);

// Demo tour from the app: fees, big deposit, four issues = caution or worse.
const demo = assessTour({
  placeName: 'Demo: Maple Court 2B', rent: 1650, monthlyFees: 145, utilities: 160,
  parking: 75, deposit: 3300, applicationFee: 75, leaseMonths: 12,
  commuteMinutes: 38, monthlyIncome: 5200,
  issues: ['waterStains', 'weakLocks', 'loudStreet', 'poorLight'],
  positives: ['inUnitLaundry', 'dishwasher'],
});
assert.equal(demo.trueMonthly, 2030);
assert.equal(demo.moveInCost, 3300 + 2030 + 75);
assert.ok(demo.score < 65, 'demo score, got ' + demo.score);
assert.ok(demo.flags.some((f) => f.label === 'Water stains' && f.severity === 'critical'));
assert.ok(demo.flags.some((f) => f.label.includes('Hidden costs')));
assert.ok(demo.questions.some((q) => q.includes('water stains')));
assert.ok(demo.verdict.includes('2030') || demo.verdict.includes('$2,030'));

// Every issue lowers the score; ordering by severity points holds.
for (const issue of ISSUES) {
  const r = assessTour({ ...base, issues: [issue.id] });
  assert.ok(r.score < clean.score, issue.id + ' lowers score');
  assert.equal(r.flags[0].label, issue.label);
  assert.ok(r.flags[0].question.length > 10);
}
// Positives help but are capped at +12.
const allPos = assessTour({ ...base, issues: ['pestSigns'], positives: POSITIVES.map((p) => p.id) });
const noPos = assessTour({ ...base, issues: ['pestSigns'] });
assert.ok(allPos.score - noPos.score <= 12, 'positive cap');
assert.ok(allPos.score > noPos.score);

// Cost burdens bite in order.
assert.ok(assessTour({ ...base, monthlyFees: 600 }).score < assessTour({ ...base, monthlyFees: 300 }).score);
assert.ok(assessTour({ ...base, deposit: 4500 }).score < assessTour({ ...base, deposit: 2400 }).score);
assert.ok(assessTour({ ...base, commuteMinutes: 75 }).score < assessTour({ ...base, commuteMinutes: 35 }).score);
assert.ok(assessTour({ ...base, monthlyIncome: 3000 }).score < assessTour({ ...base, monthlyIncome: 9000 }).score);
assert.equal(assessTour({ ...base, monthlyIncome: 0 }).incomeShare, null);

// Worst case clamps at 0, best case at 100, bands line up.
const worst = assessTour({
  ...base, monthlyFees: 900, utilities: 600, parking: 300, deposit: 9000,
  applicationFee: 400, commuteMinutes: 120, monthlyIncome: 2500,
  issues: ISSUES.map((i) => i.id),
});
assert.ok(worst.score >= 0 && worst.score <= 100);
assert.equal(worst.band, 'walkaway');
assert.equal(bandFor(85), 'strong');
assert.equal(bandFor(70), 'promising');
assert.equal(bandFor(50), 'caution');
assert.equal(bandFor(20), 'walkaway');
for (const r of [clean, demo, worst]) {
  assert.ok(r.beforeSigning.length >= 4);
  assert.ok(r.revisit.length >= 4);
  assert.ok(r.moveInDay.length >= 4);
  assert.ok(r.factors.length >= 1);
  assert.ok(r.questions.length <= 12);
  const pts = r.flags.map((f) => f.points);
  assert.deepEqual(pts, [...pts].sort((a, b) => b - a), 'flags sorted by severity');
}
console.log('rent.test.mjs: all assertions passed');
