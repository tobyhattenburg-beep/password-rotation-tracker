// Run with: node test-rotate.js
const M = require('./rotate-model.js');

let passed = 0, failed = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) passed++;
  else { failed++; console.error(`FAIL ${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
}

const T = '2026-07-06';

check('dueDate 90', M.dueDate('2026-05-01', 90), '2026-07-30');
check('dueDate default interval', M.dueDate('2026-05-01', null), '2026-07-30');
check('dueDate min 1', M.dueDate('2026-07-06', 0), '2026-07-07');
check('daysBetween', M.daysBetween('2026-07-01', '2026-07-06'), 5);
check('isoAddDays year wrap', M.isoAddDays('2026-12-30', 5), '2027-01-04');

const fresh = { name: 'a', lastRotated: '2026-07-01', intervalDays: 90 };
const dueSoon = { name: 'b', lastRotated: '2026-04-10', intervalDays: 90 };
const overdue = { name: 'c', lastRotated: '2026-01-01', intervalDays: 90 };

check('daysUntilDue fresh', M.daysUntilDue(fresh, T), 85);
check('bucket ok', M.bucket(fresh, T), 'ok');
check('bucket due', M.bucket(dueSoon, T), 'due');
check('bucket overdue', M.bucket(overdue, T), 'overdue');
check('sort', M.sortByUrgency([fresh, overdue, dueSoon], T).map(i => i.name), ['c', 'b', 'a']);
check('summarize', M.summarize([fresh, dueSoon, overdue], T), { overdue: 1, due: 1, ok: 1 });
check('ageDays', M.ageDays(overdue, T), 186);

check('validate ok', M.validate({ name: 'Email', lastRotated: '2026-07-01', intervalDays: 90 }), []);
check('validate all bad', M.validate({ name: '', lastRotated: 'x', intervalDays: -1 }), ['name', 'lastRotated', 'intervalDays']);
check('validate interval cap', M.validate({ name: 'x', lastRotated: '2026-07-01', intervalDays: 9999 }), ['intervalDays']);

console.log(`password-rotation-tracker: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
