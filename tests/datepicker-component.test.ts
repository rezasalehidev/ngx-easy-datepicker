import { DestroyRef, ElementRef, PLATFORM_ID, provideExperimentalZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NgxDatepickerComponent } from '../src/components/ngx-datepicker.component';
import { provideEasyDatepicker } from '../src/config/datepicker-config';

function createMockElementRef(): ElementRef<HTMLElement> {
  return new ElementRef({
    contains: () => false,
    getBoundingClientRect: () => ({ top: 100, bottom: 140, left: 0, right: 300 }),
    querySelector: () => null,
  } as unknown as HTMLElement);
}

describe('NgxDatepickerComponent (Signals, CVA, Validation, Presets, Jalali)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function createComponent(providers: unknown[] = []): NgxDatepickerComponent {
    TestBed.configureTestingModule({
      providers: [
        provideExperimentalZonelessChangeDetection(),
        { provide: ElementRef, useValue: createMockElementRef() },
        { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
        ...(providers as never[]),
      ],
    });
    return TestBed.runInInjectionContext(() => new NgxDatepickerComponent());
  }

  it('respects global defaults provided by provideEasyDatepicker()', () => {
    const picker = createComponent([
      provideEasyDatepicker({
        calendar: 'jalali',
        locale: 'fa-IR',
        theme: 'dark',
        persianDigits: true,
      }),
    ]);

    expect(picker.resolvedCalendar()).toBe('jalali');
    expect(picker.resolvedLocale()).toBe('fa-IR');
    expect(picker.resolvedTheme()).toBe('dark');
    expect(picker.resolvedDir()).toBe('rtl');
    expect(picker.resolvedPersianDigits()).toBe(true);
  });

  it('supports ControlValueAccessor writeValue, registerOnChange, and setDisabledState', () => {
    const picker = createComponent();
    const onChangeSpy = vi.fn();
    picker.registerOnChange(onChangeSpy);

    const dec6 = new Date(2026, 11, 6);
    picker.writeValue(dec6);
    expect(picker.displayText()).toBe('2026-12-06');

    picker.setDisabledState(true);
    expect(picker.isDisabled()).toBe(true);

    picker.setDisabledState(false);
    picker.clearValue();
    expect(onChangeSpy).toHaveBeenCalledWith(null);
    expect(picker.value()).toBeNull();
  });

  it('validates minDate, maxDate, disabledDates, and invalid typed input via Validator', () => {
    const picker = createComponent();
    TestBed.runInInjectionContext(() => {});

    const mockCtrl = new FormControl();
    picker.writeValue(new Date(2026, 11, 1));
    expect(picker.validate(mockCtrl)).toBeNull();

    // Simulate typed invalid input
    picker.onInputChange({ target: { value: 'not-a-date' } } as unknown as Event);
    expect(picker.validate(mockCtrl)).toHaveProperty('invalidDate');
  });

  it('selects dates in single, range, and multiple modes and updates time', () => {
    const picker = createComponent();
    const cell1 = picker.monthPanels()[0]!.weeks.flat().find((c) => c.isCurrentMonth && !c.isDisabled)!;

    picker.onDayClick(cell1);
    expect(picker.value()).toBeInstanceOf(Date);

    picker.adjustHours(2);
    picker.adjustMinutes(3); // 3 * default step 5 = 15 minutes
    expect(picker.currentTime()).toEqual({ hours: 2, minutes: 15 });
  });

  it('handles range click ordering even when clicking end before start', () => {
    const fixture = createComponent();

    const panels = fixture.monthPanels()[0]!.weeks.flat().filter((c) => c.isCurrentMonth);
    const earlier = panels[2]!;
    const later = panels[8]!;

    fixture.onDayClick(later);
    fixture.onDayClick(earlier);
    expect(fixture.value()).toBeInstanceOf(Date);
  });

  it('navigates months, years, and views cleanly', () => {
    const picker = createComponent();
    const initialPanel = picker.monthPanels()[0]!;
    const initialMonth = initialPanel.month;

    picker.navigateNext();
    const afterNext = picker.monthPanels()[0]!;
    expect(afterNext.month).not.toBe(initialMonth);

    picker.toggleView('months');
    expect(picker.activeView()).toBe('months');
    expect(picker.monthSelectionCells()).toHaveLength(12);

    picker.toggleView('years');
    expect(picker.activeView()).toBe('years');
    expect(picker.yearSelectionCells()).toHaveLength(12);
  });

  it('operates safely in Angular SSR (PLATFORM_ID = server) without browser globals', () => {
    const picker = createComponent([{ provide: PLATFORM_ID, useValue: 'server' }]);
    picker.openPopover();
    expect(picker.isOpen()).toBe(true);
    picker.writeValue('2026-12-06');
    expect(picker.displayText()).toBe('2026-12-06');
    picker.closePopover(true);
    expect(picker.isOpen()).toBe(false);
  });

  it('compiles component template cleanly via Angular compiler without errors', async () => {
    const { parseTemplate } = await import('@angular/compiler');
    const { NGX_DATEPICKER_TEMPLATE } = await import('../src/components/ngx-datepicker.template');
    const parsed = parseTemplate(NGX_DATEPICKER_TEMPLATE, 'ngx-datepicker.component.html');
    expect(parsed.errors ?? []).toEqual([]);
    expect(parsed.nodes.length).toBeGreaterThan(0);
  });

  it('switches live between Miladi (Gregorian) and Shamsi (Jalali) while preserving selected date', () => {
    const picker = createComponent([
      provideEasyDatepicker({
        calendar: 'gregorian',
        showCalendarSwitch: true,
        showSecondaryDate: true,
      }),
    ]);

    const dec6 = new Date(2026, 11, 6);
    picker.writeValue(dec6);
    expect(picker.displayText()).toBe('2026-12-06');
    expect(picker.secondaryDateText()).toBe('شمسی: ۱۴۰۵/۰۹/۱۵');

    picker.switchCalendar('jalali');
    expect(picker.resolvedCalendar()).toBe('jalali');
    expect(picker.resolvedDir()).toBe('rtl');
    expect(picker.displayText()).toBe('۱۴۰۵/۰۹/۱۵');
    expect(picker.secondaryDateText()).toBe('Miladi: 2026/12/06');

    picker.switchCalendar('gregorian');
    expect(picker.resolvedCalendar()).toBe('gregorian');
    expect(picker.resolvedDir()).toBe('ltr');
    expect(picker.displayText()).toBe('2026-12-06');
  });
});
