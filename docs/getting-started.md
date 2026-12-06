# Getting Started

`ngx-easy-datepicker` is a standalone, Signal-first Angular component library built specifically for modern Angular (`17.2+`, `18`, `19`, `20+`). It has **zero third-party runtime dependencies** — no Moment.js, no Day.js, no `@angular/material`, and no CDK setup required.

## Installation

```bash
npm install ngx-easy-datepicker
```

Peer dependencies required in your Angular workspace:
- `@angular/core >= 17.2.0`
- `@angular/common >= 17.2.0`
- `@angular/forms >= 17.2.0`

## Standalone Component Usage (Recommended)

Import `NgxDatepickerComponent` directly in any standalone component:

```typescript
import { Component, signal } from '@angular/core';
import { NgxDatepickerComponent } from 'ngx-easy-datepicker';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [NgxDatepickerComponent],
  template: `
    <ngx-datepicker
      [(value)]="eventDate"
      label="Event Date"
      hint="Pick any weekday"
      [disableWeekends]="true"
    />
  `,
})
export class EventFormComponent {
  readonly eventDate = signal<Date | null>(null);
}
```

## NgModule Usage

Because `NgxDatepickerComponent` is `standalone: true`, you can also import it directly in any `NgModule`:

```typescript
import { NgModule } from '@angular/core';
import { NgxDatepickerComponent } from 'ngx-easy-datepicker';

@NgModule({
  imports: [NgxDatepickerComponent],
})
export class SharedModule {}
```

## Global Configuration (`provideEasyDatepicker`)

Avoid repeating `locale`, `calendar`, `theme`, `valueType`, or `firstDayOfWeek` across every template by registering global defaults once in `app.config.ts`:

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideEasyDatepicker } from 'ngx-easy-datepicker';

export const appConfig: ApplicationConfig = {
  providers: [
    provideEasyDatepicker({
      calendar: 'gregorian',
      locale: 'en-GB',
      firstDayOfWeek: 1,
      valueType: 'iso',
      theme: 'auto',
      size: 'md',
      showTodayButton: true,
      clearable: true,
      closeOnSelect: true,
    }),
  ],
};
```

Any attribute passed directly to `<ngx-datepicker ... />` overrides the global configuration for that instance.

## Zoneless & SSR / Hydration Support

- **Zoneless Ready:** Uses `ChangeDetectionStrategy.OnPush` and Angular Signals (`signal`, `computed`, `input`, `model`, `output`). Works seamlessly with `provideExperimentalZonelessChangeDetection()`.
- **SSR Safe:** All browser DOM interactions (click-outside listeners, Escape key handler, viewport edge-flip detection, and keyboard cell focus) are guarded with `isPlatformBrowser(PLATFORM_ID)` and Angular's `DOCUMENT` token. Rendering on the server never throws `window is not defined` or `document is not defined`.
