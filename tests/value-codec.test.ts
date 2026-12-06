import { describe, expect, it } from 'vitest';
import { normalizePickerValue, serializePickerValue } from '../src/core/value-codec';

describe('Value codec (date, iso, timestamp)', () => {
  it('normalizes and serializes single date values across all valueTypes', () => {
    const localDate = new Date(2026, 11, 6, 0, 0, 0, 0);
    const state = normalizePickerValue('2026-12-06', 'single');
    expect(state.singleDate?.getFullYear()).toBe(2026);
    expect(state.singleDate?.getMonth()).toBe(11);
    expect(state.singleDate?.getDate()).toBe(6);

    expect(serializePickerValue(state, 'single', 'iso', false)).toBe('2026-12-06');
    expect(serializePickerValue(state, 'single', 'timestamp', false)).toBe(localDate.getTime());
    expect(serializePickerValue(state, 'single', 'date', false)).toBeInstanceOf(Date);
  });

  it('normalizes and serializes range and multiple modes', () => {
    const rangeState = normalizePickerValue(
      { start: '2026-12-01', end: '2026-12-10' },
      'range',
    );
    expect(serializePickerValue(rangeState, 'range', 'iso', false)).toEqual({
      start: '2026-12-01',
      end: '2026-12-10',
    });

    const multiState = normalizePickerValue(['2026-12-01', '2026-12-05'], 'multiple');
    expect(serializePickerValue(multiState, 'multiple', 'iso', false)).toEqual([
      '2026-12-01',
      '2026-12-05',
    ]);
  });
});
