const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const T = require('../lib.js');

const CAL = T.fromTwoPoints({ deltaT1: 100, emf1: 4.75, deltaT2: 300, emf2: 12.75 });

test('two calibration points recover the two constants', () => {
  assert.ok(Math.abs(CAL.alpha - 0.05) < 1e-12, 'alpha ' + CAL.alpha);
  assert.ok(Math.abs(CAL.beta + 2.5e-5) < 1e-15, 'beta ' + CAL.beta);
});

test('the constants put the two calibration points back where they were', () => {
  assert.ok(Math.abs(T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 100 }).emf - 4.75) < 1e-12);
  assert.ok(Math.abs(T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 300 }).emf - 12.75) < 1e-12);
});

test('the emf is zero at the cold junction and falls away at very high temperatures', () => {
  assert.ok(Math.abs(T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 0 }).emf) < 1e-12);
  const high = T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 1900 }).emf;
  const peak = T.neutral({ alpha: CAL.alpha, beta: CAL.beta }).maxEmf;
  assert.ok(high < peak, 'the emf is below its peak well past the neutral temperature');
});

test('the neutral temperature is where the emf peaks, and the inversion is twice as far', () => {
  const n = T.neutral({ alpha: CAL.alpha, beta: CAL.beta });
  assert.ok(Math.abs(n.neutralDeltaT - 1000) < 1e-9, 'neutral ' + n.neutralDeltaT);
  assert.ok(Math.abs(n.maxEmf - 25) < 1e-9, 'max ' + n.maxEmf);
  assert.ok(Math.abs(n.inversionDeltaT - 2000) < 1e-9, 'inversion ' + n.inversionDeltaT);
});

test('the emf at the neutral temperature is the maximum and at the inversion it is back to zero', () => {
  const n = T.neutral({ alpha: CAL.alpha, beta: CAL.beta });
  const atNeutral = T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: n.neutralDeltaT }).emf;
  const atInversion = T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: n.inversionDeltaT }).emf;
  assert.ok(Math.abs(atNeutral - n.maxEmf) < 1e-9, 'peak ' + atNeutral);
  assert.ok(Math.abs(atInversion) < 1e-9, 'inversion ' + atInversion);
});

test('the sensitivity falls as the hot junction gets hotter', () => {
  const cold = T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 0 }).sensitivity;
  const warm = T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 500 }).sensitivity;
  const hot = T.emfAt({ alpha: CAL.alpha, beta: CAL.beta, deltaT: 1000 }).sensitivity;
  assert.ok(Math.abs(cold - 0.05) < 1e-12, 'cold ' + cold);
  assert.ok(Math.abs(warm - 0.025) < 1e-12, 'warm ' + warm);
  assert.ok(Math.abs(hot) < 1e-12, 'at the neutral temperature the emf stops changing');
});

test('a linear thermocouple has no neutral temperature and is refused there', () => {
  assert.throws(() => T.neutral({ alpha: 0.05, beta: 0 }), /خطية/);
});

test('a neutral temperature below the cold junction is refused', () => {
  assert.throws(() => T.neutral({ alpha: 0.05, beta: 1e-5 }), /سالبة/);
});

test('bad input is refused with an Arabic message', () => {
  assert.throws(() => T.fromTwoPoints({ deltaT1: 100, emf1: 4, deltaT2: 100, emf2: 9 }), /يختلف/);
  assert.throws(() => T.fromTwoPoints({ deltaT1: 0, emf1: 4, deltaT2: 300, emf2: 9 }), /أكبر من صفر/);
  assert.throws(() => T.emfAt({ alpha: 0.05, beta: -1e-5, deltaT: 'abc' }), /رقم/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Thermocouple.fromTwoPoints, 'function');
  const c = ctx.Thermocouple.fromTwoPoints({ deltaT1: 100, emf1: 1, deltaT2: 200, emf2: 2 });
  assert.ok(Math.abs(c.alpha - 0.01) < 1e-12, 'a straight line has no quadratic term: alpha ' + c.alpha);
  assert.ok(Math.abs(c.beta) < 1e-15);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Thermocouple\.(fromTwoPoints|emfAt|neutral)/.test(html), 'the page must call the library');
});