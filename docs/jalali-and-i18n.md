# Jalali (Shamsi), Locales & Formatting

`ngx-easy-datepicker` includes a **zero-dependency Jalali (Iranian/Shamsi) calendar engine** alongside full `Intl.DateTimeFormat` localization for Gregorian calendars.

![Jalali Persian RTL Datepicker](./screenshots/jalali-persian-rtl.png)

---

## Live Miladi ↔ Shamsi Switcher (`[showCalendarSwitch]`)

Let users toggle seamlessly between **شمسی (Jalali)** and **میلادی (Gregorian)** right inside the popup while preserving the selected date:

```html
<ngx-datepicker
  [(value)]="selectedDate"
  [(calendar)]="activeCalendar"
  [showCalendarSwitch]="true"
  [showSecondaryDate]="true"
/>
```

- `[showCalendarSwitch]="true"` adds a clean **شمسی / میلادی** segmented switch in the calendar panel header.
- `[showSecondaryDate]="true"` displays the equivalent date in the other calendar (e.g., `Miladi: 2026/12/06` when viewing Shamsi, or `شمسی: ۱۴۰۵/۰۹/۱۵` when viewing Miladi).
- You can also configure `showCalendarSwitch: true` globally inside `provideEasyDatepicker()`.

---

## Native Jalali (Shamsi) Calendar

Switch any instance to the Jalali calendar with a single attribute:

```html
<ngx-datepicker
  [(value)]="date"
  calendar="jalali"
  locale="fa-IR"
  [persianDigits]="true"
  label="تاریخ تولد"
/>
```

Or enable Jalali across your entire Angular application in `app.config.ts`:

```typescript
import { provideEasyDatepicker } from 'ngx-easy-datepicker';

export const appConfig = {
  providers: [
    provideEasyDatepicker({
      calendar: 'jalali',
      locale: 'fa-IR',
      persianDigits: true,
      format: 'yyyy/MM/dd',
    }),
  ],
};
```

### What Happens Automatically in Jalali Mode

1. **Astronomically Accurate Leap Years:** Uses the Kazimierz Borkowski leap-year break table, accurately handling `1399`, `1403` (30 Esfand = `2025-03-20`), `1404` (common year), and `1408`.
2. **Automatic RTL & Week Start:** Sets `dir="rtl"` and starts weeks on **Saturday (`شنبه`)** (`firstDayOfWeek = 6`).
3. **Weekend Support:** `[disableWeekends]="true"` disables **Friday (`جمعه`)** instead of Saturday/Sunday.
4. **Standard Output Values:** Even though the UI displays Jalali dates (`۱۴۰۵/۰۹/۱۵`), the emitted `Date` / `iso` / `timestamp` remains standard Gregorian/ISO so your backend API and database work unchanged!
5. **Typed Persian Input:** Users can type `۱۴۰۵/۰۹/۱۵` or `1405/09/15` directly into the input box and it parses to `2026-12-06`.

---

## Any Gregorian Locale (`locale`)

Because Gregorian month and weekday names are powered by the browser's `Intl.DateTimeFormat`, any BCP 47 locale works out of the box:

```html
<!-- German (Monday start) -->
<ngx-datepicker [(value)]="date" locale="de-DE" format="dd.MM.yyyy" />

<!-- French (Monday start) -->
<ngx-datepicker [(value)]="date" locale="fr-FR" format="dd/MM/yyyy" />

<!-- Arabic (RTL, Saturday start) -->
<ngx-datepicker [(value)]="date" locale="ar-SA" dir="rtl" />

<!-- Japanese -->
<ngx-datepicker [(value)]="date" locale="ja-JP" />
```

---

## Supported Format Tokens

| Token | Example (Gregorian `en-US`) | Example (Jalali `fa-IR`) | Meaning |
| :--- | :--- | :--- | :--- |
| `yyyy` | `2026` | `1405` / `۱۴۰۵` | 4-digit year |
| `yy` | `26` | `05` / `۰۵` | 2-digit year |
| `MMMM` | `December` | `آذر` | Full month name |
| `MMM` | `Dec` | `آذر` | Short month name |
| `MM` | `12` | `09` / `۰۹` | Zero-padded month |
| `M` | `12` | `9` / `۹` | Month number |
| `dd` | `06` | `15` / `۱۵` | Zero-padded day |
| `d` | `6` | `15` / `۱۵` | Day number |
| `HH` / `H` | `14` / `14` | `۱۴` | 24-hour clock |
| `hh` / `h` | `02` / `2` | `۰۲` | 12-hour clock |
| `mm` / `m` | `30` / `30` | `۳۰` | Minutes |
| `a` | `PM` | `ب.ظ` | AM / PM indicator |

---

## Standalone Utility Exports

You can also import and reuse the library's pure calendar functions anywhere in your services or pipes:

```typescript
import {
  formatDate,
  gregorianToJalali,
  isJalaliLeapYear,
  jalaliToGregorian,
  parseDateInput,
  toLatinDigits,
  toPersianDigits,
} from 'ngx-easy-datepicker';

gregorianToJalali(2026, 12, 6); // { year: 1405, month: 9, day: 15 }
jalaliToGregorian(1405, 9, 15); // { year: 2026, month: 12, day: 6 }
isJalaliLeapYear(1403);         // true

formatDate(new Date(2026, 11, 6), {
  calendar: 'jalali',
  locale: 'fa-IR',
  format: 'd MMMM yyyy',
  persianDigits: true,
}); // "۱۵ آذر ۱۴۰۵"
```
