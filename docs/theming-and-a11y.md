# Theming, CSS Variables & Accessibility

![Dark Mode, Time Picker, and Validation](./screenshots/dark-time-and-views.png)

## Built-In Themes (`theme`)

Choose between three built-in modes:
- `theme="light"` (default): Crisp white surface with Indigo accent.
- `theme="dark"`: Slate-900 surface with subtle borders and Indigo-500 accent.
- `theme="auto"`: Automatically follows the user's OS `@media (prefers-color-scheme: dark)` setting!

```html
<ngx-datepicker [(value)]="date" theme="auto" />
```

## Size Variants (`size`)

```html
<ngx-datepicker [(value)]="date" size="sm" />
<ngx-datepicker [(value)]="date" size="md" />
<ngx-datepicker [(value)]="date" size="lg" />
```

## Customizing with CSS Custom Properties

All colors, radii, shadows, and typography live on `.ndp-host` CSS variables — no `::ng-deep` required:

| Variable | Light Default | Dark Default | Controls |
| :--- | :--- | :--- | :--- |
| `--ndp-accent` | `#4f46e5` | `#6366f1` | Selected day, focus ring, primary buttons |
| `--ndp-accent-hover` | `#4338ca` | `#818cf8` | Primary button hover |
| `--ndp-accent-soft` | `rgba(79, 70, 229, 0.12)` | `rgba(99, 102, 241, 0.22)` | Range fill & input focus ring |
| `--ndp-accent-text` | `#ffffff` | `#ffffff` | Text inside selected day pill |
| `--ndp-bg` | `#ffffff` | `#0f172a` | Input & calendar panel background |
| `--ndp-surface` | `#f8fafc` | `#1e293b` | Presets sidebar & time bar background |
| `--ndp-surface-hover` | `#f1f5f9` | `#334155` | Day hover & button hover |
| `--ndp-border` | `#e2e8f0` | `#334155` | Borders & dividers |
| `--ndp-border-focus` | `#6366f1` | `#818cf8` | Open/focused input border |
| `--ndp-text` | `#0f172a` | `#f8fafc` | Primary text |
| `--ndp-text-muted` | `#64748b` | `#94a3b8` | Weekday headers, weekends, icons |
| `--ndp-text-outside` | `#94a3b8` | `#475569` | Outside-month & disabled days |
| `--ndp-danger` | `#dc2626` | `#f87171` | Invalid border & error text |
| `--ndp-radius` | `12px` | `12px` | Popover card border radius |
| `--ndp-radius-sm` | `8px` | `8px` | Input, day cells, buttons radius |
| `--ndp-shadow` | Subtle elevation | Deep dark elevation | Popover shadow |
| `--ndp-font` | System sans stack | System sans stack | Font family (set e.g. `Vazirmatn` for Persian) |

### Example: Persian Font + Emerald Brand Theme

```css
ngx-datepicker.persian-brand {
  --ndp-font: 'Vazirmatn', Tahoma, sans-serif;
  --ndp-accent: #059669;
  --ndp-accent-hover: #047857;
  --ndp-accent-soft: rgba(5, 150, 105, 0.14);
  --ndp-border-focus: #10b981;
}
```

---

## Accessibility (ARIA & Keyboard)

- **ARIA Grid Semantics:** Calendar uses `role="dialog"`, `role="grid"`, `role="row"`, `role="columnheader"`, and `role="gridcell"`.
- **State Attributes:** Each day cell carries `aria-label` (full localized date, e.g., `"6 December 2026"`), `aria-selected`, `aria-disabled`, and `aria-current="date"` for today.
- **RTL-Aware Keyboard Navigation:** Pressing `ArrowRight` advances one day in LTR, and moves backward one day in RTL (`ArrowLeft` advances one day in RTL).
- **Focus Management:** Closing with `Escape` or **Apply** cleanly restores focus back to the input element.
