export const NGX_DATEPICKER_STYLES = `
.ndp-host {
  --ndp-accent: #4f46e5;
  --ndp-accent-hover: #4338ca;
  --ndp-accent-soft: rgba(79, 70, 229, 0.12);
  --ndp-accent-text: #ffffff;
  --ndp-bg: #ffffff;
  --ndp-surface: #f8fafc;
  --ndp-surface-hover: #f1f5f9;
  --ndp-border: #e2e8f0;
  --ndp-border-focus: #6366f1;
  --ndp-text: #0f172a;
  --ndp-text-muted: #64748b;
  --ndp-text-outside: #94a3b8;
  --ndp-danger: #dc2626;
  --ndp-radius: 12px;
  --ndp-radius-sm: 8px;
  --ndp-shadow: 0 20px 45px -12px rgba(15, 23, 42, 0.16), 0 4px 12px -2px rgba(15, 23, 42, 0.06);
  --ndp-font: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  display: inline-block;
  position: relative;
  font-family: var(--ndp-font);
  color: var(--ndp-text);
  width: 100%;
  max-width: 320px;
  box-sizing: border-box;
}

.ndp-host *,
.ndp-host *::before,
.ndp-host *::after {
  box-sizing: border-box;
}

.ndp-host.ndp-inline {
  max-width: fit-content;
}

.ndp-host[data-theme='dark'] {
  --ndp-accent: #6366f1;
  --ndp-accent-hover: #818cf8;
  --ndp-accent-soft: rgba(99, 102, 241, 0.22);
  --ndp-accent-text: #ffffff;
  --ndp-bg: #0f172a;
  --ndp-surface: #1e293b;
  --ndp-surface-hover: #334155;
  --ndp-border: #334155;
  --ndp-border-focus: #818cf8;
  --ndp-text: #f8fafc;
  --ndp-text-muted: #94a3b8;
  --ndp-text-outside: #475569;
  --ndp-danger: #f87171;
  --ndp-shadow: 0 24px 50px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(148, 163, 184, 0.12);
}

@media (prefers-color-scheme: dark) {
  .ndp-host[data-theme='auto'] {
    --ndp-accent: #6366f1;
    --ndp-accent-hover: #818cf8;
    --ndp-accent-soft: rgba(99, 102, 241, 0.22);
    --ndp-accent-text: #ffffff;
    --ndp-bg: #0f172a;
    --ndp-surface: #1e293b;
    --ndp-surface-hover: #334155;
    --ndp-border: #334155;
    --ndp-border-focus: #818cf8;
    --ndp-text: #f8fafc;
    --ndp-text-muted: #94a3b8;
    --ndp-text-outside: #475569;
    --ndp-danger: #f87171;
    --ndp-shadow: 0 24px 50px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(148, 163, 184, 0.12);
  }
}

.ndp-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ndp-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ndp-text);
  line-height: 1.3;
}

.ndp-input-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--ndp-bg);
  border: 1px solid var(--ndp-border);
  border-radius: var(--ndp-radius-sm);
  padding: 0 10px;
  height: 40px;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.ndp-host[data-size='sm'] .ndp-input-box {
  height: 34px;
  padding: 0 8px;
}

.ndp-host[data-size='lg'] .ndp-input-box {
  height: 46px;
  padding: 0 12px;
}

.ndp-input-box:hover {
  border-color: var(--ndp-text-muted);
}

.ndp-input-box--open,
.ndp-input-box:focus-within {
  border-color: var(--ndp-border-focus);
  box-shadow: 0 0 0 3px var(--ndp-accent-soft);
}

.ndp-input-box--invalid {
  border-color: var(--ndp-danger);
}

.ndp-host.ndp-disabled .ndp-input-box {
  opacity: 0.55;
  cursor: not-allowed;
  background: var(--ndp-surface);
}

.ndp-icon-leading {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ndp-text-muted);
  flex-shrink: 0;
}

.ndp-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ndp-text);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
  cursor: inherit;
}

.ndp-host[data-size='sm'] .ndp-input {
  font-size: 13px;
}

.ndp-host[data-size='lg'] .ndp-input {
  font-size: 15px;
}

.ndp-input::placeholder {
  color: var(--ndp-text-outside);
}

.ndp-clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ndp-text-muted);
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ndp-clear-btn:hover {
  background: var(--ndp-surface-hover);
  color: var(--ndp-text);
}

.ndp-panel {
  background: var(--ndp-bg);
  border: 1px solid var(--ndp-border);
  border-radius: var(--ndp-radius);
  box-shadow: var(--ndp-shadow);
  width: max-content;
  max-width: 96vw;
  overflow: hidden;
  user-select: none;
}

.ndp-panel--popover {
  position: absolute;
  top: calc(100% + 6px);
  inset-inline-start: 0;
  z-index: 1050;
  animation: ndp-fade-in 0.14s ease-out;
}

.ndp-panel--drop-up {
  top: auto;
  bottom: calc(100% + 6px);
}

@keyframes ndp-fade-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ndp-panel-body {
  display: flex;
  flex-direction: row;
}

.ndp-presets {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 10px;
  background: var(--ndp-surface);
  border-inline-end: 1px solid var(--ndp-border);
  min-width: 132px;
}

.ndp-preset-btn {
  border: none;
  background: transparent;
  color: var(--ndp-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  text-align: start;
  padding: 7px 10px;
  border-radius: var(--ndp-radius-sm);
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.ndp-preset-btn:hover {
  background: var(--ndp-accent-soft);
  color: var(--ndp-accent);
}

.ndp-calendar-area {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ndp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ndp-header-titles {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 8px;
}

.ndp-header-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ndp-header-spacer {
  width: 12px;
}

.ndp-pill-btn {
  border: none;
  background: transparent;
  color: var(--ndp-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.ndp-pill-btn:hover {
  background: var(--ndp-surface-hover);
}

.ndp-year-range-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ndp-text);
}

.ndp-nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--ndp-border);
  border-radius: var(--ndp-radius-sm);
  background: var(--ndp-bg);
  color: var(--ndp-text);
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}

.ndp-nav-btn:hover {
  background: var(--ndp-surface-hover);
}

.ndp-months-row {
  display: flex;
  flex-direction: row;
  gap: 18px;
}

.ndp-month-grid {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ndp-weekdays,
.ndp-week-row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 36px;
  align-items: center;
}

.ndp-host[data-size='sm'] .ndp-weekdays,
.ndp-host[data-size='sm'] .ndp-week-row {
  grid-auto-columns: 31px;
}

.ndp-host[data-size='lg'] .ndp-weekdays,
.ndp-host[data-size='lg'] .ndp-week-row {
  grid-auto-columns: 40px;
}

.ndp-weekday,
.ndp-week-num-head {
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: var(--ndp-text-muted);
  text-transform: uppercase;
}

.ndp-week-num {
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: var(--ndp-text-outside);
  border-inline-end: 1px dashed var(--ndp-border);
  margin-inline-end: 2px;
}

.ndp-day-cell {
  position: relative;
  height: 34px;
  border: none;
  background: transparent;
  color: var(--ndp-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 0;
  border-radius: var(--ndp-radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.1s ease, color 0.1s ease;
}

.ndp-host[data-size='sm'] .ndp-day-cell {
  height: 30px;
  font-size: 12px;
}

.ndp-host[data-size='lg'] .ndp-day-cell {
  height: 38px;
  font-size: 14px;
}

.ndp-day-cell:hover:not(:disabled):not(.ndp-day--selected) {
  background: var(--ndp-surface-hover);
}

.ndp-day-cell:focus-visible {
  outline: 2px solid var(--ndp-accent);
  outline-offset: -2px;
}

.ndp-day--outside {
  color: var(--ndp-text-outside);
}

.ndp-day--weekend:not(.ndp-day--selected):not(.ndp-day--outside) {
  color: var(--ndp-text-muted);
}

.ndp-day--today:not(.ndp-day--selected)::after {
  content: '';
  position: absolute;
  bottom: 4px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--ndp-accent);
}

.ndp-day--in-range,
.ndp-day--preview-range {
  background: var(--ndp-accent-soft);
  color: var(--ndp-accent);
  border-radius: 0;
}

.ndp-day--selected {
  background: var(--ndp-accent);
  color: var(--ndp-accent-text);
  font-weight: 600;
}

.ndp-day--range-start {
  border-start-start-radius: var(--ndp-radius-sm);
  border-end-start-radius: var(--ndp-radius-sm);
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}

.ndp-day--range-end {
  border-start-end-radius: var(--ndp-radius-sm);
  border-end-end-radius: var(--ndp-radius-sm);
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}

.ndp-day--range-start.ndp-day--range-end {
  border-radius: var(--ndp-radius-sm);
}

.ndp-day--disabled {
  color: var(--ndp-text-outside);
  opacity: 0.45;
  text-decoration: line-through;
  cursor: not-allowed;
}

.ndp-subgrid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  min-width: 252px;
  padding: 4px 0;
}

.ndp-subgrid-btn {
  border: 1px solid transparent;
  background: var(--ndp-surface);
  color: var(--ndp-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 10px 8px;
  border-radius: var(--ndp-radius-sm);
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}

.ndp-subgrid-btn:hover {
  background: var(--ndp-surface-hover);
}

.ndp-subgrid-btn--current {
  border-color: var(--ndp-accent);
}

.ndp-subgrid-btn--selected {
  background: var(--ndp-accent);
  color: var(--ndp-accent-text);
}

.ndp-time-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  background: var(--ndp-surface);
  border-radius: var(--ndp-radius-sm);
  border: 1px solid var(--ndp-border);
}

.ndp-time-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ndp-text-muted);
}

.ndp-time-controls {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  direction: ltr;
}

.ndp-time-unit {
  display: inline-flex;
  align-items: center;
  background: var(--ndp-bg);
  border: 1px solid var(--ndp-border);
  border-radius: 6px;
  overflow: hidden;
}

.ndp-time-step {
  border: none;
  background: transparent;
  color: var(--ndp-text-muted);
  width: 24px;
  height: 26px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}

.ndp-time-step:hover {
  background: var(--ndp-surface-hover);
  color: var(--ndp-text);
}

.ndp-time-val {
  min-width: 26px;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.ndp-time-colon {
  font-weight: 700;
  color: var(--ndp-text-muted);
}

.ndp-ampm-btn {
  border: 1px solid var(--ndp-border);
  background: var(--ndp-bg);
  color: var(--ndp-text);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
}

.ndp-ampm-btn:hover {
  background: var(--ndp-surface-hover);
}

.ndp-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ndp-border);
}

.ndp-footer-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ndp-footer-link,
.ndp-footer-ghost {
  border: none;
  background: transparent;
  color: var(--ndp-accent);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.ndp-footer-ghost {
  color: var(--ndp-text-muted);
}

.ndp-footer-link:hover,
.ndp-footer-ghost:hover {
  background: var(--ndp-surface-hover);
}

.ndp-footer-primary {
  border: none;
  background: var(--ndp-accent);
  color: var(--ndp-accent-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
}

.ndp-footer-primary:hover {
  background: var(--ndp-accent-hover);
}

.ndp-message {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
}

.ndp-message--hint {
  color: var(--ndp-text-muted);
}

.ndp-message--error {
  color: var(--ndp-danger);
}

.ndp-cal-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 3px;
  background: var(--ndp-surface);
  border: 1px solid var(--ndp-border);
  border-radius: var(--ndp-radius-sm);
}

.ndp-cal-switch-btn {
  border: none;
  background: transparent;
  color: var(--ndp-text-muted);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}

.ndp-cal-switch-btn--active {
  background: var(--ndp-bg);
  color: var(--ndp-accent);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
}

.ndp-secondary-date {
  font-size: 12px;
  font-weight: 500;
  color: var(--ndp-text-muted);
  background: var(--ndp-surface);
  border: 1px solid var(--ndp-border);
  border-radius: 6px;
  padding: 5px 10px;
  text-align: center;
}
`;
