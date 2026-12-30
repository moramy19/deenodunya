'use strict';

const assert = require('assert');
const {
  calculateQiblahBearing,
  calculateDistanceMiles,
  compassDirectionLabel,
  formatTime12h,
  cleanTranslationHTML,
  buildWordTransliteration,
  computeRamadanStatus
} = require('./app.js');
const { DUA_CATEGORIES, DUAS_COLLECTION } = require('./duas-data.js');

// 1. Qiblah bearing tests (verified great-circle bearings to Kaaba)
const phxBearing = calculateQiblahBearing(33.4484, -112.0740);
assert.ok(phxBearing > 26 && phxBearing < 33, `Phoenix Qiblah bearing should be ~29 deg NE, got ${phxBearing}`);
assert.strictEqual(compassDirectionLabel(phxBearing), 'NE');

const nycBearing = calculateQiblahBearing(40.7128, -74.0060);
assert.ok(nycBearing > 55 && nycBearing < 62, `NYC Qiblah bearing should be ~58 deg NE, got ${nycBearing}`);

const lonBearing = calculateQiblahBearing(51.5074, -0.1278);
assert.ok(lonBearing > 116 && lonBearing < 122, `London Qiblah bearing should be ~119 deg SE, got ${lonBearing}`);

// 2. Distance to Makkah check
const phxDist = calculateDistanceMiles(33.4484, -112.0740, 21.422487, 39.826206);
assert.ok(phxDist > 8000 && phxDist < 8500, `Phoenix to Makkah distance should be ~8280 mi, got ${phxDist}`);

// 3. Time formatting & HTML cleanup
assert.strictEqual(formatTime12h('06:18 (MST)'), '6:18 AM');
assert.strictEqual(formatTime12h('17:30'), '5:30 PM');
assert.strictEqual(cleanTranslationHTML('In the name of God<sup foot_note=123>1</sup>!'), 'In the name of God!');

// 4. Word-by-word transliteration catches shaddas cleanly
const tr = buildWordTransliteration([
  { char_type_name: 'word', transliteration: { text: 'iyyāka' } },
  { char_type_name: 'word', transliteration: { text: 'naʿbudu' } },
  { char_type_name: 'end', transliteration: { text: null } }
]);
assert.strictEqual(tr, 'iyyāka naʿbudu');

// 5. Ramadan countdown logic
const preRam = computeRamadanStatus(21, 7, 1448, new Date('2027-02-08T00:00:00Z'), new Date('2026-12-30T00:00:00Z'));
assert.strictEqual(preRam.inRamadan, false);
assert.strictEqual(preRam.days, 40);

const inRam = computeRamadanStatus(12, 9, 1448, null, new Date());
assert.strictEqual(inRam.inRamadan, true);
assert.strictEqual(inRam.dayOfRamadan, 12);

// 6. All 6 requested Hisnul Muslim Dua categories populated
const expectedCats = ['daily', 'morning_evening', 'salah', 'hardship', 'travel', 'occasions'];
assert.deepStrictEqual(DUA_CATEGORIES.map((c) => c.id), expectedCats);
for (const cid of expectedCats) {
  const count = DUAS_COLLECTION.filter((d) => d.category === cid).length;
  assert.ok(count >= 2, `Category ${cid} should have at least 2 authentic duas`);
}

console.log('ALL DEENFLOW TESTS PASSED! (Qiblah, Distance, Time, Transliteration, Ramadan, 6 Dua Categories)');
