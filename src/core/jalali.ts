import type { CalendarDate } from './types';

const JALALI_BREAKS: readonly number[] = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181,
  1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

const JALALI_DAYS_IN_FIRST_HALF_MONTH = 31;
const JALALI_DAYS_IN_SECOND_HALF_MONTH = 30;
const JALALI_COMMON_ESFAND_DAYS = 29;
const JALALI_LEAP_ESFAND_DAYS = 30;
const FIRST_HALF_MONTH_COUNT = 6;
const ESFAND_MONTH = 12;

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const ARABIC_INDIC_OFFSET = 0x0660;
const PERSIAN_DIGIT_OFFSET = 0x06f0;

interface JalaliCalculation {
  readonly leap: number;
  readonly gy: number;
  readonly march: number;
}

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - div(a, b) * b;
}

function calculateJalaliParameters(jy: number): JalaliCalculation {
  const bl = JALALI_BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0] ?? -61;
  let jump = 0;

  if (jy < jp || jy >= (JALALI_BREAKS[bl - 1] ?? 3178)) {
    throw new RangeError(`Jalali year ${jy} is out of supported range (-61..3177).`);
  }

  for (let i = 1; i < bl; i += 1) {
    const jm = JALALI_BREAKS[i] ?? 0;
    jump = jm - jp;
    if (jy < jm) {
      break;
    }
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }

  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) {
    leap = 4;
  }

  return { leap, gy, march };
}

function jalaliToJulianDay(jy: number, jm: number, jd: number): number {
  const r = calculateJalaliParameters(jy);
  const gJdn = gregorianToJulianDay(r.gy, 3, r.march);
  return gJdn + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function julianDayToJalali(jdn: number): CalendarDate {
  const gy = julianDayToGregorian(jdn).year;
  let jy = gy - 621;
  const r = calculateJalaliParameters(jy);
  const jdn1f = gregorianToJulianDay(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31);
      const jd = mod(k, 31) + 1;
      return { year: jy, month: jm, day: jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) {
      k += 1;
    }
  }

  const jm = 7 + div(k, 30);
  const jd = mod(k, 30) + 1;
  return { year: jy, month: jm, day: jd };
}

function gregorianToJulianDay(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function julianDayToGregorian(jdn: number): CalendarDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { year: gy, month: gm, day: gd };
}

/**
 * Checks whether a given Jalali (Shamsi) year is a leap year using the
 * Borkowski astronomical break table.
 */
export function isJalaliLeapYear(year: number): boolean {
  return calculateJalaliParameters(year).leap === 0;
}

/**
 * Returns the number of days in a given Jalali (Shamsi) month (1..12).
 */
export function getJalaliMonthDays(year: number, month: number): number {
  if (month <= FIRST_HALF_MONTH_COUNT) {
    return JALALI_DAYS_IN_FIRST_HALF_MONTH;
  }
  if (month < ESFAND_MONTH) {
    return JALALI_DAYS_IN_SECOND_HALF_MONTH;
  }
  return isJalaliLeapYear(year) ? JALALI_LEAP_ESFAND_DAYS : JALALI_COMMON_ESFAND_DAYS;
}

/**
 * Converts a Gregorian calendar date to a Jalali (Shamsi) calendar date.
 */
export function gregorianToJalali(year: number, month: number, day: number): CalendarDate {
  return julianDayToJalali(gregorianToJulianDay(year, month, day));
}

/**
 * Converts a Jalali (Shamsi) calendar date to a Gregorian calendar date.
 */
export function jalaliToGregorian(year: number, month: number, day: number): CalendarDate {
  return julianDayToGregorian(jalaliToJulianDay(year, month, day));
}

/**
 * Converts ASCII digits in a string or number to Persian numerals.
 */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/**
 * Normalizes Persian and Arabic-Indic numerals in a string to ASCII digits.
 */
export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (char) => {
    const code = char.charCodeAt(0);
    if (code >= PERSIAN_DIGIT_OFFSET && code <= PERSIAN_DIGIT_OFFSET + 9) {
      return String(code - PERSIAN_DIGIT_OFFSET);
    }
    return String(code - ARABIC_INDIC_OFFSET);
  });
}
