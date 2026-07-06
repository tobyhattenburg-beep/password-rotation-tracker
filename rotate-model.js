// Pure rotation-schedule logic for Password Rotation Tracker. No secrets ever stored.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RotateModel = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function isoAddDays(iso, delta) {
    var p = iso.split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function daysBetween(fromIso, toIso) {
    var a = fromIso.split('-'), b = toIso.split('-');
    return Math.round((Date.UTC(+b[0], +b[1] - 1, +b[2]) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 86400000);
  }

  function dueDate(lastRotated, intervalDays) {
    var n = Math.round(parseFloat(intervalDays));
    if (!isFinite(n)) n = 90; // unset -> sensible default
    return isoAddDays(lastRotated, Math.max(1, n));
  }

  function daysUntilDue(item, todayIso) {
    return daysBetween(todayIso, dueDate(item.lastRotated, item.intervalDays));
  }

  // overdue (<0), due (0..14), ok (>14)
  function bucket(item, todayIso) {
    var d = daysUntilDue(item, todayIso);
    if (d < 0) return 'overdue';
    if (d <= 14) return 'due';
    return 'ok';
  }

  function sortByUrgency(items, todayIso) {
    return (items || []).slice().sort(function (a, b) {
      return daysUntilDue(a, todayIso) - daysUntilDue(b, todayIso);
    });
  }

  function summarize(items, todayIso) {
    var s = { overdue: 0, due: 0, ok: 0 };
    (items || []).forEach(function (it) { s[bucket(it, todayIso)]++; });
    return s;
  }

  // Age of the current credential in days.
  function ageDays(item, todayIso) {
    return daysBetween(item.lastRotated, todayIso);
  }

  function validate(it) {
    var errs = [];
    if (!it.name || !String(it.name).trim()) errs.push('name');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(it.lastRotated || '')) errs.push('lastRotated');
    var n = parseInt(it.intervalDays, 10);
    if (!isFinite(n) || n < 1 || n > 3650) errs.push('intervalDays');
    return errs;
  }

  return { dueDate: dueDate, daysUntilDue: daysUntilDue, bucket: bucket, sortByUrgency: sortByUrgency, summarize: summarize, ageDays: ageDays, validate: validate, isoAddDays: isoAddDays, daysBetween: daysBetween };
}));
