export type CalendarType = 'gregorian' | 'jalali';

export type PickerMode = 'single' | 'range' | 'multiple';

export type PickerTheme = 'light' | 'dark' | 'auto';

export type PickerSize = 'sm' | 'md' | 'lg';

export type PickerView = 'days' | 'months' | 'years';

export type ValueType = 'date' | 'iso' | 'timestamp';

export type TextDirection = 'auto' | 'ltr' | 'rtl';

export type PrimitiveDateValue = Date | string | number;

export type DateInput = PrimitiveDateValue | null | undefined;

export interface CalendarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

export interface TimeValue {
  readonly hours: number;
  readonly minutes: number;
}

export interface DateRangeValue<T = Date> {
  readonly start: T | null;
  readonly end: T | null;
}

export type DatepickerValue =
  | PrimitiveDateValue
  | DateRangeValue<PrimitiveDateValue>
  | ReadonlyArray<PrimitiveDateValue>
  | null;

export type DayDisabledFn = (date: Date) => boolean;

export interface DatePreset {
  readonly id: string;
  readonly label: string;
  readonly getValue: () => Date | DateRangeValue<Date>;
}

export interface CalendarDayCell {
  readonly key: string;
  readonly date: Date;
  readonly calendarDate: CalendarDate;
  readonly dayNumber: number;
  readonly displayLabel: string;
  readonly isCurrentMonth: boolean;
  readonly isToday: boolean;
  readonly isSelected: boolean;
  readonly isRangeStart: boolean;
  readonly isRangeEnd: boolean;
  readonly isInRange: boolean;
  readonly isPreviewInRange: boolean;
  readonly isDisabled: boolean;
  readonly isWeekend: boolean;
  readonly ariaLabel: string;
}

export interface CalendarMonthCell {
  readonly month: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly isCurrent: boolean;
  readonly isSelected: boolean;
  readonly isDisabled: boolean;
}

export interface CalendarYearCell {
  readonly year: number;
  readonly displayLabel: string;
  readonly isCurrent: boolean;
  readonly isSelected: boolean;
  readonly isDisabled: boolean;
}

export interface MonthPanelGrid {
  readonly year: number;
  readonly month: number;
  readonly monthLabel: string;
  readonly yearLabel: string;
  readonly weeks: ReadonlyArray<ReadonlyArray<CalendarDayCell>>;
  readonly weekNumbers: ReadonlyArray<number>;
}

export interface EasyDatepickerConfig {
  readonly calendar?: CalendarType;
  readonly locale?: string;
  readonly valueType?: ValueType;
  readonly format?: string;
  readonly firstDayOfWeek?: number | null;
  readonly theme?: PickerTheme;
  readonly size?: PickerSize;
  readonly dir?: TextDirection;
  readonly showTodayButton?: boolean;
  readonly clearable?: boolean;
  readonly persianDigits?: boolean;
  readonly use24Hour?: boolean;
  readonly minuteStep?: number;
  readonly closeOnSelect?: boolean;
  readonly showCalendarSwitch?: boolean;
  readonly showSecondaryDate?: boolean;
}

export interface DateValidationErrors {
  readonly invalidDate?: { readonly raw: string };
  readonly minDate?: { readonly min: Date; readonly actual: Date };
  readonly maxDate?: { readonly max: Date; readonly actual: Date };
  readonly disabledDate?: { readonly actual: Date };
  readonly invalidRange?: { readonly start: Date; readonly end: Date };
}
