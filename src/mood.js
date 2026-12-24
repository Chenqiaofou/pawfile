// What happened, and so what the pet is doing. Nothing here talks to the network or draws: facts in, one scene out.
//
// facts = {
//   now:      the time of this run
//   offset:   time zone of the person, in minutes east of Greenwich
//   days:     { '2026-12-24': 5, … } contributions per day, about a year back
//   made:     when the account was made
//   stars:    times of new stars, merged: time of the last merged pull request (or null)
//   adopted:  when the pet moved in (or null: right now)
// }
import { between, birthdayOn, dayAt, holidayOn, hourAt, plus } from './days.js';

export const DOZE = 4, SLEEP = 14, STREAK = 7, AWAY = 7;        // days
const HOUR = 36e5, FRESH = 24 * HOUR, JUST_NOW = 3.5 * HOUR, MOVING_IN = 12 * HOUR;

const meals = [[25, 9], [15, 8], [10, 7], [7, 6], [5, 5], [3, 4], [2, 3], [0, 2]];
export const mealFor = count => meals.find(([least]) => count >= least)[1];

export function read(facts) {
  const now = +new Date(facts.now), offset = facts.offset || 0, today = dayAt(now, offset);
  const count = {};
  // Somebody just east of here may already have a "tomorrow" in the calendar: that is today
  for (const [day, n] of Object.entries(facts.days || {})) if (n > 0) { const d = day > today ? today : day; count[d] = (count[d] || 0) + n; }
  const active = Object.keys(count).sort(), last = active[active.length - 1] || null;

  // the run of days that is still going on: it may end yesterday, because today is not over
  let streak = 0, day = count[today] ? today : plus(today, -1);
  while (count[day]) { streak++; day = plus(day, -1); }
  const first = streak ? plus(day, 1) : null, before = first ? active.filter(d => d < first).pop() : null;

  const made = facts.made ? dayAt(facts.made, offset) : null, age = made ? between(made, today) : 0;
  const moved = facts.adopted ? +new Date(facts.adopted) : now, movedDay = dayAt(moved, offset), home = between(movedDay, today);
  // how long it was quiet before this run of days. A pet can only miss somebody it knew
  const away = !first ? 0 : Math.min(before ? between(before, first) - 1 : age > 30 ? 365 : 0, between(movedDay, first));
  // nobody has been waiting longer than they have lived here
  const quiet = Math.min(last ? between(last, today) : Infinity, Math.max(home, 0), last || age > SLEEP ? Infinity : 1);
  const ago = t => { const a = now - +new Date(t); return a < FRESH && a > -HOUR ? Math.max(a, 0) : Infinity; };
  const stars = (facts.stars || []).filter(t => ago(t) < Infinity);
  return {
    today, hour: hourAt(now, offset), count: count[today] || 0, streak, away, quiet, stars: stars.length, starAgo: Math.min(Infinity, ...stars.map(ago)),
    mergedAgo: facts.merged ? ago(facts.merged) : Infinity, years: made ? birthdayOn(today, made) : 0, movingIn: now - moved < MOVING_IN, holiday: holidayOn(today),
  };
}

export function mood(facts) {
  const f = read(facts), extras = { holiday: f.holiday, year: +f.today.slice(0, 4), years: f.years, stars: f.stars, meal: mealFor(f.count), streak: f.streak, count: f.count, quiet: f.quiet };
  const is = scene => ({ scene, ...extras });
  if (f.movingIn) return is('arrive');
  if (f.years) return is('birthday');

  const today = [];
  if (f.stars) today.push('star');
  if (f.mergedAgo < Infinity) today.push('treat');
  if (f.count && f.streak <= 1 && f.away >= AWAY) today.push('hello');
  if (f.streak >= STREAK) today.push('trick');
  if (f.count) today.push('dinner');
  if (today.length) {
    // something that happened a moment ago comes first; after that, the good things of the day take turns
    const news = [['star', f.starAgo], ['treat', f.mergedAgo]].filter(([, ago]) => ago < JUST_NOW).sort((a, b) => a[1] - b[1])[0];
    return is(news ? news[0] : today[Math.floor(f.hour / 3) % today.length]);
  }
  return is(f.quiet >= SLEEP ? 'sleep' : f.quiet >= DOZE ? 'doze' : 'idle');
}
