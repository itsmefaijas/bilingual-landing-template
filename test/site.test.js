const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../site.js');
const site = require('../site.json');
test('sample is valid', () => { assert.deepEqual(S.validate(site), []); });
test('open status in Muscat', () => {
  const at = (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h - 4, mi); // Muscat = UTC+4
  assert.deepEqual(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 4, 10, 0)), { open: true, until: '22:00' }); // Monday
  assert.deepEqual(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 8, 9, 0)), { open: false, next: { day: 5, at: '16:00', today: true } }); // Friday morning
  assert.deepEqual(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 4, 23, 0)), { open: false, next: { day: 2, at: '08:00', today: false } });
  const late = { sat: '18:00-02:00' };
  assert.deepEqual(S.status(late, 'Asia/Muscat', at(2027, 1, 3, 1, 0)), { open: true, until: '02:00' }); // Sunday 01:00 after Saturday night
  assert.deepEqual(S.status(late, 'Asia/Muscat', at(2027, 1, 2, 23, 0)), { open: true, until: '02:00' });
});
test('money, validation, json-ld', () => {
  assert.equal(S.money(0.3, 'OMR'), '0.300 OMR'); assert.equal(S.money(5, 'AED'), '5.00 AED');
  assert.ok(S.validate({ name: { en: 'x' }, whatsapp: '+968', map: 'javascript:x', timezone: 'Nowhere/X', hours: { funday: '1' } }).length === 4);
  const j = S.jsonld(site, 'https://example.com'); assert.equal(j['@type'], 'LocalBusiness'); assert.ok(j.openingHours.includes('Fr 16:00-22:00'));
});
