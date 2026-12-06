import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  type AbstractControl,
  type ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type ValidationErrors,
  type Validator,
} from '@angular/forms';
import { DEFAULT_DATEPICKER_CONFIG, NGX_DATEPICKER_CONFIG } from '../config/datepicker-config';
import { getCalendarAdapter } from '../core/calendar-adapter';
import {
  addDays,
  applyTime,
  buildDefaultPresets,
  buildMonthGrid,
  buildMonthSelectionGrid,
  buildYearSelectionGrid,
  coerceToLocalDate,
  compareDays,
  extractTime,
  formatDate,
  isDateDisabled,
  isSameDay,
  parseDateInput,
  shiftCalendarMonth,
} from '../core/date-utils';
import { toPersianDigits } from '../core/jalali';
import type {
  CalendarDayCell,
  CalendarMonthCell,
  CalendarType,
  CalendarYearCell,
  DateInput,
  DatePreset,
  DateRangeValue,
  DateValidationErrors,
  DatepickerValue,
  DayDisabledFn,
  MonthPanelGrid,
  PickerMode,
  PickerSize,
  PickerTheme,
  PickerView,
  TextDirection,
  TimeValue,
  ValueType,
} from '../core/types';
import {
  normalizePickerValue,
  serializePickerValue,
} from '../core/value-codec';
import { NGX_DATEPICKER_STYLES } from './ngx-datepicker.styles';
import { NGX_DATEPICKER_TEMPLATE } from './ngx-datepicker.template';

const YEARS_PER_PAGE = 12;
const RANGE_SEPARATOR = ' → ';
let nextPickerId = 0;

@Component({
  selector: 'ngx-datepicker',
  exportAs: 'ngxDatepicker',
  standalone: true,
  template: NGX_DATEPICKER_TEMPLATE,
  styles: [NGX_DATEPICKER_STYLES],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxDatepickerComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NgxDatepickerComponent),
      multi: true,
    },
  ],
  host: {
    class: 'ndp-host',
    '[attr.data-theme]': 'resolvedTheme()',
    '[attr.data-size]': 'resolvedSize()',
    '[attr.dir]': 'resolvedDir()',
    '[class.ndp-inline]': 'inline()',
    '[class.ndp-disabled]': 'isDisabled()',
  },
})
export class NgxDatepickerComponent implements ControlValueAccessor, Validator {
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly injectedConfig = inject(NGX_DATEPICKER_CONFIG, { optional: true });
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('dateInput');

  readonly value = model<DatepickerValue>(null);
  readonly mode = input<PickerMode>('single');
  readonly calendar = model<CalendarType | undefined>(undefined);
  readonly locale = input<string | undefined>(undefined);
  readonly valueType = input<ValueType | undefined>(undefined);
  readonly format = input<string | undefined>(undefined);
  readonly placeholder = input<string>('');
  readonly minDate = input<DateInput>(null);
  readonly maxDate = input<DateInput>(null);
  readonly disabledDates = input<ReadonlyArray<DateInput> | DayDisabledFn | null>(null);
  readonly disableWeekends = input<boolean>(false);
  readonly firstDayOfWeek = input<number | null | undefined>(undefined);
  readonly months = input<1 | 2>(1);
  readonly inline = input<boolean>(false);
  readonly showTime = input<boolean>(false);
  readonly use24Hour = input<boolean | undefined>(undefined);
  readonly minuteStep = input<number | undefined>(undefined);
  readonly presets = input<boolean | ReadonlyArray<DatePreset>>(false);
  readonly showTodayButton = input<boolean | undefined>(undefined);
  readonly clearable = input<boolean | undefined>(undefined);
  readonly showWeekNumbers = input<boolean>(false);
  readonly showCalendarSwitch = input<boolean | undefined>(undefined);
  readonly showSecondaryDate = input<boolean | undefined>(undefined);
  readonly persianDigits = input<boolean | undefined>(undefined);
  readonly theme = input<PickerTheme | undefined>(undefined);
  readonly size = input<PickerSize | undefined>(undefined);
  readonly dir = input<TextDirection | undefined>(undefined);
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly closeOnSelect = input<boolean | undefined>(undefined);
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly inputId = input<string>(`ndp-input-${++nextPickerId}`);

  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly monthChange = output<{ readonly year: number; readonly month: number }>();

  readonly isOpen = signal<boolean>(false);
  readonly dropUp = signal<boolean>(false);
  readonly activeView = signal<PickerView>('days');
  readonly hoverDate = signal<Date | null>(null);
  readonly typedInput = signal<string | null>(null);
  readonly parseError = signal<string | null>(null);

  private readonly cvaDisabled = signal<boolean>(false);
  private readonly viewAnchor = signal<{ readonly year: number; readonly month: number }>(
    this.computeInitialAnchor(),
  );
  private readonly yearPageStart = signal<number>(
    Math.floor(this.computeInitialAnchor().year / YEARS_PER_PAGE) * YEARS_PER_PAGE,
  );

  private onChangeFn: (val: DatepickerValue) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private onValidatorChangeFn: () => void = () => {};

  readonly resolvedShowCalendarSwitch = computed<boolean>(
    () =>
      this.showCalendarSwitch() ??
      this.injectedConfig?.showCalendarSwitch ??
      DEFAULT_DATEPICKER_CONFIG.showCalendarSwitch,
  );

  readonly resolvedShowSecondaryDate = computed<boolean>(
    () =>
      this.showSecondaryDate() ??
      this.injectedConfig?.showSecondaryDate ??
      DEFAULT_DATEPICKER_CONFIG.showSecondaryDate,
  );

  readonly resolvedCalendar = computed<CalendarType>(
    () => this.calendar() ?? this.injectedConfig?.calendar ?? DEFAULT_DATEPICKER_CONFIG.calendar,
  );

  readonly resolvedLocale = computed<string>(() => {
    const cal = this.resolvedCalendar();
    const explicit = this.locale() ?? this.injectedConfig?.locale;
    if (explicit) {
      const isFa = explicit.toLowerCase().startsWith('fa');
      if (this.resolvedShowCalendarSwitch()) {
        if (cal === 'jalali' && !isFa) {
          return 'fa-IR';
        }
        if (cal === 'gregorian' && isFa) {
          return 'en-US';
        }
      }
      return explicit;
    }
    return cal === 'jalali' ? 'fa-IR' : DEFAULT_DATEPICKER_CONFIG.locale;
  });

  readonly resolvedValueType = computed<ValueType>(
    () => this.valueType() ?? this.injectedConfig?.valueType ?? DEFAULT_DATEPICKER_CONFIG.valueType,
  );

  readonly resolvedFormat = computed<string>(
    () => this.format() ?? this.injectedConfig?.format ?? DEFAULT_DATEPICKER_CONFIG.format,
  );

  readonly resolvedTheme = computed<PickerTheme>(
    () => this.theme() ?? this.injectedConfig?.theme ?? DEFAULT_DATEPICKER_CONFIG.theme,
  );

  readonly resolvedSize = computed<PickerSize>(
    () => this.size() ?? this.injectedConfig?.size ?? DEFAULT_DATEPICKER_CONFIG.size,
  );

  readonly resolvedDir = computed<'ltr' | 'rtl'>(() => {
    const configured = this.dir() ?? this.injectedConfig?.dir ?? DEFAULT_DATEPICKER_CONFIG.dir;
    if (configured === 'ltr' || configured === 'rtl') {
      return configured;
    }
    const loc = this.resolvedLocale().toLowerCase();
    return loc.startsWith('fa') || loc.startsWith('ar') || loc.startsWith('he') ? 'rtl' : 'ltr';
  });

  readonly resolvedPersianDigits = computed<boolean>(
    () =>
      this.persianDigits() ??
      this.injectedConfig?.persianDigits ??
      this.resolvedLocale().toLowerCase().startsWith('fa'),
  );

  readonly resolvedShowToday = computed<boolean>(
    () =>
      this.showTodayButton() ??
      this.injectedConfig?.showTodayButton ??
      DEFAULT_DATEPICKER_CONFIG.showTodayButton,
  );

  readonly resolvedClearable = computed<boolean>(
    () => this.clearable() ?? this.injectedConfig?.clearable ?? DEFAULT_DATEPICKER_CONFIG.clearable,
  );

  readonly resolvedUse24Hour = computed<boolean>(
    () => this.use24Hour() ?? this.injectedConfig?.use24Hour ?? DEFAULT_DATEPICKER_CONFIG.use24Hour,
  );

  readonly resolvedMinuteStep = computed<number>(
    () =>
      this.minuteStep() ??
      this.injectedConfig?.minuteStep ??
      DEFAULT_DATEPICKER_CONFIG.minuteStep,
  );

  readonly resolvedCloseOnSelect = computed<boolean>(
    () =>
      this.closeOnSelect() ??
      this.injectedConfig?.closeOnSelect ??
      DEFAULT_DATEPICKER_CONFIG.closeOnSelect,
  );

  readonly resolvedFirstDayOfWeek = computed<number>(() => {
    const explicit = this.firstDayOfWeek() ?? this.injectedConfig?.firstDayOfWeek;
    if (explicit !== null && explicit !== undefined) {
      return ((explicit % 7) + 7) % 7;
    }
    return getCalendarAdapter(this.resolvedCalendar()).getDefaultFirstDayOfWeek(
      this.resolvedLocale(),
    );
  });

  readonly isDisabled = computed<boolean>(() => this.disabled() || this.cvaDisabled());

  readonly isPersianUi = computed<boolean>(() =>
    this.resolvedLocale().toLowerCase().startsWith('fa'),
  );

  readonly panelOpen = computed<boolean>(() => this.inline() || this.isOpen());

  readonly normalizedState = computed(() => normalizePickerValue(this.value(), this.mode()));

  readonly coercedMinDate = computed<Date | null>(() => coerceToLocalDate(this.minDate()));
  readonly coercedMaxDate = computed<Date | null>(() => coerceToLocalDate(this.maxDate()));

  readonly coercedDisabledDates = computed<ReadonlyArray<Date> | DayDisabledFn | null>(() => {
    const raw = this.disabledDates();
    if (!raw) {
      return null;
    }
    if (typeof raw === 'function') {
      return raw;
    }
    return raw
      .map((item) => coerceToLocalDate(item))
      .filter((item): item is Date => item !== null);
  });

  readonly currentTime = computed<TimeValue>(() => {
    const state = this.normalizedState();
    if (this.mode() === 'single') {
      return extractTime(state.singleDate);
    }
    if (this.mode() === 'range') {
      return extractTime(state.range.start);
    }
    return extractTime(state.multipleDates[0] ?? null);
  });

  readonly weekdayHeaders = computed<readonly string[]>(() => {
    const adapter = getCalendarAdapter(this.resolvedCalendar());
    return adapter.getWeekdayNames(
      this.resolvedLocale(),
      this.resolvedFirstDayOfWeek(),
      'narrow',
    );
  });

  readonly monthPanels = computed<readonly MonthPanelGrid[]>(() => {
    const count = this.months() === 2 && this.activeView() === 'days' ? 2 : 1;
    const anchor = this.viewAnchor();
    const state = this.normalizedState();
    const selectedDates =
      this.mode() === 'single'
        ? state.singleDate
          ? [state.singleDate]
          : []
        : this.mode() === 'multiple'
          ? state.multipleDates
          : [];

    return Array.from({ length: count }, (_, offset) => {
      const target = shiftCalendarMonth(anchor.year, anchor.month, offset);
      return buildMonthGrid({
        year: target.year,
        month: target.month,
        calendar: this.resolvedCalendar(),
        locale: this.resolvedLocale(),
        firstDayOfWeek: this.resolvedFirstDayOfWeek(),
        persianDigits: this.resolvedPersianDigits(),
        selectedDates,
        rangeStart: this.mode() === 'range' ? state.range.start : null,
        rangeEnd: this.mode() === 'range' ? state.range.end : null,
        hoverDate: this.mode() === 'range' ? this.hoverDate() : null,
        minDate: this.coercedMinDate(),
        maxDate: this.coercedMaxDate(),
        disabledDates: this.coercedDisabledDates(),
        disableWeekends: this.disableWeekends(),
      });
    });
  });

  readonly monthSelectionCells = computed<readonly CalendarMonthCell[]>(() => {
    const anchor = this.viewAnchor();
    const adapter = getCalendarAdapter(this.resolvedCalendar());
    const state = this.normalizedState();
    const selected = state.singleDate
      ? adapter.fromNativeDate(state.singleDate)
      : state.range.start
        ? adapter.fromNativeDate(state.range.start)
        : null;

    return buildMonthSelectionGrid({
      viewYear: anchor.year,
      activeMonth: anchor.month,
      selectedMonth: selected,
      calendar: this.resolvedCalendar(),
      locale: this.resolvedLocale(),
    });
  });

  readonly yearSelectionCells = computed<readonly CalendarYearCell[]>(() => {
    const adapter = getCalendarAdapter(this.resolvedCalendar());
    const state = this.normalizedState();
    const selected = state.singleDate
      ? adapter.fromNativeDate(state.singleDate).year
      : state.range.start
        ? adapter.fromNativeDate(state.range.start).year
        : null;

    return buildYearSelectionGrid({
      yearPageStart: this.yearPageStart(),
      selectedYear: selected,
      calendar: this.resolvedCalendar(),
      persianDigits: this.resolvedPersianDigits(),
    });
  });

  readonly yearRangeHeader = computed<string>(() => {
    const start = this.yearPageStart();
    const end = start + YEARS_PER_PAGE - 1;
    const text = `${start} – ${end}`;
    return this.resolvedPersianDigits() ? toPersianDigits(text) : text;
  });

  readonly activePresets = computed<readonly DatePreset[]>(() => {
    const inputPresets = this.presets();
    if (!inputPresets) {
      return [];
    }
    if (Array.isArray(inputPresets)) {
      return inputPresets;
    }
    const mode = this.mode() === 'range' ? 'range' : 'single';
    return buildDefaultPresets(mode, this.resolvedLocale(), this.resolvedCalendar());
  });

  readonly displayText = computed<string>(() => {
    const typed = this.typedInput();
    if (typed !== null) {
      return typed;
    }

    const state = this.normalizedState();
    const fmtOptions = {
      calendar: this.resolvedCalendar(),
      locale: this.resolvedLocale(),
      format: this.resolvedFormat(),
      persianDigits: this.resolvedPersianDigits(),
      showTime: this.showTime(),
      use24Hour: this.resolvedUse24Hour(),
    };

    if (this.mode() === 'single') {
      return formatDate(state.singleDate, fmtOptions);
    }

    if (this.mode() === 'range') {
      if (!state.range.start) {
        return '';
      }
      const separator = this.isPersianUi() ? ' تا ' : RANGE_SEPARATOR;
      const startText = formatDate(state.range.start, fmtOptions);
      if (!state.range.end) {
        return `${startText}${separator}...`;
      }
      const endText = formatDate(state.range.end, fmtOptions);
      return `${startText}${separator}${endText}`;
    }

    if (state.multipleDates.length === 0) {
      return '';
    }
    if (state.multipleDates.length <= 2) {
      return state.multipleDates.map((d) => formatDate(d, fmtOptions)).join(', ');
    }
    const countLabel = this.resolvedPersianDigits()
      ? toPersianDigits(state.multipleDates.length)
      : String(state.multipleDates.length);
    return this.isPersianUi() ? `${countLabel} تاریخ انتخاب شده` : `${countLabel} dates selected`;
  });

  readonly resolvedPlaceholder = computed<string>(() => {
    if (this.placeholder()) {
      return this.placeholder();
    }
    if (this.mode() === 'range') {
      return this.isPersianUi() ? 'انتخاب بازه زمانی...' : 'Select date range...';
    }
    if (this.mode() === 'multiple') {
      return this.isPersianUi() ? 'انتخاب چند تاریخ...' : 'Select dates...';
    }
    return this.isPersianUi() ? 'انتخاب تاریخ...' : 'Select date...';
  });

  readonly hasValue = computed<boolean>(() => {
    const state = this.normalizedState();
    if (this.mode() === 'single') {
      return state.singleDate !== null;
    }
    if (this.mode() === 'range') {
      return state.range.start !== null || state.range.end !== null;
    }
    return state.multipleDates.length > 0;
  });

  readonly validationErrorText = computed<string>(() => {
    if (this.error()) {
      return this.error();
    }
    return this.parseError() ?? '';
  });

  readonly formattedHourDisplay = computed<string>(() => {
    const hours24 = this.currentTime().hours;
    const display = this.resolvedUse24Hour() ? hours24 : hours24 % 12 === 0 ? 12 : hours24 % 12;
    const padded = String(display).padStart(2, '0');
    return this.resolvedPersianDigits() ? toPersianDigits(padded) : padded;
  });

  readonly formattedMinuteDisplay = computed<string>(() => {
    const padded = String(this.currentTime().minutes).padStart(2, '0');
    return this.resolvedPersianDigits() ? toPersianDigits(padded) : padded;
  });

  readonly amPmLabel = computed<string>(() => {
    const isAm = this.currentTime().hours < 12;
    if (this.isPersianUi()) {
      return isAm ? 'ق.ظ' : 'ب.ظ';
    }
    return isAm ? 'AM' : 'PM';
  });

  readonly todayButtonLabel = computed<string>(() => (this.isPersianUi() ? 'امروز' : 'Today'));
  readonly clearButtonLabel = computed<string>(() => (this.isPersianUi() ? 'پاک کردن' : 'Clear'));
  readonly applyButtonLabel = computed<string>(() => (this.isPersianUi() ? 'تایید' : 'Apply'));

  readonly secondaryDateText = computed<string>(() => {
    if (!this.resolvedShowSecondaryDate()) {
      return '';
    }
    const state = this.normalizedState();
    const target = state.singleDate ?? state.range.start ?? state.multipleDates[0] ?? null;
    if (!target) {
      return '';
    }
    const isJalali = this.resolvedCalendar() === 'jalali';
    const otherCalendar: CalendarType = isJalali ? 'gregorian' : 'jalali';
    const otherLocale = otherCalendar === 'jalali' ? 'fa-IR' : 'en-US';
    const formatted = formatDate(target, {
      calendar: otherCalendar,
      locale: otherLocale,
      format: 'yyyy/MM/dd',
      persianDigits: otherCalendar === 'jalali',
    });
    return otherCalendar === 'jalali' ? `شمسی: ${formatted}` : `Miladi: ${formatted}`;
  });

  constructor() {
    effect(() => {
      // Keep the view anchor synchronized when calendar system changes.
      const cal = this.resolvedCalendar();
      const state = this.normalizedState();
      const focusDate = state.singleDate ?? state.range.start ?? state.multipleDates[0] ?? new Date();
      const calDate = getCalendarAdapter(cal).fromNativeDate(focusDate);
      this.viewAnchor.set({ year: calDate.year, month: calDate.month });
      this.yearPageStart.set(Math.floor(calDate.year / YEARS_PER_PAGE) * YEARS_PER_PAGE);
    });

    if (this.isBrowser) {
      const handleDocumentPointerDown = (event: Event) => {
        if (!this.isOpen() || this.inline()) {
          return;
        }
        const target = event.target as Node | null;
        if (target && !this.hostEl.nativeElement.contains(target)) {
          this.closePopover(false);
        }
      };

      const handleDocumentKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.isOpen() && !this.inline()) {
          event.preventDefault();
          this.closePopover(true);
        }
      };

      this.doc.addEventListener('pointerdown', handleDocumentPointerDown);
      this.doc.addEventListener('keydown', handleDocumentKeyDown);

      this.destroyRef.onDestroy(() => {
        this.doc.removeEventListener('pointerdown', handleDocumentPointerDown);
        this.doc.removeEventListener('keydown', handleDocumentKeyDown);
      });
    }
  }

  writeValue(value: DatepickerValue): void {
    this.typedInput.set(null);
    this.parseError.set(null);
    this.value.set(value);
  }

  registerOnChange(fn: (value: DatepickerValue) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChangeFn = fn;
  }

  validate(_control: AbstractControl): ValidationErrors | null {
    if (this.parseError()) {
      const err: DateValidationErrors = { invalidDate: { raw: this.typedInput() ?? '' } };
      return err;
    }

    const state = this.normalizedState();
    const datesToValidate: Date[] = [];

    if (this.mode() === 'single' && state.singleDate) {
      datesToValidate.push(state.singleDate);
    } else if (this.mode() === 'range') {
      if (state.range.start && state.range.end && compareDays(state.range.start, state.range.end) > 0) {
        const err: DateValidationErrors = {
          invalidRange: { start: state.range.start, end: state.range.end },
        };
        return err;
      }
      if (state.range.start) {
        datesToValidate.push(state.range.start);
      }
      if (state.range.end) {
        datesToValidate.push(state.range.end);
      }
    } else if (this.mode() === 'multiple') {
      datesToValidate.push(...state.multipleDates);
    }

    const min = this.coercedMinDate();
    const max = this.coercedMaxDate();

    for (const candidate of datesToValidate) {
      if (min && compareDays(candidate, min) < 0) {
        return { minDate: { min, actual: candidate } } satisfies DateValidationErrors;
      }
      if (max && compareDays(candidate, max) > 0) {
        return { maxDate: { max, actual: candidate } } satisfies DateValidationErrors;
      }
      if (
        isDateDisabled(candidate, {
          minDate: min,
          maxDate: max,
          disabledDates: this.coercedDisabledDates(),
          disableWeekends: this.disableWeekends(),
          calendar: this.resolvedCalendar(),
        })
      ) {
        return { disabledDate: { actual: candidate } } satisfies DateValidationErrors;
      }
    }

    return null;
  }

  togglePopover(): void {
    if (this.isDisabled() || this.inline()) {
      return;
    }
    if (this.isOpen()) {
      this.closePopover(false);
    } else {
      this.openPopover();
    }
  }

  openPopover(): void {
    if (this.isDisabled() || this.inline() || this.isOpen()) {
      return;
    }
    this.activeView.set('days');
    this.updatePopoverPlacement();
    this.isOpen.set(true);
    this.opened.emit();
  }

  closePopover(restoreFocus: boolean): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.hoverDate.set(null);
    this.onTouchedFn();
    this.closed.emit();
    if (restoreFocus && this.isBrowser) {
      this.inputElement()?.nativeElement.focus();
    }
  }

  onInputFocus(): void {
    if (this.readonly() && !this.isOpen()) {
      this.openPopover();
    }
  }

  onInputChange(event: Event): void {
    if (this.mode() !== 'single' || this.readonly() || this.isDisabled()) {
      return;
    }
    const raw = (event.target as HTMLInputElement).value;
    this.typedInput.set(raw);

    if (!raw.trim()) {
      this.parseError.set(null);
      this.commitSingleDate(null, false);
      return;
    }

    const parsed = parseDateInput(raw, this.resolvedCalendar());
    if (parsed) {
      this.parseError.set(null);
      const calDate = getCalendarAdapter(this.resolvedCalendar()).fromNativeDate(parsed);
      this.viewAnchor.set({ year: calDate.year, month: calDate.month });
      this.commitSingleDate(parsed, false);
    } else {
      this.parseError.set(this.isPersianUi() ? 'فرمت تاریخ معتبر نیست' : 'Invalid date format');
      this.onValidatorChangeFn();
    }
  }

  onInputBlur(): void {
    this.typedInput.set(null);
    this.onTouchedFn();
  }

  onDayClick(cell: CalendarDayCell): void {
    if (cell.isDisabled || this.isDisabled()) {
      return;
    }

    this.parseError.set(null);
    this.typedInput.set(null);

    if (this.mode() === 'single') {
      const nextDate = this.showTime()
        ? applyTime(cell.date, this.currentTime())
        : cell.date;
      this.commitSingleDate(nextDate, this.resolvedCloseOnSelect() && !this.showTime());
      return;
    }

    if (this.mode() === 'range') {
      this.handleRangeSelection(cell.date);
      return;
    }

    this.handleMultipleSelection(cell.date);
  }

  onDayMouseEnter(cell: CalendarDayCell): void {
    if (this.mode() === 'range' && !cell.isDisabled) {
      this.hoverDate.set(cell.date);
    }
  }

  onDayKeyDown(event: KeyboardEvent, cell: CalendarDayCell): void {
    const isRtl = this.resolvedDir() === 'rtl';
    let targetDate: Date | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        targetDate = addDays(cell.date, isRtl ? 1 : -1);
        break;
      case 'ArrowRight':
        targetDate = addDays(cell.date, isRtl ? -1 : 1);
        break;
      case 'ArrowUp':
        targetDate = addDays(cell.date, -7);
        break;
      case 'ArrowDown':
        targetDate = addDays(cell.date, 7);
        break;
      case 'PageUp':
        this.navigateMonths(event.shiftKey ? -12 : -1);
        event.preventDefault();
        return;
      case 'PageDown':
        this.navigateMonths(event.shiftKey ? 12 : 1);
        event.preventDefault();
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.onDayClick(cell);
        return;
      default:
        return;
    }

    if (!targetDate) {
      return;
    }

    event.preventDefault();
    const adapter = getCalendarAdapter(this.resolvedCalendar());
    const cal = adapter.fromNativeDate(targetDate);
    this.viewAnchor.set({ year: cal.year, month: cal.month });
    this.focusDayCellAfterRender(targetDate);
  }

  navigatePrev(): void {
    const view = this.activeView();
    if (view === 'days') {
      this.navigateMonths(-1);
    } else if (view === 'months') {
      const current = this.viewAnchor();
      this.viewAnchor.set({ year: current.year - 1, month: current.month });
    } else {
      this.yearPageStart.update((y) => y - YEARS_PER_PAGE);
    }
  }

  navigateNext(): void {
    const view = this.activeView();
    if (view === 'days') {
      this.navigateMonths(1);
    } else if (view === 'months') {
      const current = this.viewAnchor();
      this.viewAnchor.set({ year: current.year + 1, month: current.month });
    } else {
      this.yearPageStart.update((y) => y + YEARS_PER_PAGE);
    }
  }

  toggleView(target: PickerView): void {
    const current = this.activeView();
    if (current === target) {
      this.activeView.set('days');
      return;
    }
    if (target === 'years') {
      this.yearPageStart.set(Math.floor(this.viewAnchor().year / YEARS_PER_PAGE) * YEARS_PER_PAGE);
    }
    this.activeView.set(target);
  }

  switchCalendar(target?: CalendarType): void {
    const next: CalendarType =
      target ?? (this.resolvedCalendar() === 'jalali' ? 'gregorian' : 'jalali');
    if (next === this.resolvedCalendar()) {
      return;
    }
    this.typedInput.set(null);
    this.parseError.set(null);
    this.activeView.set('days');
    this.calendar.set(next);
  }

  onMonthSelect(cell: CalendarMonthCell): void {
    if (cell.isDisabled) {
      return;
    }
    const next = { year: this.viewAnchor().year, month: cell.month };
    this.viewAnchor.set(next);
    this.activeView.set('days');
    this.monthChange.emit(next);
  }

  onYearSelect(cell: CalendarYearCell): void {
    if (cell.isDisabled) {
      return;
    }
    const next = { year: cell.year, month: this.viewAnchor().month };
    this.viewAnchor.set(next);
    this.activeView.set('months');
    this.monthChange.emit(next);
  }

  onPresetClick(preset: DatePreset): void {
    if (this.isDisabled()) {
      return;
    }
    const raw = preset.getValue();
    this.parseError.set(null);
    this.typedInput.set(null);

    if (this.mode() === 'range' && typeof raw === 'object' && 'start' in raw) {
      const range: DateRangeValue<Date> = {
        start: raw.start,
        end: raw.end,
      };
      this.commitState({ singleDate: null, range, multipleDates: [] }, this.resolvedCloseOnSelect());
      if (range.start) {
        const cal = getCalendarAdapter(this.resolvedCalendar()).fromNativeDate(range.start);
        this.viewAnchor.set({ year: cal.year, month: cal.month });
      }
      return;
    }

    if (raw instanceof Date) {
      const next = this.showTime() ? applyTime(raw, this.currentTime()) : raw;
      this.commitSingleDate(next, this.resolvedCloseOnSelect() && !this.showTime());
      const cal = getCalendarAdapter(this.resolvedCalendar()).fromNativeDate(next);
      this.viewAnchor.set({ year: cal.year, month: cal.month });
    }
  }

  onTodayClick(): void {
    if (this.isDisabled()) {
      return;
    }
    const now = new Date();
    const today = this.showTime() ? now : new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const cal = getCalendarAdapter(this.resolvedCalendar()).fromNativeDate(today);
    this.viewAnchor.set({ year: cal.year, month: cal.month });
    this.activeView.set('days');

    if (
      isDateDisabled(today, {
        minDate: this.coercedMinDate(),
        maxDate: this.coercedMaxDate(),
        disabledDates: this.coercedDisabledDates(),
        disableWeekends: this.disableWeekends(),
        calendar: this.resolvedCalendar(),
      })
    ) {
      return;
    }

    if (this.mode() === 'single') {
      this.commitSingleDate(today, this.resolvedCloseOnSelect() && !this.showTime());
    } else if (this.mode() === 'range') {
      this.commitState(
        { singleDate: null, range: { start: today, end: today }, multipleDates: [] },
        this.resolvedCloseOnSelect(),
      );
    }
  }

  clearValue(event?: Event): void {
    event?.stopPropagation();
    if (this.isDisabled()) {
      return;
    }
    this.typedInput.set(null);
    this.parseError.set(null);
    this.hoverDate.set(null);
    this.commitState(
      { singleDate: null, range: { start: null, end: null }, multipleDates: [] },
      false,
    );
  }

  adjustHours(delta: number): void {
    const time = this.currentTime();
    const nextHours = (time.hours + delta + 24) % 24;
    this.updateTime({ hours: nextHours, minutes: time.minutes });
  }

  adjustMinutes(delta: number): void {
    const time = this.currentTime();
    const step = Math.max(1, this.resolvedMinuteStep());
    const nextMinutes = (time.minutes + delta * step + 60) % 60;
    this.updateTime({ hours: time.hours, minutes: nextMinutes });
  }

  toggleAmPm(): void {
    const time = this.currentTime();
    const nextHours = time.hours >= 12 ? time.hours - 12 : time.hours + 12;
    this.updateTime({ hours: nextHours, minutes: time.minutes });
  }

  private navigateMonths(delta: number): void {
    const current = this.viewAnchor();
    const next = shiftCalendarMonth(current.year, current.month, delta);
    this.viewAnchor.set(next);
    this.monthChange.emit(next);
  }

  private handleRangeSelection(clickedDate: Date): void {
    const current = this.normalizedState().range;
    if (!current.start || (current.start && current.end)) {
      this.commitState(
        {
          singleDate: null,
          range: { start: clickedDate, end: null },
          multipleDates: [],
        },
        false,
      );
      return;
    }

    const ordered: DateRangeValue<Date> =
      compareDays(clickedDate, current.start) < 0
        ? { start: clickedDate, end: current.start }
        : { start: current.start, end: clickedDate };

    this.hoverDate.set(null);
    this.commitState(
      { singleDate: null, range: ordered, multipleDates: [] },
      this.resolvedCloseOnSelect() && !this.showTime(),
    );
  }

  private handleMultipleSelection(clickedDate: Date): void {
    const current = this.normalizedState().multipleDates;
    const exists = current.some((item) => isSameDay(item, clickedDate));
    const nextList = exists
      ? current.filter((item) => !isSameDay(item, clickedDate))
      : [...current, clickedDate].sort((a, b) => a.getTime() - b.getTime());

    this.commitState(
      { singleDate: null, range: { start: null, end: null }, multipleDates: nextList },
      false,
    );
  }

  private updateTime(time: TimeValue): void {
    const state = this.normalizedState();
    if (this.mode() === 'single') {
      const base = state.singleDate ?? new Date();
      this.commitSingleDate(applyTime(base, time), false);
      return;
    }

    if (this.mode() === 'range') {
      const start = state.range.start ? applyTime(state.range.start, time) : applyTime(new Date(), time);
      const end = state.range.end ? applyTime(state.range.end, time) : null;
      this.commitState(
        { singleDate: null, range: { start, end }, multipleDates: [] },
        false,
      );
    }
  }

  private commitSingleDate(date: Date | null, shouldClose: boolean): void {
    this.commitState(
      {
        singleDate: date,
        range: { start: null, end: null },
        multipleDates: [],
      },
      shouldClose,
    );
  }

  private commitState(
    nextState: {
      readonly singleDate: Date | null;
      readonly range: DateRangeValue<Date>;
      readonly multipleDates: ReadonlyArray<Date>;
    },
    shouldClose: boolean,
  ): void {
    const serialized = serializePickerValue(
      nextState,
      this.mode(),
      this.resolvedValueType(),
      this.showTime(),
    );
    this.value.set(serialized);
    this.onChangeFn(serialized);
    this.onValidatorChangeFn();

    if (shouldClose && !this.inline()) {
      this.closePopover(false);
    }
  }

  private computeInitialAnchor(): { readonly year: number; readonly month: number } {
    const cal = this.calendar() ?? this.injectedConfig?.calendar ?? DEFAULT_DATEPICKER_CONFIG.calendar;
    const calDate = getCalendarAdapter(cal).fromNativeDate(new Date());
    return { year: calDate.year, month: calDate.month };
  }

  private updatePopoverPlacement(): void {
    if (!this.isBrowser) {
      return;
    }
    const rect = this.hostEl.nativeElement.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedPanelHeight = 370;
    this.dropUp.set(spaceBelow < estimatedPanelHeight && rect.top > spaceBelow);
  }

  private focusDayCellAfterRender(targetDate: Date): void {
    if (!this.isBrowser) {
      return;
    }
    const key = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;
    queueMicrotask(() => {
      const btn = this.hostEl.nativeElement.querySelector(
        `[data-date-key="${key}"]`,
      ) as HTMLButtonElement | null;
      btn?.focus();
    });
  }
}
