const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../site.js');
const site = require('../site.json');
test('sample is valid', () => { assert.deepEqual(S.validate(site), []); });
test('open status in Muscat', () => {
  const at = (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h - 4, mi); // Muscat = UTC+4
  assert.deepEqual(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 4, 10, 0)), { open: true, until: '22:00' }); // Monday
  assert.deepEqual(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 8, 9, 0)), { open: false, next: { day: 5, at: '16:00', today: true } }); // Friday morning
  assert.deepEqual(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 4, 23, 0)), { open: false, next: { day: 2, at: '08:00', today: false, tomorrow: true } });
  const late = { sat: '18:00-02:00' };
  assert.deepEqual(S.status(late, 'Asia/Muscat', at(2027, 1, 3, 1, 0)), { open: true, until: '02:00' }); // Sunday 01:00 after Saturday night
  assert.deepEqual(S.status(late, 'Asia/Muscat', at(2027, 1, 2, 23, 0)), { open: true, until: '02:00' });
});
test('money, validation, json-ld', () => {
  assert.equal(S.money(0.3, 'OMR'), '0.300 RO'); assert.equal(S.money(0.3, 'RO'), '0.300 RO'); assert.equal(S.money(5, 'AED'), '5.00 AED');
  assert.ok(S.validate({ name: { en: 'x' }, whatsapp: '+968', map: 'javascript:x', timezone: 'Nowhere/X', hours: { funday: '1' } }).length === 4);
  const j = S.jsonld(site, 'https://example.com'); assert.equal(j['@type'], 'LocalBusiness'); assert.ok(j.openingHours.includes('Fr 16:00-22:00'));
});
test('holiday closures', () => {
  const at = (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h - 4, mi);
  const cl = [{ date: '2027-01-04', note: { en: 'Staff day' } }];
  const st = S.status(site.hours, 'Asia/Muscat', at(2027, 1, 4, 10, 0), cl); assert.equal(st.open, false); assert.equal(st.holiday.note.en, 'Staff day'); assert.deepEqual(st.next, { day: 2, at: '08:00', today: false, tomorrow: true });
  assert.equal(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 3, 21, 0), cl).open, true);
  assert.equal(S.status(site.hours, 'Asia/Muscat', at(2027, 1, 3, 23, 0), cl).next.day, 2, 'skips the closed Monday');
});
test('order message, categories, search, offers, faq', () => {
  const sv = [{ name: { en: 'Shirt', ar: 'قميص' }, price: 0.3, category: { en: 'Wash' } }, { name: { en: 'Blanket' }, price: 2, category: { en: 'Bedding' } }, { name: { en: 'Curtains' }, category: { en: 'Bedding' } }];
  const o = S.order({ 0: 3, 1: 1 }, sv, 'OMR', 'en'); assert.equal(o.total, 2.9); assert.equal(o.text, 'Hello, I would like to order:\n3 × Shirt = 0.900 RO\n1 × Blanket = 2.000 RO\nTotal: 2.900 RO');
  assert.ok(!/Total/.test(S.order({ 2: 1 }, sv, 'OMR', 'en').text)); assert.equal(S.order({}, sv, 'OMR', 'en').text, '');
  assert.match(S.order({ 0: 1 }, sv, 'OMR', 'ar').text, /^مرحبًا/);
  assert.deepEqual(S.categories(sv, 'en'), ['Wash', 'Bedding']); assert.deepEqual(S.findServices(sv, 'bla', '', 'en').map(x => x.i), [1]); assert.deepEqual(S.findServices(sv, '', 'Bedding', 'en').map(x => x.i), [1, 2]); assert.deepEqual(S.findServices(sv, 'قميص', '', 'ar').map(x => x.i), [0]);
  assert.ok(S.offerActive({ text: 'x', until: '2027-01-10' }, '2027-01-01')); assert.ok(!S.offerActive({ text: 'x', until: '2026-12-01' }, '2027-01-01'));
  assert.equal(S.faqLd({ faq: [{ q: { en: 'Q?' }, a: { en: 'A.' } }] }).mainEntity[0].acceptedAnswer.text, 'A.');
  assert.equal(S.validate({ name: { en: 'x' }, accent: 'red', closures: [{ date: 'soon' }], gallery: [{ src: 'http://x' }], faq: [{}], offer: { until: 'x' } }).length, 5);
  assert.match(S.jsonld(site).priceRange, /0.150 RO - 2.000 RO/);
});
