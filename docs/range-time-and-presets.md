# Range, Multi-Date, Time & Presets

## Single vs Range vs Multiple Modes

### Range Picker (`mode="range"`)

![Single and Dual-Month Range Datepicker](./screenshots/hero-overview.png)

In `mode="range"`, the value shape is `{ start: Date | null, end: Date | null }` (or `iso`/`timestamp` equivalents depending on `valueType`):

```typescript
readonly bookingRange = signal<DateRangeValue<Date> | null>({
  start: new Date(2026, 11, 10),
  end: new Date(2027, 0, 8),
});
```

```html
<ngx-datepicker
  [(value)]="bookingRange"
  mode="range"
  [months]="2"
  [presets]="true"
  label="Hotel Stay"
/>
```

- Hovering over days after picking the start date renders a live range preview highlight.
- Clicking an earlier date than the first click automatically swaps `start` and `end` so users never get stuck.

### Multi-Date Picker (`mode="multiple"`)

Allows toggling multiple discrete dates (`Date[]` / `string[]` / `number[]`):

```html
<ngx-datepicker
  [(value)]="unavailableDays"
  mode="multiple"
  [closeOnSelect]="false"
  label="Blocked Days"
/>
```

When 3 or more dates are selected, the input cleanly summarizes `"3 dates selected"` (or `"۳ تاریخ انتخاب شده"` in Persian).

---

## Quick Presets (`[presets]`)

Pass `[presets]="true"` for localized default presets:
- In **`range`** mode: `Today`, `Last 7 Days`, `Last 30 Days`, `This Month`, `Last Month` (and Persian equivalents in `fa-*` locales).
- In **`single`** mode: `Today`, `Yesterday`, `Tomorrow`, `Next Week`.

Or provide your own `DatePreset[]` array:

```typescript
import { addDays, type DatePreset } from 'ngx-easy-datepicker';

readonly presets: DatePreset[] = [
  {
    id: 'this-week',
    label: 'Next 7 Days',
    getValue: () => {
      const today = new Date();
      return { start: today, end: addDays(today, 6) };
    },
  },
  {
    id: 'quarter',
    label: 'Next 90 Days',
    getValue: () => {
      const today = new Date();
      return { start: today, end: addDays(today, 89) };
    },
  },
];
```

---

## Time Picker (`[showTime]="true"`)

Enable hour and minute selection directly inside the calendar footer:

```html
<ngx-datepicker
  [(value)]="appointment"
  [showTime]="true"
  [use24Hour]="false"
  [minuteStep]="15"
  format="MMM d, yyyy hh:mm a"
/>
```

- `[use24Hour]="true"` (default): shows `00..23`.
- `[use24Hour]="false"`: shows `01..12` plus an `AM`/`PM` toggle button (`ق.ظ`/`ب.ظ` in Persian).
- `[minuteStep]`: configures +/- step size (default `5`).
- In `[showTime]="true"`, clicking a day keeps the panel open so the user can adjust the time before clicking **Apply**.

---

## Inline Calendar (`[inline]="true"`)

Render the calendar directly in the page layout (for booking dashboards, sidebars, or filters) without an input trigger:

```html
<ngx-datepicker
  [(value)]="selectedDate"
  [inline]="true"
  [showWeekNumbers]="true"
  theme="dark"
/>
```
