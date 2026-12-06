import { getCalendarAdapter } from './calendar-adapter';
import { toLatinDigits, toPersianDigits } from './jalali';
import type {
  CalendarDate,
  CalendarDayCell,
  CalendarMonthCell,
  CalendarType,
  CalendarYearCell,
  DateInput,
  DatePreset,
  DateRangeValue,
  DayDisabledFn,
  MonthPanelGrid,
  TimeValue,
} from './types';

const DAYS_PER_WEEK = 7;
const CALENDAR_GRID_WEEKS = 6;
const CALENDAR_GRID_CELLS = DAYS_PER_WEEK * CALENDAR_GRID_WEEKS;
const MONTHS_PER_YEAR = 12;
const YEARS_PER_PAGE = 12;
const ISO_DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const GENERIC_DATE_PATTERN =
  /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/;
const SLASH_MDY_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{1,2}))?$/;

export interface FormatDateOptions {
  readonly calendar?: CalendarType;
  readonly locale?: string;
  readonly format?: string;
  readonly persianDigits?: boolean;
  readonly showTime?: boolean;
  readonly use24Hour?: boolean;
}

export interface BuildMonthGridOptions {
  readonly year: number;
  readonly month: number;
  readonly calendar: CalendarType;
  readonly locale: string;
  readonly firstDayOfWeek: number;
  readonly persianDigits: boolean;
  readonly selectedDates: ReadonlyArray<Date>;
  readonly rangeStart: Date | null;
  readonly rangeEnd: Date | null;
  readonly hoverDate: Date | null;
  readonly minDate: Date | null;
  readonly maxDate: Date | null;
  readonly disabledDates: ReadonlyArray<Date> | DayDisabledFn | null;
  readonly disableWeekends: boolean;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`;
}

function toLocalStartOfDay(date: Date): Date {
  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  normalized.setFullYear(date.getFullYear());
  return normalized;
}

/**
 * Converts any supported external date input into a local-midnight Date, or null if invalid.
 */
export function coerceToLocalDate(input: DateInput): Date | null {
  if (input === null || input === undefined || input === '') {
    return null;
  }

  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : new Date(input.getTime());
  }

  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      return null;
    }
    const parsed = new Date(input);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const trimmed = toLatinDigits(input.trim());
  const isoOnly = ISO_DATE_ONLY_PATTERN.exec(trimmed);
  if (isoOnly) {
    const year = Number(isoOnly[1]);
    const month = Number(isoOnly[2]);
    const day = Number(isoOnly[3]);
    const local = new Date(year, month - 1, day, 0, 0, 0, 0);
    local.setFullYear(year);
    return local.getFullYear() === year && local.getMonth() === month - 1 && local.getDate() === day
      ? local
      : null;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Strips the time component from a Date, returning a new Date at local midnight.
 */
export function stripTime(date: Date): Date {
  return toLocalStartOfDay(date);
}

/**
 * Compares two dates by calendar day only (ignoring time of day).
 */
export function compareDays(a: Date, b: Date): number {
  const aTime = toLocalStartOfDay(a).getTime();
  const bTime = toLocalStartOfDay(b).getTime();
  if (aTime === bTime) {
    return 0;
  }
  return aTime < bTime ? -1 : 1;
}

/**
 * Checks whether two dates fall on the same local calendar day.
 */
export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) {
    return false;
  }
  return compareDays(a, b) === 0;
}

/**
 * Adds a signed number of days to a Date without mutating the original.
 */
export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * Shifts a calendar year/month pair by a signed number of months.
 */
export function shiftCalendarMonth(
  year: number,
  month: number,
  deltaMonths: number,
): { readonly year: number; readonly month: number } {
  const zeroBasedTotal = year * MONTHS_PER_YEAR + (month - 1) + deltaMonths;
  const nextYear = Math.floor(zeroBasedTotal / MONTHS_PER_YEAR);
  const nextMonth = ((zeroBasedTotal % MONTHS_PER_YEAR) + MONTHS_PER_YEAR) % MONTHS_PER_YEAR + 1;
  return { year: nextYear, month: nextMonth };
}

/**
 * Extracts hours and minutes from a Date, defaulting to 00:00 if null.
 */
export function extractTime(date: Date | null | undefined): TimeValue {
  if (!date) {
    return { hours: 0, minutes: 0 };
  }
  return { hours: date.getHours(), minutes: date.getMinutes() };
}

/**
 * Returns a new Date combining the calendar day from `date` with `time`.
 */
export function applyTime(date: Date, time: TimeValue): Date {
  const next = toLocalStartOfDay(date);
  next.setHours(time.hours, time.minutes, 0, 0);
  return next;
}

/**
 * Formats a Date into a display string according to the active calendar and format tokens.
 */
export function formatDate(date: Date | null | undefined, options: FormatDateOptions = {}): string {
  if (!date || Number.isNaN(date.getTime())) {
    return '';
  }

  const calendar = options.calendar ?? 'gregorian';
  const locale = options.locale ?? (calendar === 'jalali' ? 'fa-IR' : 'en-US');
  const datePart = calendar === 'jalali' ? 'yyyy/MM/dd' : 'yyyy-MM-dd';
  const defaultFormat = options.showTime
    ? options.use24Hour === false
      ? `${datePart} hh:mm a`
      : `${datePart} HH:mm`
    : datePart;
  const pattern = options.format || defaultFormat;

  const adapter = getCalendarAdapter(calendar);
  const calDate = adapter.fromNativeDate(date);
  const longMonths = adapter.getMonthNames(locale, 'long');
  const shortMonths = adapter.getMonthNames(locale, 'short');

  const hours24 = date.getHours();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = date.getMinutes();
  const amPm = hours24 < 12 ? (locale.toLowerCase().startsWith('fa') ? 'ق.ظ' : 'AM') : locale.toLowerCase().startsWith('fa') ? 'ب.ظ' : 'PM';

  const tokenMap: Record<string, string> = {
    yyyy: String(calDate.year).padStart(4, '0'),
    yy: String(calDate.year).slice(-2).padStart(2, '0'),
    MMMM: longMonths[calDate.month - 1] ?? String(calDate.month),
    MMM: shortMonths[calDate.month - 1] ?? String(calDate.month),
    MM: padTwo(calDate.month),
    M: String(calDate.month),
    dd: padTwo(calDate.day),
    d: String(calDate.day),
    HH: padTwo(hours24),
    H: String(hours24),
    hh: padTwo(hours12),
    h: String(hours12),
    mm: padTwo(minutes),
    m: String(minutes),
    a: amPm,
  };

  const formatted = pattern.replace(
    /yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|H|hh|h|mm|m|a/g,
    (token) => tokenMap[token] ?? token,
  );

  return options.persianDigits ? toPersianDigits(formatted) : formatted;
}

/**
 * Parses a typed date string (in either Gregorian or Jalali format) into a local Date.
 */
export function parseDateInput(
  rawValue: string,
  calendar: CalendarType = 'gregorian',
): Date | null {
  const trimmed = toLatinDigits(rawValue).trim();
  if (!trimmed) {
    return null;
  }

  const adapter = getCalendarAdapter(calendar);

  const ymdMatch = GENERIC_DATE_PATTERN.exec(trimmed);
  if (ymdMatch) {
    const calDate: CalendarDate = {
      year: Number(ymdMatch[1]),
      month: Number(ymdMatch[2]),
      day: Number(ymdMatch[3]),
    };
    if (!adapter.isValidCalendarDate(calDate)) {
      return null;
    }
    const nativeDate = adapter.toNativeDate(calDate);
    if (ymdMatch[4] !== undefined && ymdMatch[5] !== undefined) {
      const hours = Number(ymdMatch[4]);
      const minutes = Number(ymdMatch[5]);
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return null;
      }
      nativeDate.setHours(hours, minutes, 0, 0);
    }
    return nativeDate;
  }

  const mdyMatch = SLASH_MDY_PATTERN.exec(trimmed);
  if (mdyMatch) {
    const calDate: CalendarDate = {
      year: Number(mdyMatch[3]),
      month: Number(mdyMatch[1]),
      day: Number(mdyMatch[2]),
    };
    if (!adapter.isValidCalendarDate(calDate)) {
      return null;
    }
    const nativeDate = adapter.toNativeDate(calDate);
    if (mdyMatch[4] !== undefined && mdyMatch[5] !== undefined) {
      const hours = Number(mdyMatch[4]);
      const minutes = Number(mdyMatch[5]);
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return null;
      }
      nativeDate.setHours(hours, minutes, 0, 0);
    }
    return nativeDate;
  }

  if (calendar === 'gregorian') {
    const fallback = new Date(trimmed);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }

  return null;
}

/**
 * Determines whether a given local date is disabled by minDate, maxDate, weekends, or disabledDates.
 */
export function isDateDisabled(
  date: Date,
  options: {
    readonly minDate?: Date | null;
    readonly maxDate?: Date | null;
    readonly disabledDates?: ReadonlyArray<Date> | DayDisabledFn | null;
    readonly disableWeekends?: boolean;
    readonly calendar?: CalendarType;
  },
): boolean {
  const candidate = toLocalStartOfDay(date);

  if (options.minDate && compareDays(candidate, options.minDate) < 0) {
    return true;
  }
  if (options.maxDate && compareDays(candidate, options.maxDate) > 0) {
    return true;
  }

  if (options.disableWeekends) {
    const dayOfWeek = candidate.getDay();
    const isWeekend =
      options.calendar === 'jalali' ? dayOfWeek === 5 : dayOfWeek === 0 || dayOfWeek === 6;
    if (isWeekend) {
      return true;
    }
  }

  if (typeof options.disabledDates === 'function') {
    return options.disabledDates(new Date(candidate.getTime()));
  }

  if (Array.isArray(options.disabledDates)) {
    return options.disabledDates.some((disabled) => isSameDay(disabled, candidate));
  }

  return false;
}

function isWeekendDay(date: Date, calendar: CalendarType): boolean {
  const day = date.getDay();
  return calendar === 'jalali' ? day === 5 : day === 0 || day === 6;
}

function getIsoWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

/**
 * Builds a complete 6x7 day grid for a calendar month panel with selection and range metadata.
 */
export function buildMonthGrid(options: BuildMonthGridOptions): MonthPanelGrid {
  const adapter = getCalendarAdapter(options.calendar);
  const firstOfMonthNative = adapter.toNativeDate({
    year: options.year,
    month: options.month,
    day: 1,
  });
  const firstDayWeekday = firstOfMonthNative.getDay();
  const leadingDays = (firstDayWeekday - options.firstDayOfWeek + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  const gridStartDate = addDays(firstOfMonthNative, -leadingDays);
  const today = toLocalStartOfDay(new Date());

  const effectivePreviewEnd =
    options.rangeStart && !options.rangeEnd && options.hoverDate ? options.hoverDate : null;

  const previewOrdered =
    options.rangeStart && effectivePreviewEnd
      ? compareDays(options.rangeStart, effectivePreviewEnd) <= 0
        ? { start: options.rangeStart, end: effectivePreviewEnd }
        : { start: effectivePreviewEnd, end: options.rangeStart }
      : null;

  const selectedKeys = new Set(options.selectedDates.map(toDayKey));
  const weeks: CalendarDayCell[][] = [];
  const weekNumbers: number[] = [];

  for (let weekIndex = 0; weekIndex < CALENDAR_GRID_WEEKS; weekIndex += 1) {
    const weekCells: CalendarDayCell[] = [];
    for (let dayOffset = 0; dayOffset < DAYS_PER_WEEK; dayOffset += 1) {
      const cellIndex = weekIndex * DAYS_PER_WEEK + dayOffset;
      const cellDate = addDays(gridStartDate, cellIndex);
      if (dayOffset === 0) {
        weekNumbers.push(getIsoWeekNumber(cellDate));
      }

      const calDate = adapter.fromNativeDate(cellDate);
      const isCurrentMonth = calDate.year === options.year && calDate.month === options.month;
      const isRangeStart = isSameDay(cellDate, options.rangeStart);
      const isRangeEnd = isSameDay(cellDate, options.rangeEnd);
      const isInRange = Boolean(
        options.rangeStart &&
          options.rangeEnd &&
          compareDays(cellDate, options.rangeStart) > 0 &&
          compareDays(cellDate, options.rangeEnd) < 0,
      );
      const isPreviewInRange = Boolean(
        previewOrdered &&
          compareDays(cellDate, previewOrdered.start) >= 0 &&
          compareDays(cellDate, previewOrdered.end) <= 0,
      );
      const isSelected = selectedKeys.has(toDayKey(cellDate)) || isRangeStart || isRangeEnd;
      const disabled = isDateDisabled(cellDate, {
        minDate: options.minDate,
        maxDate: options.maxDate,
        disabledDates: options.disabledDates,
        disableWeekends: options.disableWeekends,
        calendar: options.calendar,
      });

      const dayString = String(calDate.day);
      const displayLabel = options.persianDigits ? toPersianDigits(dayString) : dayString;

      weekCells.push({
        key: toDayKey(cellDate),
        date: cellDate,
        calendarDate: calDate,
        dayNumber: calDate.day,
        displayLabel,
        isCurrentMonth,
        isToday: isSameDay(cellDate, today),
        isSelected,
        isRangeStart,
        isRangeEnd,
        isInRange,
        isPreviewInRange,
        isDisabled: disabled,
        isWeekend: isWeekendDay(cellDate, options.calendar),
        ariaLabel: formatDate(cellDate, {
          calendar: options.calendar,
          locale: options.locale,
          format: 'd MMMM yyyy',
          persianDigits: options.persianDigits,
        }),
      });
    }
    weeks.push(weekCells);
  }

  const monthNames = adapter.getMonthNames(options.locale, 'long');
  const monthLabel = monthNames[options.month - 1] ?? String(options.month);
  const yearLabel = options.persianDigits ? toPersianDigits(options.year) : String(options.year);

  return {
    year: options.year,
    month: options.month,
    monthLabel,
    yearLabel,
    weeks,
    weekNumbers,
  };
}

/**
 * Builds the 12-month grid for quick month selection.
 */
export function buildMonthSelectionGrid(options: {
  readonly viewYear: number;
  readonly activeMonth: number;
  readonly selectedMonth: CalendarDate | null;
  readonly calendar: CalendarType;
  readonly locale: string;
}): readonly CalendarMonthCell[] {
  const adapter = getCalendarAdapter(options.calendar);
  const todayCal = adapter.fromNativeDate(new Date());
  const longNames = adapter.getMonthNames(options.locale, 'long');
  const shortNames = adapter.getMonthNames(options.locale, 'short');

  return Array.from({ length: MONTHS_PER_YEAR }, (_, index) => {
    const monthNumber = index + 1;
    return {
      month: monthNumber,
      label: longNames[index] ?? String(monthNumber),
      shortLabel: shortNames[index] ?? String(monthNumber),
      isCurrent: todayCal.year === options.viewYear && todayCal.month === monthNumber,
      isSelected:
        options.selectedMonth !== null &&
        options.selectedMonth.year === options.viewYear &&
        options.selectedMonth.month === monthNumber,
      isDisabled: false,
    };
  });
}

/**
 * Builds a 12-year page grid centered around the decade page of `viewYear`.
 */
export function buildYearSelectionGrid(options: {
  readonly yearPageStart: number;
  readonly selectedYear: number | null;
  readonly calendar: CalendarType;
  readonly persianDigits: boolean;
}): readonly CalendarYearCell[] {
  const adapter = getCalendarAdapter(options.calendar);
  const currentYear = adapter.fromNativeDate(new Date()).year;

  return Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
    const year = options.yearPageStart + index;
    return {
      year,
      displayLabel: options.persianDigits ? toPersianDigits(year) : String(year),
      isCurrent: year === currentYear,
      isSelected: options.selectedYear === year,
      isDisabled: false,
    };
  });
}

/**
 * Returns default quick-select presets tailored for single or range selection and localized for Persian/English.
 */
export function buildDefaultPresets(
  mode: 'single' | 'range',
  locale = 'en-US',
  calendar: CalendarType = 'gregorian',
): readonly DatePreset[] {
  const isPersian = locale.toLowerCase().startsWith('fa');

  if (mode === 'single') {
    return [
      {
        id: 'today',
        label: isPersian ? 'امروز' : 'Today',
        getValue: () => toLocalStartOfDay(new Date()),
      },
      {
        id: 'yesterday',
        label: isPersian ? 'دیروز' : 'Yesterday',
        getValue: () => addDays(toLocalStartOfDay(new Date()), -1),
      },
      {
        id: 'tomorrow',
        label: isPersian ? 'فردا' : 'Tomorrow',
        getValue: () => addDays(toLocalStartOfDay(new Date()), 1),
      },
      {
        id: 'next-week',
        label: isPersian ? 'هفته آینده' : 'Next Week',
        getValue: () => addDays(toLocalStartOfDay(new Date()), 7),
      },
    ];
  }

  const adapter = getCalendarAdapter(calendar);

  return [
    {
      id: 'today',
      label: isPersian ? 'امروز' : 'Today',
      getValue: (): DateRangeValue<Date> => {
        const today = toLocalStartOfDay(new Date());
        return { start: today, end: today };
      },
    },
    {
      id: 'last-7-days',
      label: isPersian ? '۷ روز گذشته' : 'Last 7 Days',
      getValue: (): DateRangeValue<Date> => {
        const today = toLocalStartOfDay(new Date());
        return { start: addDays(today, -6), end: today };
      },
    },
    {
      id: 'last-30-days',
      label: isPersian ? '۳۰ روز گذشته' : 'Last 30 Days',
      getValue: (): DateRangeValue<Date> => {
        const today = toLocalStartOfDay(new Date());
        return { start: addDays(today, -29), end: today };
      },
    },
    {
      id: 'this-month',
      label: isPersian ? 'این ماه' : 'This Month',
      getValue: (): DateRangeValue<Date> => {
        const today = toLocalStartOfDay(new Date());
        const calToday = adapter.fromNativeDate(today);
        const start = adapter.toNativeDate({ year: calToday.year, month: calToday.month, day: 1 });
        const days = adapter.getDaysInMonth(calToday.year, calToday.month);
        const end = adapter.toNativeDate({ year: calToday.year, month: calToday.month, day: days });
        return { start, end };
      },
    },
    {
      id: 'last-month',
      label: isPersian ? 'ماه گذشته' : 'Last Month',
      getValue: (): DateRangeValue<Date> => {
        const today = toLocalStartOfDay(new Date());
        const calToday = adapter.fromNativeDate(today);
        const prev = shiftCalendarMonth(calToday.year, calToday.month, -1);
        const start = adapter.toNativeDate({ year: prev.year, month: prev.month, day: 1 });
        const days = adapter.getDaysInMonth(prev.year, prev.month);
        const end = adapter.toNativeDate({ year: prev.year, month: prev.month, day: days });
        return { start, end };
      },
    },
  ];
}
