import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '@angular/compiler';
import {
  buildDefaultPresets,
  buildMonthGrid,
  buildMonthSelectionGrid,
  buildYearSelectionGrid,
  formatDate,
  getCalendarAdapter,
} from '../dist/index.js';
import { NGX_DATEPICKER_STYLES } from '../src/components/ngx-datepicker.styles.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'docs', 'screenshots');
const tmpHtmlDir = path.join(rootDir, '.tmp-screenshots');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpHtmlDir, { recursive: true });

function renderDayGrid(panel, weekdays, showWeekNumbers = false) {
  const headerHtml = weekdays.map((w) => `<span class="ndp-weekday">${w}</span>`).join('');
  const weeksHtml = panel.weeks
    .map((week, idx) => {
      const cells = week
        .map((cell) => {
          const classes = ['ndp-day-cell'];
          if (!cell.isCurrentMonth) classes.push('ndp-day--outside');
          if (cell.isToday) classes.push('ndp-day--today');
          if (cell.isSelected) classes.push('ndp-day--selected');
          if (cell.isRangeStart) classes.push('ndp-day--range-start');
          if (cell.isRangeEnd) classes.push('ndp-day--range-end');
          if (cell.isInRange) classes.push('ndp-day--in-range');
          if (cell.isWeekend) classes.push('ndp-day--weekend');
          if (cell.isDisabled) classes.push('ndp-day--disabled');
          return `<button type="button" class="${classes.join(' ')}"><span class="ndp-day-num">${cell.displayLabel}</span></button>`;
        })
        .join('');
      const wk = showWeekNumbers ? `<span class="ndp-week-num">${panel.weekNumbers[idx]}</span>` : '';
      return `<div class="ndp-week-row">${wk}${cells}</div>`;
    })
    .join('');

  return `
    <div class="ndp-month-grid">
      <div class="ndp-weekdays">${showWeekNumbers ? '<span class="ndp-week-num-head">#</span>' : ''}${headerHtml}</div>
      ${weeksHtml}
    </div>
  `;
}

function wrapPage(title, subtitle, bodyHtml, darkBg = false) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 36px 40px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: ${darkBg ? 'radial-gradient(circle at top left, #1e1b4b, #020617 70%)' : 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)'};
      color: ${darkBg ? '#f8fafc' : '#0f172a'};
      min-height: 100vh;
    }
    .showcase-head {
      margin-bottom: 24px;
    }
    .showcase-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      background: ${darkBg ? 'rgba(99, 102, 241, 0.25)' : 'rgba(79, 70, 229, 0.1)'};
      color: ${darkBg ? '#a5b4fc' : '#4338ca'};
      margin-bottom: 8px;
    }
    .showcase-title {
      margin: 0 0 4px;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .showcase-sub {
      margin: 0;
      font-size: 13.5px;
      color: ${darkBg ? '#94a3b8' : '#475569'};
    }
    .row {
      display: flex;
      align-items: flex-start;
      gap: 32px;
      flex-wrap: nowrap;
    }
    .card-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .caption {
      font-size: 12px;
      font-weight: 600;
      color: ${darkBg ? '#cbd5e1' : '#475569'};
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .ndp-panel--static {
      position: static !important;
      margin-top: 6px;
    }
    ${NGX_DATEPICKER_STYLES}
  </style>
</head>
<body>
  <div class="showcase-head">
    <span class="showcase-badge">ngx-easy-datepicker</span>
    <h1 class="showcase-title">${title}</h1>
    <p class="showcase-sub">${subtitle}</p>
  </div>
  ${bodyHtml}
</body>
</html>`;
}

function captureHtml(name, html, width, height) {
  const htmlPath = path.join(tmpHtmlDir, `${name}.html`);
  const pngPath = path.join(outDir, `${name}.png`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  execFileSync(
    CHROME_PATH,
    [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=2',
      `--window-size=${width},${height}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' },
  );
  console.log(`Captured ${pngPath}`);
}

const adapterGreg = getCalendarAdapter('gregorian');
const weekdaysEn = adapterGreg.getWeekdayNames('en-US', 0, 'narrow');

// 1. Hero overview: Single picker + Dual-month range picker with presets
const decSingle = buildMonthGrid({
  year: 2026,
  month: 12,
  calendar: 'gregorian',
  locale: 'en-US',
  firstDayOfWeek: 0,
  persianDigits: false,
  selectedDates: [new Date(2026, 11, 16)],
  rangeStart: null,
  rangeEnd: null,
  hoverDate: null,
  minDate: null,
  maxDate: null,
  disabledDates: null,
  disableWeekends: false,
});

const rangeStart = new Date(2026, 11, 10);
const rangeEnd = new Date(2027, 0, 8);
const decRange = buildMonthGrid({
  year: 2026,
  month: 12,
  calendar: 'gregorian',
  locale: 'en-US',
  firstDayOfWeek: 0,
  persianDigits: false,
  selectedDates: [],
  rangeStart,
  rangeEnd,
  hoverDate: null,
  minDate: null,
  maxDate: null,
  disabledDates: null,
  disableWeekends: false,
});
const janRange = buildMonthGrid({
  year: 2027,
  month: 1,
  calendar: 'gregorian',
  locale: 'en-US',
  firstDayOfWeek: 0,
  persianDigits: false,
  selectedDates: [],
  rangeStart,
  rangeEnd,
  hoverDate: null,
  minDate: null,
  maxDate: null,
  disabledDates: null,
  disableWeekends: false,
});
const enPresets = buildDefaultPresets('range', 'en-US', 'gregorian');

const heroHtml = wrapPage(
  'Signal-First Angular Datepicker & Range Picker',
  'Zero external dependencies · Standalone & Zoneless · ControlValueAccessor & Reactive Forms ready',
  `<div class="row">
    <div class="card-col">
      <div class="caption">&lt;ngx-datepicker [(value)]="date" /&gt;</div>
      <div class="ndp-host" data-theme="light" data-size="md" dir="ltr">
        <div class="ndp-wrapper">
          <label class="ndp-label">Departure Date</label>
          <div class="ndp-input-box ndp-input-box--open">
            <span class="ndp-icon-leading"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
            <input class="ndp-input" value="2026-12-16" readonly />
            <button type="button" class="ndp-clear-btn"><svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
          </div>
          <div class="ndp-panel ndp-panel--static">
            <div class="ndp-panel-body">
              <div class="ndp-calendar-area">
                <div class="ndp-header">
                  <button class="ndp-nav-btn">‹</button>
                  <div class="ndp-header-titles">
                    <div class="ndp-header-group">
                      <button class="ndp-pill-btn">December</button>
                      <button class="ndp-pill-btn">2026</button>
                    </div>
                  </div>
                  <button class="ndp-nav-btn">›</button>
                </div>
                <div class="ndp-months-row">${renderDayGrid(decSingle, weekdaysEn)}</div>
                <div class="ndp-footer">
                  <button class="ndp-footer-link">Today</button>
                  <div class="ndp-footer-actions"><button class="ndp-footer-ghost">Clear</button></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card-col">
      <div class="caption">&lt;ngx-datepicker mode="range" [months]="2" [presets]="true" /&gt;</div>
      <div class="ndp-host" data-theme="light" data-size="md" dir="ltr" style="max-width:none;">
        <div class="ndp-wrapper">
          <label class="ndp-label">Sprint Window</label>
          <div class="ndp-input-box ndp-input-box--open" style="max-width:340px;">
            <span class="ndp-icon-leading"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
            <input class="ndp-input" value="2026-12-10 → 2027-01-08" readonly />
            <button type="button" class="ndp-clear-btn"><svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
          </div>
          <div class="ndp-panel ndp-panel--static">
            <div class="ndp-panel-body">
              <aside class="ndp-presets">
                ${enPresets.map((p) => `<button class="ndp-preset-btn">${p.label}</button>`).join('')}
              </aside>
              <div class="ndp-calendar-area">
                <div class="ndp-header">
                  <button class="ndp-nav-btn">‹</button>
                  <div class="ndp-header-titles">
                    <div class="ndp-header-group"><button class="ndp-pill-btn">December</button><button class="ndp-pill-btn">2026</button></div>
                    <span class="ndp-header-spacer"></span>
                    <div class="ndp-header-group"><button class="ndp-pill-btn">January</button><button class="ndp-pill-btn">2027</button></div>
                  </div>
                  <button class="ndp-nav-btn">›</button>
                </div>
                <div class="ndp-months-row">
                  ${renderDayGrid(decRange, weekdaysEn)}
                  ${renderDayGrid(janRange, weekdaysEn)}
                </div>
                <div class="ndp-footer">
                  <button class="ndp-footer-link">Today</button>
                  <div class="ndp-footer-actions">
                    <button class="ndp-footer-ghost">Clear</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`,
);
captureHtml('hero-overview', heroHtml, 1180, 620);

// 2. Dark Mode + Time Picker + Disabled Weekends + Week Numbers
const darkGrid = buildMonthGrid({
  year: 2026,
  month: 12,
  calendar: 'gregorian',
  locale: 'en-US',
  firstDayOfWeek: 1,
  persianDigits: false,
  selectedDates: [new Date(2026, 11, 15)],
  rangeStart: null,
  rangeEnd: null,
  hoverDate: null,
  minDate: new Date(2026, 11, 4),
  maxDate: null,
  disabledDates: null,
  disableWeekends: true,
});
const weekdaysMon = adapterGreg.getWeekdayNames('en-US', 1, 'narrow');

const darkHtml = wrapPage(
  'Dark Mode, Time Picker, Week Numbers & Constraints',
  'Built-in light/dark/auto themes, 12h/24h time stepper, and automatic weekend or min/max validation',
  `<div class="row">
    <div class="card-col">
      <div class="caption">theme="dark" [showTime]="true" [showWeekNumbers]="true" [disableWeekends]="true"</div>
      <div class="ndp-host" data-theme="dark" data-size="md" dir="ltr" style="max-width:none;">
        <div class="ndp-wrapper">
          <label class="ndp-label">Meeting Schedule</label>
          <div class="ndp-input-box ndp-input-box--open" style="max-width:340px;">
            <span class="ndp-icon-leading"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
            <input class="ndp-input" value="2026-12-15 14:30" readonly />
          </div>
          <div class="ndp-panel ndp-panel--static">
            <div class="ndp-panel-body">
              <div class="ndp-calendar-area">
                <div class="ndp-header">
                  <button class="ndp-nav-btn">‹</button>
                  <div class="ndp-header-titles">
                    <div class="ndp-header-group"><button class="ndp-pill-btn">December</button><button class="ndp-pill-btn">2026</button></div>
                  </div>
                  <button class="ndp-nav-btn">›</button>
                </div>
                <div class="ndp-months-row">${renderDayGrid(darkGrid, weekdaysMon, true)}</div>
                <div class="ndp-time-bar">
                  <div class="ndp-time-label">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                    <span>Time</span>
                  </div>
                  <div class="ndp-time-controls">
                    <div class="ndp-time-unit"><button class="ndp-time-step">-</button><span class="ndp-time-val">14</span><button class="ndp-time-step">+</button></div>
                    <span class="ndp-time-colon">:</span>
                    <div class="ndp-time-unit"><button class="ndp-time-step">-</button><span class="ndp-time-val">30</span><button class="ndp-time-step">+</button></div>
                  </div>
                </div>
                <div class="ndp-footer">
                  <button class="ndp-footer-link">Today</button>
                  <div class="ndp-footer-actions">
                    <button class="ndp-footer-ghost">Clear</button>
                    <button class="ndp-footer-primary">Apply</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card-col">
      <div class="caption">Month &amp; Year Quick Jump Grids + Validation States</div>
      <div class="ndp-host" data-theme="dark" data-size="md" dir="ltr" style="max-width:none;">
        <div class="ndp-wrapper" style="gap:16px;">
          <div class="ndp-panel ndp-panel--static">
            <div class="ndp-calendar-area">
              <div class="ndp-header">
                <button class="ndp-nav-btn">‹</button>
                <div class="ndp-header-titles"><button class="ndp-pill-btn">2026</button></div>
                <button class="ndp-nav-btn">›</button>
              </div>
              <div class="ndp-subgrid">
                ${buildMonthSelectionGrid({
                  viewYear: 2026,
                  activeMonth: 12,
                  selectedMonth: { year: 2026, month: 12, day: 15 },
                  calendar: 'gregorian',
                  locale: 'en-US',
                })
                  .map(
                    (m) =>
                      `<button class="ndp-subgrid-btn ${m.isCurrent ? 'ndp-subgrid-btn--current' : ''} ${m.isSelected ? 'ndp-subgrid-btn--selected' : ''}">${m.label}</button>`,
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="ndp-wrapper" style="width:300px;">
            <label class="ndp-label">Deadline (Validated)</label>
            <div class="ndp-input-box ndp-input-box--invalid">
              <span class="ndp-icon-leading"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
              <input class="ndp-input" value="2026-99-99" readonly />
            </div>
            <p class="ndp-message ndp-message--error">Invalid date format</p>
          </div>
        </div>
      </div>
    </div>
  </div>`,
  true,
);
captureHtml('dark-time-and-views', darkHtml, 960, 680);

// 3. Built-in Jalali (Shamsi) Persian RTL Calendar
const adapterJalali = getCalendarAdapter('jalali');
const weekdaysFa = adapterJalali.getWeekdayNames('fa-IR', 6, 'narrow');
const jalaliPresets = buildDefaultPresets('range', 'fa-IR', 'jalali');
const jalaliStart = adapterJalali.toNativeDate({ year: 1405, month: 9, day: 10 });
const jalaliEnd = adapterJalali.toNativeDate({ year: 1405, month: 9, day: 18 });
const jalaliGrid = buildMonthGrid({
  year: 1405,
  month: 9,
  calendar: 'jalali',
  locale: 'fa-IR',
  firstDayOfWeek: 6,
  persianDigits: true,
  selectedDates: [],
  rangeStart: jalaliStart,
  rangeEnd: jalaliEnd,
  hoverDate: null,
  minDate: null,
  maxDate: null,
  disabledDates: null,
  disableWeekends: false,
});

const jalaliDisplay = `${formatDate(jalaliStart, { calendar: 'jalali', locale: 'fa-IR', format: 'yyyy/MM/dd', persianDigits: true })} تا ${formatDate(jalaliEnd, { calendar: 'jalali', locale: 'fa-IR', format: 'yyyy/MM/dd', persianDigits: true })}`;

const jalaliHtml = wrapPage(
  'Native Jalali (Shamsi) &amp; RTL Support — Zero Moment/Dayjs Needed',
  'Built-in Borkowski calendar math, Persian digits, Friday weekend detection, and automatic RTL layout',
  `<div class="row">
    <div class="card-col">
      <div class="caption">&lt;ngx-datepicker calendar="jalali" locale="fa-IR" mode="range" [presets]="true" /&gt;</div>
      <div class="ndp-host" data-theme="light" data-size="md" dir="rtl" style="max-width:none;">
        <div class="ndp-wrapper">
          <label class="ndp-label">بازه تاریخ سفر</label>
          <div class="ndp-input-box ndp-input-box--open" style="max-width:360px;">
            <span class="ndp-icon-leading"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
            <input class="ndp-input" value="${jalaliDisplay}" readonly />
          </div>
          <div class="ndp-panel ndp-panel--static">
            <div class="ndp-panel-body">
              <aside class="ndp-presets">
                ${jalaliPresets.map((p) => `<button class="ndp-preset-btn">${p.label}</button>`).join('')}
              </aside>
              <div class="ndp-calendar-area">
                <div class="ndp-header">
                  <button class="ndp-nav-btn">›</button>
                  <div class="ndp-header-titles">
                    <div class="ndp-header-group"><button class="ndp-pill-btn">${jalaliGrid.monthLabel}</button><button class="ndp-pill-btn">${jalaliGrid.yearLabel}</button></div>
                  </div>
                  <button class="ndp-nav-btn">‹</button>
                </div>
                <div class="ndp-months-row">${renderDayGrid(jalaliGrid, weekdaysFa)}</div>
                <div class="ndp-footer">
                  <button class="ndp-footer-link">امروز</button>
                  <div class="ndp-footer-actions"><button class="ndp-footer-ghost">پاک کردن</button></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card-col">
      <div class="caption">[showCalendarSwitch]="true" [showSecondaryDate]="true" theme="dark"</div>
      <div class="ndp-host ndp-inline" data-theme="dark" data-size="md" dir="rtl">
        <div class="ndp-panel ndp-panel--static">
          <div class="ndp-panel-body">
            <div class="ndp-calendar-area">
              <div class="ndp-cal-switch">
                <button class="ndp-cal-switch-btn ndp-cal-switch-btn--active">شمسی</button>
                <button class="ndp-cal-switch-btn">میلادی</button>
              </div>
              <div class="ndp-header">
                <button class="ndp-nav-btn">›</button>
                <div class="ndp-header-titles">
                  <div class="ndp-header-group"><button class="ndp-pill-btn">${jalaliGrid.monthLabel}</button><button class="ndp-pill-btn">${jalaliGrid.yearLabel}</button></div>
                </div>
                <button class="ndp-nav-btn">‹</button>
              </div>
              <div class="ndp-months-row">${renderDayGrid(
                buildMonthGrid({
                  year: 1405,
                  month: 9,
                  calendar: 'jalali',
                  locale: 'fa-IR',
                  firstDayOfWeek: 6,
                  persianDigits: true,
                  selectedDates: [adapterJalali.toNativeDate({ year: 1405, month: 9, day: 15 })],
                  rangeStart: null,
                  rangeEnd: null,
                  hoverDate: null,
                  minDate: null,
                  maxDate: null,
                  disabledDates: null,
                  disableWeekends: true,
                }),
                weekdaysFa,
              )}</div>
              <div class="ndp-time-bar">
                <div class="ndp-time-label">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                  <span>ساعت</span>
                </div>
                <div class="ndp-time-controls">
                  <div class="ndp-time-unit"><button class="ndp-time-step">-</button><span class="ndp-time-val">۱۰</span><button class="ndp-time-step">+</button></div>
                  <span class="ndp-time-colon">:</span>
                  <div class="ndp-time-unit"><button class="ndp-time-step">-</button><span class="ndp-time-val">۳۰</span><button class="ndp-time-step">+</button></div>
                </div>
              </div>
              <div class="ndp-secondary-date">Miladi: 2026/12/06</div>
              <div class="ndp-footer">
                <button class="ndp-footer-link">امروز</button>
                <div class="ndp-footer-actions"><button class="ndp-footer-ghost">پاک کردن</button></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`,
);
captureHtml('jalali-persian-rtl', jalaliHtml, 1020, 690);

// Clean up temporary html files
fs.rmSync(tmpHtmlDir, { recursive: true, force: true });
