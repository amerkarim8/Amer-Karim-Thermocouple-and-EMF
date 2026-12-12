# Amer Karim - Thermocouple and EMF

An Arabic study tool for the thermocouple in the Thanawiya Amma physics course: the two constants behind its emf, the emf at any temperature difference, and the neutral and inversion temperatures.

**Live page:** https://amerkarim8.github.io/Amer-Karim-Thermocouple-and-EMF/

## What it does

- **Calibrate from two points.** Two readings of temperature difference against emf give the two constants of the thermocouple.
- **The emf anywhere.** The constants plus a temperature difference give the emf and the sensitivity at that temperature.
- **Neutral and inversion.** The temperature difference where the emf stops rising, the largest emf it reaches, and the higher temperature where the emf falls back to zero.

## The physics

Over the range a school thermocouple is used, the emf is well described by a quadratic in the temperature difference between the junctions:

    E = a dT + b dT^2

With two calibration points (dT1, E1) and (dT2, E2) both constants follow by solving two equations. The emf rises while the sensitivity a + 2 b dT is positive, so it peaks at the neutral temperature

    dT(neutral) = -a / (2 b)

and comes back to zero at twice that, the inversion temperature. A thermocouple whose b is zero is a straight line: it has no neutral temperature at all, and the tool says so instead of dividing by zero.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The arithmetic lives in `lib.js` and runs unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Eleven tests in `test/thermocouple.test.js` with the built-in `node:test` runner: the two constants recovered from two calibration points, those points reproduced from the constants, zero emf at the cold junction and a falling emf far past the peak, the neutral temperature with its peak emf and the inversion at twice the distance, the emf reaching the peak at the neutral temperature and zero at the inversion, the sensitivity falling with temperature and vanishing at the neutral point, a linear thermocouple refused, a negative neutral temperature refused, the input checks in Arabic, the library loaded in a bare context with no `module` object including a straight-line calibration giving a zero quadratic term, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.