# ngx-easy-datepicker

[![npm version](https://img.shields.io/npm/v/ngx-easy-datepicker.svg)](https://www.npmjs.com/package/ngx-easy-datepicker)
[![license](https://img.shields.io/npm/l/ngx-easy-datepicker.svg)](./LICENSE)
[![Angular](https://img.shields.io/badge/Angular-17.2%2B%20%7C%20Signals%20%7C%20Zoneless%20%7C%20SSR-dd0031.svg)](https://angular.dev/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-10b981.svg)](#why-ngx-easy-datepicker)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](https://www.typescriptlang.org/)

**The effortless, Signal-first Angular Datepicker.**  
One `<ngx-datepicker>` component that solves single dates, date ranges, multi-date selection, time picking, dual-month views, quick presets, Light/Dark/Auto theming, and **native Gregorian + Jalali (Shamsi) calendars** — with **zero third-party runtime dependencies**, full **Reactive Forms & `ngModel`** support, **Zoneless** compatibility, and **SSR** safety.

---

## Screenshots

### Single Date & Dual-Month Range Picker with Quick Presets
![Single and Dual-Month Range Datepicker](https://raw.githubusercontent.com/rezasalehidev/ngx-easy-datepicker/main/docs/screenshots/hero-overview.png)

### Dark Mode, Time Picker, Week Numbers & Quick Month/Year Jump
![Dark Mode, Time Picker, and Validation](https://raw.githubusercontent.com/rezasalehidev/ngx-easy-datepicker/main/docs/screenshots/dark-time-and-views.png)

### Built-in Jalali (Shamsi) Calendar, Persian Digits & Automatic RTL
![Jalali Persian RTL Datepicker](https://raw.githubusercontent.com/rezasalehidev/ngx-easy-datepicker/main/docs/screenshots/jalali-persian-rtl.png)

---

## Table of Contents

- [Why ngx-easy-datepicker?](#why-ngx-easy-datepicker)
- [Installation](#installation)
- [Quick Start (1 Line)](#quick-start-1-line)
- [Common Recipes](#common-recipes)
  - [1. Date Range + Dual Month + Presets](#1-date-range--dual-month--presets)
  - [2. Reactive Forms & Built-in Validation](#2-reactive-forms--built-in-validation)
  - [3. Date & Time Picker](#3-date--time-picker)
  - [4. Native Jalali (Shamsi) & RTL](#4-native-jalali-shamsi--rtl)
  - [5. ISO String or Timestamp Binding (`valueType`)](#5-iso-string-or-timestamp-binding-valuetype)
  - [6. Global App Configuration (`provideEasyDatepicker`)](#6-global-app-configuration-provideeasydatepicker)
- [Documentation Guides](#documentation-guides)
- [API Reference](#api-reference)
- [Keyboard Navigation](#keyboard-navigation)
- [Theming with CSS Variables](#theming-with-css-variables)
- [Development & Testing](#development--testing)
- [License](#license)

---

## Why ngx-easy-datepicker?

| Pain Point in Angular Datepickers | How `ngx-easy-datepicker` Solves It |
| :--- | :--- |
| Angular Material forces `@angular/material`, `@angular/cdk`, and date adapter boilerplate across 4 HTML tags | **One tag:** `<ngx-datepicker [(value)]="date" />` with zero external libraries |
| `new Date('2026-12-06')` shifts backward by 1 day in negative UTC offsets | **Local-midnight normalization** + `valueType="iso"` (`'2026-12-06'`) prevents timezone drift |
| Range pickers, time pickers, and presets require separate packages | **Built-in:** `mode="range"`, `[months]="2"`, `[presets]="true"`, `[showTime]="true"` |
| Jalali / Shamsi support requires `moment-jalaali` or `dayjs` + manual RTL CSS hacks | **Native zero-dependency** Borkowski Jalali calendar math, Persian digits, Friday weekends, and automatic RTL |
| Wrappers crash Angular SSR (`window`/`document is not defined`) or break Zoneless apps | **100% Zoneless (`OnPush` + Signals)** and **SSR-safe** via `PLATFORM_ID` + `DOCUMENT` DI |
| Hard to theme or validate with Reactive Forms | Implements **`ControlValueAccessor` + `Validator` (`NG_VALIDATORS`)** and exposes clean `--ndp-*` CSS variables |

---

## Installation

```bash
npm install ngx-easy-datepicker
# or
pnpm add ngx-easy-datepicker
```

**Requirements:** Angular `>=17.2.0` (`@angular/core`, `@angular/common`, `@angular/forms`).

---

## Quick Start (1 Line)

Import `NgxDatepickerComponent` directly into any standalone component (or NgModule):

```typescript
import { Component, signal } from '@angular/core';
import { NgxDatepickerComponent } from 'ngx-easy-datepicker';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [NgxDatepickerComponent],
  template: `
    <ngx-datepicker [(value)]="selectedDate" label="Departure Date" />
    <p>Selected: {{ selectedDate() }}</p>
  `,
})
export class BookingComponent {
  readonly selectedDate = signal<Date | null>(null);
}
```

---

## Common Recipes

### 1. Date Range + Dual Month + Presets

```html
<ngx-datepicker
  [(value)]="sprintWindow"
  mode="range"
  [months]="2"
  [presets]="true"
  label="Sprint Window"
/>
```

Or pass custom presets:

```typescript
readonly customPresets: DatePreset[] = [
  {
    id: 'q1',
    label: 'Q1 2026',
    getValue: () => ({
      start: new Date(2026, 0, 1),
      end: new Date(2026, 2, 31),
    }),
  },
];
```

### 2. Reactive Forms & Built-in Validation

`NgxDatepickerComponent` implements both `ControlValueAccessor` and `Validator` (`NG_VALIDATORS`), so `minDate`, `maxDate`, `disableWeekends`, `disabledDates`, and invalid typed strings automatically populate `control.errors`:

```typescript
form = this.fb.group({
  deadline: [null as Date | null, Validators.required],
});
```

```html
<form [formGroup]="form">
  <ngx-datepicker
    formControlName="deadline"
    label="Deadline"
    [minDate]="today"
    [disableWeekends]="true"
    [error]="form.controls.deadline.touched && form.controls.deadline.invalid ? 'Please choose a valid weekday' : ''"
  />
</form>
```

### 3. Date & Time Picker

```html
<ngx-datepicker
  [(value)]="meetingTime"
  [showTime]="true"
  [use24Hour]="false"
  [minuteStep]="15"
  theme="dark"
  label="Meeting Schedule"
/>
```

### 4. Native Jalali (Shamsi), Miladi & Live Calendar Switcher

Zero external packages needed (`moment-jalaali` is not required). Use Miladi (`gregorian`), Shamsi (`jalali`), or let end users switch live between **شمسی** and **میلادی** inside the popup:

```html
<ngx-datepicker
  [(value)]="persianRange"
  [(calendar)]="activeCalendar"
  [showCalendarSwitch]="true"
  [showSecondaryDate]="true"
  mode="range"
  [presets]="true"
  label="بازه تاریخ سفر"
/>
```

- Automatically switches month names, weekdays, digits (`persianDigits`), Friday weekend rules (`[disableWeekends]="true"`), and `RTL`/`LTR` direction.
- Emits standard JavaScript `Date` (or ISO/timestamp) so your backend API stays 100% consistent regardless of which calendar the user picked in.

### 5. ISO String or Timestamp Binding (`valueType`)

Never deal with UTC midnight offset bugs again:

```html
<!-- Binds '2026-12-06' directly instead of a Date object -->
<ngx-datepicker [(value)]="isoDate" valueType="iso" />

<!-- Binds epoch milliseconds (e.g. 1796502600000) -->
<ngx-datepicker [(value)]="epochMs" valueType="timestamp" />
```

### 6. Global App Configuration (`provideEasyDatepicker`)

Set app-wide defaults once in `app.config.ts`:

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideEasyDatepicker } from 'ngx-easy-datepicker';

export const appConfig: ApplicationConfig = {
  providers: [
    provideEasyDatepicker({
      calendar: 'gregorian',
      locale: 'en-US',
      theme: 'auto',
      valueType: 'iso',
      firstDayOfWeek: 1,
      size: 'md',
    }),
  ],
};
```

---

## Documentation Guides

Full step-by-step documentation lives in [`docs/`](./docs):

- [**Getting Started**](./docs/getting-started.md) — Installation, Standalone/NgModule, Zoneless, SSR & Global Config
- [**Forms, Signals & Validation**](./docs/forms-and-signals.md) — `[(value)]`, Reactive Forms, `ngModel`, `valueType`, Validation Errors
- [**Range, Multi-Date, Time & Presets**](./docs/range-time-and-presets.md) — Dual-month, Custom Presets, Inline Calendar, Time Stepper
- [**Jalali (Shamsi), Locales & Formatting**](./docs/jalali-and-i18n.md) — Persian Calendar, Digits, RTL, Format Tokens, Utility Functions
- [**Theming, CSS Variables & Accessibility**](./docs/theming-and-a11y.md) — Dark/Auto Themes, `--ndp-*` Tokens, Keyboard & ARIA

---

## API Reference

### Inputs (`NgxDatepickerComponent`)

| Input | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` (model) | `DatepickerValue` | `null` | Two-way Signal model (`[(value)]`) for single date, `{ start, end }`, or `Date[]` |
| `mode` | `'single' \| 'range' \| 'multiple'` | `'single'` | Selection mode |
| `calendar` (model) | `'gregorian' \| 'jalali'` | `'gregorian'` | Active calendar system (`[(calendar)]` two-way binding supported) |
| `showCalendarSwitch` | `boolean` | `false` | Show live **شمسی / میلادی** toggle inside the calendar panel |
| `showSecondaryDate` | `boolean` | `false` | Show the equivalent date in the opposite calendar (Miladi ↔ Shamsi) |
| `locale` | `string` | `'en-US'` (`'fa-IR'` for Jalali) | BCP 47 locale tag |
| `valueType` | `'date' \| 'iso' \| 'timestamp'` | `'date'` | Output format emitted on change |
| `format` | `string` | `'yyyy-MM-dd'` (or with time) | Display format pattern (`yyyy`, `MMMM`, `MMM`, `MM`, `dd`, `HH`, `hh`, `mm`, `a`) |
| `placeholder` | `string` | Auto-localized | Input placeholder text |
| `minDate` | `Date \| string \| number \| null` | `null` | Minimum selectable date |
| `maxDate` | `Date \| string \| number \| null` | `null` | Maximum selectable date |
| `disabledDates` | `DateInput[] \| ((d: Date) => boolean) \| null` | `null` | Specific disabled dates or predicate function |
| `disableWeekends` | `boolean` | `false` | Disables Sat/Sun (Gregorian) or Fri (Jalali) |
| `firstDayOfWeek` | `number \| null` | Locale default (`0`, `1`, or `6`) | `0` = Sun, `1` = Mon, ..., `6` = Sat |
| `months` | `1 \| 2` | `1` | Render 1 or 2 side-by-side months |
| `inline` | `boolean` | `false` | Render calendar permanently without input/popover |
| `showTime` | `boolean` | `false` | Enable hour/minute time picker bar |
| `use24Hour` | `boolean` | `true` | 24-hour vs 12-hour AM/PM clock |
| `minuteStep` | `number` | `5` | Step interval for minute +/- buttons |
| `presets` | `boolean \| DatePreset[]` | `false` | Enable default or custom quick-select presets rail |
| `showTodayButton` | `boolean` | `true` | Show Today jump button in footer |
| `clearable` | `boolean` | `true` | Show clear (`×`) button when value exists |
| `showWeekNumbers` | `boolean` | `false` | Show ISO week numbers column |
| `persianDigits` | `boolean` | Auto for `fa-*` | Render digits using Persian numerals (`۰–۹`) |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Visual color scheme |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Input and cell sizing |
| `dir` | `'auto' \| 'ltr' \| 'rtl'` | `'auto'` | Layout direction |
| `disabled` | `boolean` | `false` | Disable interaction |
| `readonly` | `boolean` | `false` | Prevent manual typing while allowing calendar selection |
| `closeOnSelect` | `boolean` | `true` | Auto-close popover after selection |
| `label` | `string` | `''` | Optional field label |
| `hint` | `string` | `''` | Helper text below input |
| `error` | `string` | `''` | Custom error message below input |

### Outputs

| Output | Payload | Description |
| :--- | :--- | :--- |
| `valueChange` | `DatepickerValue` | Emits when selection changes |
| `calendarChange` | `'gregorian' \| 'jalali'` | Emits when calendar switches between Miladi and Shamsi |
| `opened` | `void` | Emits when popover opens |
| `closed` | `void` | Emits when popover closes |
| `monthChange` | `{ year: number; month: number }` | Emits when displayed month/year changes |

---

## Keyboard Navigation

| Key | Action |
| :--- | :--- |
| `ArrowLeft` / `ArrowRight` | Move focus ±1 day (automatically flips in RTL!) |
| `ArrowUp` / `ArrowDown` | Move focus ±1 week |
| `PageUp` / `PageDown` | Previous / Next month |
| `Shift + PageUp` / `Shift + PageDown` | Previous / Next year |
| `Enter` / `Space` | Select focused day |
| `Escape` | Close popover and restore focus to input |

---

## Theming with CSS Variables

Customize any aspect without `::ng-deep`:

```css
ngx-datepicker.brand-emerald {
  --ndp-accent: #059669;
  --ndp-accent-hover: #047857;
  --ndp-accent-soft: rgba(5, 150, 105, 0.14);
  --ndp-radius: 14px;
}
```

See [Theming & Accessibility](./docs/theming-and-a11y.md) for all `--ndp-*` variables.

---

## Development & Testing

```bash
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

---

## License

MIT © [Reza Salehi](./LICENSE)
