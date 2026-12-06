import { getJalaliMonthDays, gregorianToJalali, jalaliToGregorian } from './jalali';
import type { CalendarDate, CalendarType } from './types';

const GREGORIAN_MONTH_DAYS: readonly number[] = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const FEBRUARY_MONTH = 2;
const LEAP_FEBRUARY_DAYS = 29;
const MONTHS_PER_YEAR = 12;
const DAYS_PER_WEEK = 7;

const JALALI_MONTH_NAMES_FA: readonly string[] = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

const JALALI_MONTH_NAMES_EN: readonly string[] = [
  'Farvardin',
  'Ordibehesht',
  'Khordad',
  'Tir',
  'Mordad',
  'Shahrivar',
  'Mehr',
  'Aban',
  'Azar',
  'Dey',
  'Bahman',
  'Esfand',
];

const JALALI_MONTH_SHORT_EN: readonly string[] = [
  'Far',
  'Ord',
  'Kho',
  'Tir',
  'Mor',
  'Sha',
  'Meh',
  'Aba',
  'Aza',
  'Dey',
  'Bah',
  'Esf',
];

const PERSIAN_WEEKDAYS_NARROW: readonly string[] = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
const PERSIAN_WEEKDAYS_SHORT: readonly string[] = [
  'یکش',
  'دوش',
  'سه‌ش',
  'چهار',
  'پنج',
  'جمعه',
  'شنبه',
];
const PERSIAN_WEEKDAYS_LONG: readonly string[] = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنج‌شنبه',
  'جمعه',
  'شنبه',
];

export interface CalendarAdapter {
  readonly type: CalendarType;
  fromNativeDate(date: Date): CalendarDate;
  toNativeDate(calendarDate: CalendarDate): Date;
  getDaysInMonth(year: number, month: number): number;
  getMonthNames(locale: string, style: 'long' | 'short'): readonly string[];
  getWeekdayNames(
    locale: string,
    firstDayOfWeek: number,
    style: 'narrow' | 'short' | 'long',
  ): readonly string[];
  getDefaultFirstDayOfWeek(locale: string): number;
  isValidCalendarDate(calendarDate: CalendarDate): boolean;
}

function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function createLocalMidnightDate(year: number, month: number, day: number): Date {
  const date = new Date(year, month - 1, day, 0, 0, 0, 0);
  date.setFullYear(year);
  return date;
}

function formatIntlMonthNames(locale: string, style: 'long' | 'short'): readonly string[] {
  try {
    const formatter = new Intl.DateTimeFormat(locale, { month: style, timeZone: 'UTC' });
    return Array.from({ length: MONTHS_PER_YEAR }, (_, index) =>
      formatter.format(new Date(Date.UTC(2024, index, 15))),
    );
  } catch {
    const fallback = new Intl.DateTimeFormat('en-US', { month: style, timeZone: 'UTC' });
    return Array.from({ length: MONTHS_PER_YEAR }, (_, index) =>
      fallback.format(new Date(Date.UTC(2024, index, 15))),
    );
  }
}

function formatIntlWeekdayNames(
  locale: string,
  firstDayOfWeek: number,
  style: 'narrow' | 'short' | 'long',
): readonly string[] {
  // 2024-01-07 is a Sunday (dayOfWeek = 0).
  const baseSundayUtc = Date.UTC(2024, 0, 7);
  const msPerDay = 86_400_000;
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat(locale, { weekday: style, timeZone: 'UTC' });
  } catch {
    formatter = new Intl.DateTimeFormat('en-US', { weekday: style, timeZone: 'UTC' });
  }

  return Array.from({ length: DAYS_PER_WEEK }, (_, offset) => {
    const dayIndex = (firstDayOfWeek + offset) % DAYS_PER_WEEK;
    return formatter.format(new Date(baseSundayUtc + dayIndex * msPerDay));
  });
}

function rotateWeekdays(names: readonly string[], firstDayOfWeek: number): readonly string[] {
  return Array.from({ length: DAYS_PER_WEEK }, (_, offset) => {
    const index = (firstDayOfWeek + offset) % DAYS_PER_WEEK;
    return names[index] ?? '';
  });
}

function isPersianLocale(locale: string): boolean {
  return locale.toLowerCase().startsWith('fa');
}

class GregorianCalendarAdapter implements CalendarAdapter {
  readonly type: CalendarType = 'gregorian';

  fromNativeDate(date: Date): CalendarDate {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }

  toNativeDate(calendarDate: CalendarDate): Date {
    return createLocalMidnightDate(calendarDate.year, calendarDate.month, calendarDate.day);
  }

  getDaysInMonth(year: number, month: number): number {
    if (month === FEBRUARY_MONTH && isGregorianLeapYear(year)) {
      return LEAP_FEBRUARY_DAYS;
    }
    return GREGORIAN_MONTH_DAYS[month - 1] ?? 30;
  }

  getMonthNames(locale: string, style: 'long' | 'short'): readonly string[] {
    return formatIntlMonthNames(locale, style);
  }

  getWeekdayNames(
    locale: string,
    firstDayOfWeek: number,
    style: 'narrow' | 'short' | 'long',
  ): readonly string[] {
    return formatIntlWeekdayNames(locale, firstDayOfWeek, style);
  }

  getDefaultFirstDayOfWeek(locale: string): number {
    const normalized = locale.toLowerCase();
    if (normalized.startsWith('fa') || normalized.startsWith('ar')) {
      return 6;
    }
    if (
      normalized === 'en-us' ||
      normalized === 'en' ||
      normalized.startsWith('ja') ||
      normalized.startsWith('ko')
    ) {
      return 0;
    }
    return 1;
  }

  isValidCalendarDate(calendarDate: CalendarDate): boolean {
    if (calendarDate.month < 1 || calendarDate.month > MONTHS_PER_YEAR) {
      return false;
    }
    const maxDay = this.getDaysInMonth(calendarDate.year, calendarDate.month);
    return calendarDate.day >= 1 && calendarDate.day <= maxDay;
  }
}

class JalaliCalendarAdapter implements CalendarAdapter {
  readonly type: CalendarType = 'jalali';

  fromNativeDate(date: Date): CalendarDate {
    return gregorianToJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  }

  toNativeDate(calendarDate: CalendarDate): Date {
    const gregorian = jalaliToGregorian(calendarDate.year, calendarDate.month, calendarDate.day);
    return createLocalMidnightDate(gregorian.year, gregorian.month, gregorian.day);
  }

  getDaysInMonth(year: number, month: number): number {
    return getJalaliMonthDays(year, month);
  }

  getMonthNames(locale: string, style: 'long' | 'short'): readonly string[] {
    if (isPersianLocale(locale)) {
      return JALALI_MONTH_NAMES_FA;
    }
    return style === 'short' ? JALALI_MONTH_SHORT_EN : JALALI_MONTH_NAMES_EN;
  }

  getWeekdayNames(
    locale: string,
    firstDayOfWeek: number,
    style: 'narrow' | 'short' | 'long',
  ): readonly string[] {
    if (isPersianLocale(locale)) {
      const source =
        style === 'narrow'
          ? PERSIAN_WEEKDAYS_NARROW
          : style === 'short'
            ? PERSIAN_WEEKDAYS_SHORT
            : PERSIAN_WEEKDAYS_LONG;
      return rotateWeekdays(source, firstDayOfWeek);
    }
    return formatIntlWeekdayNames(locale, firstDayOfWeek, style);
  }

  getDefaultFirstDayOfWeek(_locale: string): number {
    return 6;
  }

  isValidCalendarDate(_calendarDate: CalendarDate): boolean {
    if (_calendarDate.month < 1 || _calendarDate.month > MONTHS_PER_YEAR) {
      return false;
    }
    const maxDay = this.getDaysInMonth(_calendarDate.year, _calendarDate.month);
    return _calendarDate.day >= 1 && _calendarDate.day <= maxDay;
  }
}

const ADAPTERS: Record<CalendarType, CalendarAdapter> = {
  gregorian: new GregorianCalendarAdapter(),
  jalali: new JalaliCalendarAdapter(),
};

/**
 * Returns the calendar adapter implementation for the requested calendar system.
 */
export function getCalendarAdapter(calendar: CalendarType): CalendarAdapter {
  return ADAPTERS[calendar];
}
