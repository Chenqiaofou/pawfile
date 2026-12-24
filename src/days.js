// Days, holidays and birthdays. A day is a text like 2027-02-06, always in the time zone of the person.
const MINUTE = 60e3, DAY = 864e5;

export const dayAt = (time, offset = 0) => new Date(+new Date(time) + offset * MINUTE).toISOString().slice(0, 10);
export const hourAt = (time, offset = 0) => new Date(+new Date(time) + offset * MINUTE).getUTCHours();
export const between = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);        // from a to b, in days
export const plus = (day, n) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);

// First day of the lunar year, from the tables of the Hong Kong Observatory. Do not use the Chinese calendar built
// into JavaScript for this: in 2027 the new moon comes four minutes before midnight, and it is a day off
export const LUNAR = ['2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08', '2036-01-28', '2037-02-15', '2038-02-04', '2039-01-24', '2040-02-12'];

export function holidayOn(day) {
  const date = day.slice(5);
  if (date >= '12-20' && date <= '12-26') return 'christmas';
  if (date === '12-31' || date <= '01-02') return 'newyear';
  const first = LUNAR.find(d => d.slice(0, 4) === day.slice(0, 4)), since = first ? between(first, day) : NaN;
  return since >= -1 && since <= 6 ? 'spring' : null;                                      // from the evening before to the seventh day
}

const leap = y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
// how many years ago today the account was made; 0 on every other day
export function birthdayOn(day, made) {
  const year = +day.slice(0, 4), age = year - +made.slice(0, 4);
  const date = made.slice(5) === '02-29' && !leap(year) ? '02-28' : made.slice(5);
  return age > 0 && day.slice(5) === date ? age : 0;
}
