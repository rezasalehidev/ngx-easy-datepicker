import { coerceToLocalDate } from './date-utils';
import type {
  DatepickerValue,
  DateRangeValue,
  PickerMode,
  PrimitiveDateValue,
  ValueType,
} from './types';

export interface NormalizedPickerState {
  readonly singleDate: Date | null;
  readonly range: DateRangeValue<Date>;
  readonly multipleDates: ReadonlyArray<Date>;
}

function isDateArray(value: unknown): value is ReadonlyArray<PrimitiveDateValue> {
  return Array.isArray(value);
}

function isRangeObject(value: unknown): value is DateRangeValue<PrimitiveDateValue> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !isDateArray(value) &&
    ('start' in value || 'end' in value)
  );
}

function serializePrimitiveDate(
  date: Date,
  valueType: ValueType,
  showTime: boolean,
): PrimitiveDateValue {
  if (valueType === 'timestamp') {
    return date.getTime();
  }

  if (valueType === 'iso') {
    if (showTime) {
      return date.toISOString();
    }
    const year = String(date.getFullYear()).padStart(4, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return new Date(date.getTime());
}

/**
 * Normalizes an arbitrary external DatepickerValue into internal local Date structures.
 */
export function normalizePickerValue(
  value: DatepickerValue,
  mode: PickerMode,
): NormalizedPickerState {
  if (value === null || value === undefined) {
    return {
      singleDate: null,
      range: { start: null, end: null },
      multipleDates: [],
    };
  }

  if (mode === 'range' && isRangeObject(value)) {
    return {
      singleDate: null,
      range: {
        start: coerceToLocalDate(value.start),
        end: coerceToLocalDate(value.end),
      },
      multipleDates: [],
    };
  }

  if (mode === 'multiple' && isDateArray(value)) {
    const dates = value
      .map((item) => coerceToLocalDate(item))
      .filter((item): item is Date => item !== null);
    return {
      singleDate: null,
      range: { start: null, end: null },
      multipleDates: dates,
    };
  }

  if (!isDateArray(value) && !isRangeObject(value)) {
    const single = coerceToLocalDate(value);
    return {
      singleDate: single,
      range: { start: single, end: null },
      multipleDates: single ? [single] : [],
    };
  }

  return {
    singleDate: null,
    range: { start: null, end: null },
    multipleDates: [],
  };
}

/**
 * Serializes internal Date state back into the configured output valueType ('date' | 'iso' | 'timestamp').
 */
export function serializePickerValue(
  state: NormalizedPickerState,
  mode: PickerMode,
  valueType: ValueType,
  showTime: boolean,
): DatepickerValue {
  if (mode === 'single') {
    return state.singleDate ? serializePrimitiveDate(state.singleDate, valueType, showTime) : null;
  }

  if (mode === 'range') {
    if (!state.range.start && !state.range.end) {
      return null;
    }
    return {
      start: state.range.start ? serializePrimitiveDate(state.range.start, valueType, showTime) : null,
      end: state.range.end ? serializePrimitiveDate(state.range.end, valueType, showTime) : null,
    };
  }

  return state.multipleDates.map((date) => serializePrimitiveDate(date, valueType, showTime));
}
