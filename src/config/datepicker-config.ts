import { InjectionToken, type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import type { EasyDatepickerConfig } from '../core/types';

export const DEFAULT_DATEPICKER_CONFIG: Required<EasyDatepickerConfig> = {
  calendar: 'gregorian',
  locale: 'en-US',
  valueType: 'date',
  format: '',
  firstDayOfWeek: null,
  theme: 'light',
  size: 'md',
  dir: 'auto',
  showTodayButton: true,
  clearable: true,
  persianDigits: false,
  use24Hour: true,
  minuteStep: 5,
  closeOnSelect: true,
  showCalendarSwitch: false,
  showSecondaryDate: false,
};

export const NGX_DATEPICKER_CONFIG = new InjectionToken<EasyDatepickerConfig>(
  'NGX_DATEPICKER_CONFIG',
);

/**
 * Registers global defaults for all `<ngx-datepicker>` instances in an Angular application.
 */
export function provideEasyDatepicker(config: EasyDatepickerConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: NGX_DATEPICKER_CONFIG,
      useValue: config,
    },
  ]);
}
