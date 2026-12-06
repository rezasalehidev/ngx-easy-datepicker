import { describe, expect, it } from 'vitest';
import {
  buildDefaultPresets,
  buildMonthGrid,
  coerceToLocalDate,
  compareDays,
  formatDate,
  isDateDisabled,
  parseDateInput,
  shiftCalendarMonth,
} from '../src/core/date-utils';

describe('Date utilities, formatting, parsing, and grids', () => {
  it('parses ISO YYYY-MM-DD strictly in local time without UTC day shift', () => {
    const parsed = coerceToLocalDate('2026-12-06');
    expect(parsed).not.toBeNull();
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(11);
    expect(parsed?.getDate()).toBe(6);
    expect(parsed?.getHours()).toBe(0);
  });

  it('formats Gregorian and Jalali dates with custom tokens and Persian digits', () => {
    const date = new Date(2026, 11, 6, 14, 30, 0);
    expect(formatDate(date, { format: 'yyyy-MM-dd' })).toBe('2026-12-06');
    expect(formatDate(date, { format: 'MMM d, yyyy hh:mm a', locale: 'en-US' })).toBe(
      'Dec 6, 2026 02:30 PM',
    );
    expect(
      formatDate(date, {
        calendar: 'jalali',
        locale: 'fa-IR',
        format: 'd MMMM yyyy',
        persianDigits: true,
      }),
    ).toBe('۱۵ آذر ۱۴۰۵');
  });

  it('parses typed Gregorian and Jalali user input strings including Persian numerals', () => {
    const greg = parseDateInput('2026-12-06 09:45', 'gregorian');
    expect(greg?.getFullYear()).toBe(2026);
    expect(greg?.getMonth()).toBe(11);
    expect(greg?.getDate()).toBe(6);
    expect(greg?.getHours()).toBe(9);
    expect(greg?.getMinutes()).toBe(45);

    const jalali = parseDateInput('۱۴۰۵/۰۹/۱۵', 'jalali');
    expect(jalali?.getFullYear()).toBe(2026);
    expect(jalali?.getMonth()).toBe(11);
    expect(jalali?.getDate()).toBe(6);

    expect(parseDateInput('1404/12/30', 'jalali')).toBeNull(); // 1404 is not a leap year
    expect(parseDateInput('1403/12/30', 'jalali')).not.toBeNull(); // 1403 is a leap year
  });

  it('builds a 6x7 month grid with range start, in-range, end, and disabled flags', () => {
    const start = new Date(2026, 11, 5);
    const end = new Date(2026, 11, 10);
    const grid = buildMonthGrid({
      year: 2026,
      month: 12,
      calendar: 'gregorian',
      locale: 'en-US',
      firstDayOfWeek: 0,
      persianDigits: false,
      selectedDates: [],
      rangeStart: start,
      rangeEnd: end,
      hoverDate: null,
      minDate: new Date(2026, 11, 3),
      maxDate: new Date(2026, 11, 25),
      disabledDates: null,
      disableWeekends: true,
    });

    expect(grid.weeks).toHaveLength(6);
    expect(grid.weeks[0]).toHaveLength(7);

    const allCells = grid.weeks.flat();
    const dec5 = allCells.find((c) => c.key === '2026-12-05');
    const dec7 = allCells.find((c) => c.key === '2026-12-07');
    const dec10 = allCells.find((c) => c.key === '2026-12-10');
    const dec1 = allCells.find((c) => c.key === '2026-12-01');

    expect(dec5?.isRangeStart).toBe(true);
    expect(dec5?.isDisabled).toBe(true); // Saturday weekend
    expect(dec7?.isInRange).toBe(true);
    expect(dec10?.isRangeEnd).toBe(true);
    expect(dec1?.isDisabled).toBe(true); // before minDate
  });

  it('shifts calendar months cleanly across year boundaries', () => {
    expect(shiftCalendarMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftCalendarMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
  });

  it('validates disabled dates with predicate and Jalali Friday weekend', () => {
    const friday = new Date(2026, 11, 4); // Friday
    const saturday = new Date(2026, 11, 5); // Saturday
    expect(
      isDateDisabled(friday, { disableWeekends: true, calendar: 'jalali' }),
    ).toBe(true);
    expect(
      isDateDisabled(saturday, { disableWeekends: true, calendar: 'jalali' }),
    ).toBe(false);
    expect(
      isDateDisabled(saturday, { disableWeekends: true, calendar: 'gregorian' }),
    ).toBe(true);
  });

  it('builds localized presets for English and Persian range pickers', () => {
    const enPresets = buildDefaultPresets('range', 'en-US', 'gregorian');
    expect(enPresets.map((p) => p.id)).toContain('last-7-days');
    const last7 = enPresets.find((p) => p.id === 'last-7-days')?.getValue();
    expect(last7 && 'start' in last7 && last7.start && last7.end).toBeTruthy();
    if (last7 && 'start' in last7 && last7.start && last7.end) {
      expect(compareDays(last7.start, last7.end)).toBeLessThanOrEqual(0);
    }

    const faPresets = buildDefaultPresets('range', 'fa-IR', 'jalali');
    expect(faPresets[0]?.label).toBe('امروز');
  });
});
