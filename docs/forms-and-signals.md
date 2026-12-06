# Forms, Signals & Validation

`ngx-easy-datepicker` works cleanly with all three Angular state patterns:
1. Signal two-way binding (`[(value)]`)
2. Reactive Forms (`formControlName`, `[formControl]`)
3. Template-driven Forms (`[(ngModel)]`)

---

## 1. Signal Two-Way Binding (`[(value)]`)

```typescript
import { Component, signal } from '@angular/core';
import { NgxDatepickerComponent } from 'ngx-easy-datepicker';

@Component({
  standalone: true,
  imports: [NgxDatepickerComponent],
  template: `
    <ngx-datepicker [(value)]="startDate" (valueChange)="onDateChanged($event)" />
  `,
})
export class SignalExampleComponent {
  readonly startDate = signal<Date | null>(new Date(2026, 11, 6));

  onDateChanged(next: unknown): void {
    console.log('Updated date:', next);
  }
}
```

## 2. Reactive Forms (`ControlValueAccessor` + `Validator`)

`NgxDatepickerComponent` registers both `NG_VALUE_ACCESSOR` and `NG_VALIDATORS`, so Angular form validation automatically reflects date constraints:

```typescript
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxDatepickerComponent } from 'ngx-easy-datepicker';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NgxDatepickerComponent],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <ngx-datepicker
        formControlName="dueDate"
        label="Project Due Date"
        [minDate]="minDate"
        [maxDate]="maxDate"
        [disableWeekends]="true"
        [error]="dueDateError()"
      />
      <button type="submit" [disabled]="form.invalid">Save</button>
    </form>
  `,
})
export class ReactiveFormExampleComponent {
  private readonly fb = inject(FormBuilder);

  readonly minDate = new Date(2026, 11, 1);
  readonly maxDate = new Date(2026, 11, 31);

  readonly form = this.fb.group({
    dueDate: [null as Date | null, Validators.required],
  });

  dueDateError(): string {
    const ctrl = this.form.controls.dueDate;
    if (!ctrl.touched || !ctrl.errors) return '';
    if (ctrl.errors['required']) return 'Due date is required';
    if (ctrl.errors['minDate']) return 'Date is earlier than allowed';
    if (ctrl.errors['maxDate']) return 'Date is later than allowed';
    if (ctrl.errors['disabledDate']) return 'Weekends are unavailable';
    if (ctrl.errors['invalidDate']) return 'Please enter a valid date';
    return 'Invalid selection';
  }

  submit(): void {
    console.log(this.form.getRawValue());
  }
}
```

### Built-in Validation Error Keys

| Error Key | Payload | Triggered When |
| :--- | :--- | :--- |
| `invalidDate` | `{ raw: string }` | User types an unparseable date string into the input |
| `minDate` | `{ min: Date, actual: Date }` | Selected date is before `[minDate]` |
| `maxDate` | `{ max: Date, actual: Date }` | Selected date is after `[maxDate]` |
| `disabledDate` | `{ actual: Date }` | Selected date matches `[disabledDates]` or `[disableWeekends]` |
| `invalidRange` | `{ start: Date, end: Date }` | Bound range `start` is chronologically after `end` |

## 3. Template-Driven Forms (`[(ngModel)]`)

```html
<ngx-datepicker [(ngModel)]="birthDate" name="birthDate" required />
```

## 4. Eliminating Timezone Bugs with `valueType`

JavaScript's `new Date('2026-12-06')` parses as UTC midnight, which becomes `2026-12-05 19:00` in New York (`UTC-5`). `ngx-easy-datepicker` eliminates this bug in two ways:
1. All internal date parsing creates **local midnight** dates (`new Date(2026, 11, 6, 0, 0, 0, 0)`).
2. Setting `valueType="iso"` binds pure `'YYYY-MM-DD'` strings (or full ISO timestamps when `[showTime]="true"`):

```html
<!-- Emits '2026-12-06' -->
<ngx-datepicker [(value)]="isoString" valueType="iso" />

<!-- Emits { start: '2026-12-01', end: '2026-12-10' } -->
<ngx-datepicker [(value)]="isoRange" mode="range" valueType="iso" />

<!-- Emits Unix epoch milliseconds -->
<ngx-datepicker [(value)]="epochMs" valueType="timestamp" />
```
