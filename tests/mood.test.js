import test from 'node:test';
import assert from 'node:assert/strict';
import { between, birthdayOn, dayAt, holidayOn, LUNAR, plus } from '../src/days.js';
import { mealFor, mood, read } from '../src/mood.js';

const NOON = Date.parse('2026-06-15T12:00:00Z'), HOUR = 36e5, DAY = 864e5;
const run = (from, n, each = 2) => Object.fromEntries(Array.from({ length: n }, (_, i) => [plus(from, -i), each]));
// somebody with an old account, whose pet moved in long ago
const facts = more => ({ now: NOON, offset: 0, days: {}, made: '2019-03-03T10:00:00Z', stars: [], merged: null, adopted: '2025-01-01T00:00:00Z', ...more });
const scene = more => mood(facts(more)).scene;
const ago = ms => new Date(NOON - ms).toISOString();

test('a commit today is dinner, and more commits fill the bowl', () => {
  assert.equal(scene({ days: run('2026-06-15', 2) }), 'dinner');
  assert.deepEqual([1, 2, 4, 6, 9, 14, 24, 25, 40000].map(mealFor), [2, 3, 4, 5, 6, 7, 8, 9, 9]);
});

test('quiet days: idle, then nodding off, then asleep', () => {
  const quiet = n => scene({ days: run(plus('2026-06-15', -n), 3) });
  assert.deepEqual([1, 3, 4, 13, 14, 200].map(quiet), ['idle', 'idle', 'doze', 'doze', 'sleep', 'sleep']);
});

test('a streak counts through yesterday, because today is not over', () => {
  assert.equal(scene({ days: run('2026-06-14', 7) }), 'trick');
  assert.equal(scene({ days: run('2026-06-14', 6) }), 'idle');
  assert.equal(scene({ days: run('2026-06-13', 30) }), 'idle');
  assert.equal(read(facts({ days: run('2026-06-15', 366) })).streak, 366);
});

test('coming back is a party, but only on the first day and only after a real absence', () => {
  const back = gap => mood(facts({ now: '2026-06-15T01:00:00Z', days: { '2026-06-15': 1, [plus('2026-06-15', -gap - 1)]: 4 } })).scene;
  assert.deepEqual([6, 7, 100].map(back), ['dinner', 'hello', 'hello']);
  assert.equal(mood(facts({ now: '2026-06-15T01:00:00Z', days: { '2026-06-15': 1 } })).scene, 'hello', 'nothing else in the whole year');
  assert.equal(mood(facts({ now: '2026-06-15T01:00:00Z', days: { '2026-06-15': 1, '2026-06-14': 1, '2026-05-01': 1 } })).scene, 'dinner', 'second day');
  assert.equal(mood(facts({ now: '2026-06-15T01:00:00Z', made: '2026-06-10T00:00:00Z', days: { '2026-06-15': 1 } })).scene, 'dinner', 'a new account was not away');
});

test('stars and merged pull requests last a day, and the newest one comes first', () => {
  assert.equal(scene({ stars: [ago(HOUR)] }), 'star');
  assert.equal(scene({ stars: [ago(25 * HOUR)] }), 'sleep');
  assert.equal(scene({ merged: ago(23 * HOUR) }), 'treat');
  assert.equal(scene({ merged: ago(HOUR), stars: [ago(2 * HOUR)] }), 'treat');
  assert.equal(scene({ merged: ago(2 * HOUR), stars: [ago(HOUR)] }), 'star');
  assert.equal(mood(facts({ stars: [ago(HOUR), ago(2 * HOUR), ago(30 * HOUR)] })).stars, 2);
  assert.equal(scene({ stars: [ago(-60e3)] }), 'star', 'the clocks of two computers are never the same');
});

test('when several good things happen on one day they take turns', () => {
  const at = h => mood(facts({ now: `2026-06-15T${String(h).padStart(2, '0')}:30:00Z`, days: run('2026-06-15', 9), merged: '2026-06-14T18:00:00Z', stars: ['2026-06-14T17:30:00Z'] })).scene;
  assert.deepEqual(new Set([0, 3, 6, 9, 12, 15].map(at)), new Set(['star', 'treat', 'trick', 'dinner']));
  assert.equal(at(4), at(5), 'and nobody changes their mind within the same three hours');
});

test('birthday of the account, also for somebody born on the 29th of February', () => {
  assert.equal(scene({ made: '2019-06-15T10:00:00Z', days: run('2026-06-15', 9) }), 'birthday');
  assert.equal(mood(facts({ made: '2019-06-15T10:00:00Z' })).years, 7);
  assert.equal(scene({ made: '2026-06-15T10:00:00Z', days: run('2026-06-15', 1) }), 'dinner', 'the day it was made is not a birthday');
  assert.equal(birthdayOn('2027-02-28', '2024-02-29'), 3);
  assert.equal(birthdayOn('2027-03-01', '2024-02-29'), 0);
  assert.equal(birthdayOn('2028-02-29', '2024-02-29'), 4);
  assert.equal(birthdayOn('2028-02-28', '2024-02-29'), 0);
});

test('a day begins and ends where the person lives', () => {
  const late = '2026-06-15T23:30:00Z';                                         // already the 16th in Shanghai, still the 15th in New York
  const at = (offset, days) => mood(facts({ now: late, offset, days }));
  assert.equal(at(480, { '2026-06-16': 3, '2026-06-15': 1 }).count, 3);
  assert.equal(at(-240, { '2026-06-15': 1 }).count, 1);
  assert.equal(at(-240, { '2026-06-16': 3, '2026-06-15': 1 }).count, 4, 'a day from the future is today');
  assert.equal(mood(facts({ now: '2026-06-15T02:00:00Z', offset: -420, days: run('2026-06-14', 2) })).scene, 'dinner', 'evening of the 14th in Denver');
  assert.equal(mood(facts({ now: '2026-06-14T22:00:00Z', offset: 120, made: '2020-06-14T23:30:00Z' })).years, 6, 'born after midnight over there');
  assert.equal(dayAt('2026-06-15T18:29:00Z', 330), '2026-06-15'); assert.equal(dayAt('2026-06-15T18:30:00Z', 330), '2026-06-16');
});

test('moving in, and nobody has waited longer than they have lived here', () => {
  assert.equal(scene({ adopted: null, days: run('2026-06-15', 9) }), 'arrive');
  assert.equal(scene({ adopted: ago(11 * HOUR) }), 'arrive');
  assert.equal(scene({ adopted: ago(13 * HOUR), days: run('2026-06-15', 1) }), 'dinner', 'it cannot have missed somebody it did not know');
  assert.equal(mood(facts({ now: '2026-06-15T01:00:00Z', adopted: '2026-06-05T00:00:00Z', days: run('2026-06-15', 1) })).scene, 'hello');
  assert.equal(scene({ adopted: ago(3 * DAY) }), 'idle');
  assert.equal(scene({ adopted: ago(5 * DAY) }), 'doze');
  assert.equal(scene({ adopted: ago(20 * DAY) }), 'sleep');
});

test('a new account that has done nothing yet is not asleep', () => {
  assert.equal(scene({ made: ago(2 * DAY), adopted: '2020-01-01T00:00:00Z' }), 'idle');
  assert.equal(mood({ now: NOON, days: {}, adopted: ago(DAY) }).scene, 'idle', 'and it works when almost nothing is known');
});

test('holidays', () => {
  const on = d => holidayOn(d);
  assert.deepEqual(['2026-12-19', '2026-12-20', '2026-12-26', '2026-12-27', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'].map(on), [null, 'christmas', 'christmas', null, 'newyear', 'newyear', 'newyear', null]);
  assert.deepEqual(['2027-02-04', '2027-02-05', '2027-02-06', '2027-02-12', '2027-02-13'].map(on), [null, 'spring', 'spring', 'spring', null]);
  assert.equal(on('2055-02-01'), null, 'after the list ends there is simply no lantern');
  assert.equal(mood(facts({ now: '2027-02-06T12:00:00Z' })).year, 2027);
  // the list comes from the Hong Kong Observatory; the calendar inside Node is close enough to catch a slip of the pen
  const chinese = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  for (const d of LUNAR) assert.ok([-1, 0, 1].some(n => chinese.format(new Date(`${plus(d, n)}T12:00:00Z`)) === '1/1'), d);
  assert.equal(between('2026-12-31', '2027-02-06'), 37);
});
