// RentReady serverless coach tests (no key: demo fallback). Run: npm run test:coach
import assert from 'node:assert/strict';
import handler, { assess, demoMessage, normalize } from '../api/coach.js';

const demo = normalize({
  kind: 'verdict', placeName: 'Demo: Maple Court 2B', rent: 1650, monthlyFees: 145,
  utilities: 160, parking: 75, deposit: 3300, applicationFee: 75, leaseMonths: 12,
  commuteMinutes: 38, monthlyIncome: 5200,
  issues: ['waterStains', 'weakLocks', 'loudStreet', 'poorLight', 'bogusIssue'],
  positives: ['inUnitLaundry', 'dishwasher'],
  note: 'x'.repeat(900),
});
assert.equal(demo.issues.length, 4, 'unknown issues filtered');
assert.equal(demo.note.length, 500, 'note truncated');
const report = assess(demo);
assert.equal(report.trueMonthly, 2030);
assert.equal(report.moveInCost, 5405);
assert.ok(report.score < 65, 'demo score, got ' + report.score);
assert.ok(demoMessage(demo, report).includes('Maple Court'));

const landlord = normalize({ kind: 'landlord', placeName: 'Elm Street flat' });
assert.ok(demoMessage(landlord, assess(landlord)).includes('Elm Street flat'));
const negotiate = normalize({ kind: 'negotiate', placeName: 'Elm Street flat' });
assert.ok(demoMessage(negotiate, assess(negotiate)).includes('Elm Street flat'));
assert.equal(normalize(null).kind, 'verdict');
assert.equal(normalize({ kind: 'nope' }).kind, 'verdict');
assert.ok(assess(normalize({})).score >= 0);

// Handler: GET health and POST demo fallback without a key.
delete process.env.GEMINI_API_KEY;
function mockRes() {
  return {
    code: 0, body: null,
    status(c) { this.code = c; return this; },
    json(b) { this.body = b; return this; },
  };
}
let res = mockRes();
await handler({ method: 'GET' }, res);
assert.equal(res.code, 200);
assert.equal(res.body.app, 'rentready');
assert.equal(res.body.coach, 'demo');
res = mockRes();
await handler({ method: 'POST', body: { placeName: 'Elm Street flat', rent: 1400 } }, res);
assert.equal(res.code, 200);
assert.equal(res.body.source, 'demo');
assert.ok(res.body.message.includes('Elm Street flat'));
assert.ok(Array.isArray(res.body.tips) && res.body.tips.length >= 3);
res = mockRes();
await handler({ method: 'PUT' }, res);
assert.equal(res.code, 405);
console.log('coach.test.mjs: all assertions passed');
