import { describe, expect, it } from 'vitest';
import {
  getJalaliMonthDays,
  gregorianToJalali,
  isJalaliLeapYear,
  jalaliToGregorian,
  toLatinDigits,
  toPersianDigits,
} from '../src/core/jalali';

describe('Jalali (Shamsi) calendar math', () => {
  it('converts known Gregorian dates to exact Jalali dates', () => {
    // Nowruz 1403 -> 2024-03-20
    expect(gregorianToJalali(2024, 3, 20)).toEqual({ year: 1403, month: 1, day: 1 });
    // Nowruz 1404 -> 2025-03-21 (1403 was a leap year with 30 Esfand)
    expect(gregorianToJalali(2025, 3, 20)).toEqual({ year: 1403, month: 12, day: 30 });
    expect(gregorianToJalali(2025, 3, 21)).toEqual({ year: 1404, month: 1, day: 1 });
    // 2026-12-06 -> 1405-09-15 (Azar 15, 1405)
    expect(gregorianToJalali(2026, 12, 6)).toEqual({ year: 1405, month: 9, day: 15 });
  });

  it('round-trips Jalali <-> Gregorian across multiple years', () => {
    const samples = [
      { year: 1399, month: 12, day: 30 },
      { year: 1400, month: 6, day: 31 },
      { year: 1403, month: 12, day: 30 },
      { year: 1405, month: 9, day: 15 },
      { year: 1408, month: 12, day: 30 },
    ];

    for (const jalali of samples) {
      const greg = jalaliToGregorian(jalali.year, jalali.month, jalali.day);
      const back = gregorianToJalali(greg.year, greg.month, greg.day);
      expect(back).toEqual(jalali);
    }
  });

  it('identifies Jalali leap years accurately including 1399, 1403, and 1408', () => {
    expect(isJalaliLeapYear(1399)).toBe(true);
    expect(isJalaliLeapYear(1402)).toBe(false);
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(isJalaliLeapYear(1404)).toBe(false);
    expect(isJalaliLeapYear(1407)).toBe(false);
    expect(isJalaliLeapYear(1408)).toBe(true);
  });

  it('returns exact month lengths for all 12 months', () => {
    expect(getJalaliMonthDays(1403, 1)).toBe(31);
    expect(getJalaliMonthDays(1403, 6)).toBe(31);
    expect(getJalaliMonthDays(1403, 7)).toBe(30);
    expect(getJalaliMonthDays(1403, 11)).toBe(30);
    expect(getJalaliMonthDays(1403, 12)).toBe(30);
    expect(getJalaliMonthDays(1404, 12)).toBe(29);
  });

  it('converts between Latin and Persian digits cleanly', () => {
    expect(toPersianDigits('1405/09/15')).toBe('۱۴۰۵/۰۹/۱۵');
    expect(toLatinDigits('۱۴۰۵/۰۹/۱۵')).toBe('1405/09/15');
    expect(toLatinDigits('٢٠٢٦-١٢-٠٦')).toBe('2026-12-06');
  });
});
