// Amer Karim Thermocouple and EMF - the emf of a thermocouple as a quadratic in the temperature difference, the two
// constants from a calibration, the neutral temperature and the inversion temperature (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // E = a dT + b dT^2, with E in millivolts and dT in degrees above the cold junction
  function fromTwoPoints(opts) {
    var o = opts || {};
    var t1 = positive(o.deltaT1, 'فرق الحرارة الأول');
    var e1 = num(o.emf1, 'الجهد الأول');
    var t2 = positive(o.deltaT2, 'فرق الحرارة التاني');
    var e2 = num(o.emf2, 'الجهد التاني');
    if (Math.abs(t1 - t2) < 1e-12) throw new Error('فرق الحرارة لازم يختلف بين النقطتين');
    var a = (e1 / t1 - e2 / t2) / (t1 - t2);   // coefficient of dT^2
    var b = e1 / t1 - a * t1;                   // coefficient of dT
    return { alpha: b, beta: a, deltaT1: t1, emf1: e1, deltaT2: t2, emf2: e2 };
  }

  function emfAt(opts) {
    var o = opts || {};
    var alpha = num(o.alpha, 'معامل الدرجة الأولى');
    var beta = num(o.beta, 'معامل الدرجة التانية');
    var dT = num(o.deltaT, 'فرق الحرارة');
    return { emf: alpha * dT + beta * dT * dT, deltaT: dT, sensitivity: alpha + 2 * beta * dT };
  }

  // the neutral temperature is where the emf stops rising; the inversion is where it falls back to zero
  function neutral(opts) {
    var o = opts || {};
    var alpha = num(o.alpha, 'معامل الدرجة الأولى');
    var beta = num(o.beta, 'معامل الدرجة التانية');
    if (Math.abs(beta) < 1e-15) throw new Error('العلاقة خطية: مفيش درجة حياد ولا انعكاس');
    var tNeutral = -alpha / (2 * beta);
    if (tNeutral <= 0) throw new Error('درجة الحياد طلعت سالبة: راجع إشارات المعاملين');
    var eMax = alpha * tNeutral + beta * tNeutral * tNeutral;
    return {
      neutralDeltaT: tNeutral,
      maxEmf: eMax,
      inversionDeltaT: 2 * tNeutral,
      linear: false
    };
  }

  var api = { fromTwoPoints: fromTwoPoints, emfAt: emfAt, neutral: neutral };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Thermocouple = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);