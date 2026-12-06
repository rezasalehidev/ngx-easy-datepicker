export const NGX_DATEPICKER_TEMPLATE = `
<div class="ndp-wrapper">
  @if (label()) {
    <label class="ndp-label" [attr.for]="inputId()">{{ label() }}</label>
  }

  @if (!inline()) {
    <div
      class="ndp-input-box"
      [class.ndp-input-box--open]="panelOpen()"
      [class.ndp-input-box--invalid]="!!validationErrorText()"
      (click)="togglePopover()"
    >
      <span class="ndp-icon-btn ndp-icon-leading" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </span>

      <input
        #dateInput
        [id]="inputId()"
        type="text"
        class="ndp-input"
        [value]="displayText()"
        [placeholder]="resolvedPlaceholder()"
        [disabled]="isDisabled()"
        [readOnly]="readonly() || mode() !== 'single'"
        [attr.aria-expanded]="panelOpen()"
        [attr.aria-haspopup]="'dialog'"
        [attr.aria-invalid]="!!validationErrorText()"
        autocomplete="off"
        (focus)="onInputFocus()"
        (input)="onInputChange($event)"
        (blur)="onInputBlur()"
        (click)="$event.stopPropagation(); openPopover()"
      />

      @if (resolvedClearable() && hasValue() && !isDisabled()) {
        <button
          type="button"
          class="ndp-clear-btn"
          [attr.aria-label]="clearButtonLabel()"
          (click)="clearValue($event)"
        >
          <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      }
    </div>
  }

  @if (panelOpen()) {
    <div
      class="ndp-panel"
      [class.ndp-panel--popover]="!inline()"
      [class.ndp-panel--drop-up]="dropUp()"
      [class.ndp-panel--dual]="months() === 2 && activeView() === 'days'"
      role="dialog"
      [attr.aria-label]="label() || resolvedPlaceholder()"
    >
      <div class="ndp-panel-body">
        @if (activePresets().length > 0 && activeView() === 'days') {
          <aside class="ndp-presets" aria-label="Quick presets">
            @for (preset of activePresets(); track preset.id) {
              <button
                type="button"
                class="ndp-preset-btn"
                (click)="onPresetClick(preset)"
              >
                {{ preset.label }}
              </button>
            }
          </aside>
        }

        <div class="ndp-calendar-area">
          @if (resolvedShowCalendarSwitch()) {
            <div class="ndp-cal-switch" role="tablist" aria-label="Calendar system">
              <button
                type="button"
                role="tab"
                class="ndp-cal-switch-btn"
                [class.ndp-cal-switch-btn--active]="resolvedCalendar() === 'jalali'"
                [attr.aria-selected]="resolvedCalendar() === 'jalali'"
                (click)="switchCalendar('jalali')"
              >
                شمسی
              </button>
              <button
                type="button"
                role="tab"
                class="ndp-cal-switch-btn"
                [class.ndp-cal-switch-btn--active]="resolvedCalendar() === 'gregorian'"
                [attr.aria-selected]="resolvedCalendar() === 'gregorian'"
                (click)="switchCalendar('gregorian')"
              >
                {{ isPersianUi() ? 'میلادی' : 'Miladi' }}
              </button>
            </div>
          }

          <div class="ndp-header">
            <button
              type="button"
              class="ndp-nav-btn"
              [attr.aria-label]="resolvedDir() === 'rtl' ? 'Next' : 'Previous'"
              (click)="navigatePrev()"
            >
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                @if (resolvedDir() === 'rtl') {
                  <path d="M7.5 4.5L13 10l-5.5 5.5" />
                } @else {
                  <path d="M12.5 4.5L7 10l5.5 5.5" />
                }
              </svg>
            </button>

            <div class="ndp-header-titles">
              @if (activeView() === 'days') {
                @for (panel of monthPanels(); track panel.year + '-' + panel.month; let idx = $index) {
                  <div class="ndp-header-group">
                    <button
                      type="button"
                      class="ndp-pill-btn"
                      (click)="toggleView('months')"
                    >
                      {{ panel.monthLabel }}
                    </button>
                    <button
                      type="button"
                      class="ndp-pill-btn"
                      (click)="toggleView('years')"
                    >
                      {{ panel.yearLabel }}
                    </button>
                  </div>
                  @if (monthPanels().length === 2 && idx === 0) {
                    <span class="ndp-header-spacer"></span>
                  }
                }
              } @else if (activeView() === 'months') {
                <button
                  type="button"
                  class="ndp-pill-btn"
                  (click)="toggleView('years')"
                >
                  {{ monthPanels()[0]?.yearLabel }}
                </button>
              } @else {
                <span class="ndp-year-range-title">{{ yearRangeHeader() }}</span>
              }
            </div>

            <button
              type="button"
              class="ndp-nav-btn"
              [attr.aria-label]="resolvedDir() === 'rtl' ? 'Previous' : 'Next'"
              (click)="navigateNext()"
            >
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                @if (resolvedDir() === 'rtl') {
                  <path d="M12.5 4.5L7 10l5.5 5.5" />
                } @else {
                  <path d="M7.5 4.5L13 10l-5.5 5.5" />
                }
              </svg>
            </button>
          </div>

          @if (activeView() === 'days') {
            <div class="ndp-months-row">
              @for (panel of monthPanels(); track panel.year + '-' + panel.month) {
                <div class="ndp-month-grid" role="grid">
                  <div class="ndp-weekdays" role="row">
                    @if (showWeekNumbers()) {
                      <span class="ndp-week-num-head" aria-hidden="true">#</span>
                    }
                    @for (dayName of weekdayHeaders(); track $index) {
                      <span class="ndp-weekday" role="columnheader">{{ dayName }}</span>
                    }
                  </div>

                  @for (week of panel.weeks; track $index; let weekIdx = $index) {
                    <div class="ndp-week-row" role="row">
                      @if (showWeekNumbers()) {
                        <span class="ndp-week-num">{{ panel.weekNumbers[weekIdx] }}</span>
                      }
                      @for (cell of week; track cell.key) {
                        <button
                          type="button"
                          role="gridcell"
                          class="ndp-day-cell"
                          [attr.data-date-key]="cell.key"
                          [attr.aria-label]="cell.ariaLabel"
                          [attr.aria-selected]="cell.isSelected"
                          [attr.aria-disabled]="cell.isDisabled"
                          [attr.aria-current]="cell.isToday ? 'date' : null"
                          [disabled]="cell.isDisabled"
                          [class.ndp-day--outside]="!cell.isCurrentMonth"
                          [class.ndp-day--today]="cell.isToday"
                          [class.ndp-day--selected]="cell.isSelected"
                          [class.ndp-day--range-start]="cell.isRangeStart"
                          [class.ndp-day--range-end]="cell.isRangeEnd"
                          [class.ndp-day--in-range]="cell.isInRange"
                          [class.ndp-day--preview-range]="cell.isPreviewInRange && !cell.isInRange && !cell.isSelected"
                          [class.ndp-day--weekend]="cell.isWeekend"
                          [class.ndp-day--disabled]="cell.isDisabled"
                          (click)="onDayClick(cell)"
                          (mouseenter)="onDayMouseEnter(cell)"
                          (keydown)="onDayKeyDown($event, cell)"
                        >
                          <span class="ndp-day-num">{{ cell.displayLabel }}</span>
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          } @else if (activeView() === 'months') {
            <div class="ndp-subgrid">
              @for (mCell of monthSelectionCells(); track mCell.month) {
                <button
                  type="button"
                  class="ndp-subgrid-btn"
                  [class.ndp-subgrid-btn--current]="mCell.isCurrent"
                  [class.ndp-subgrid-btn--selected]="mCell.isSelected"
                  (click)="onMonthSelect(mCell)"
                >
                  {{ mCell.label }}
                </button>
              }
            </div>
          } @else {
            <div class="ndp-subgrid">
              @for (yCell of yearSelectionCells(); track yCell.year) {
                <button
                  type="button"
                  class="ndp-subgrid-btn"
                  [class.ndp-subgrid-btn--current]="yCell.isCurrent"
                  [class.ndp-subgrid-btn--selected]="yCell.isSelected"
                  (click)="onYearSelect(yCell)"
                >
                  {{ yCell.displayLabel }}
                </button>
              }
            </div>
          }

          @if (showTime() && activeView() === 'days') {
            <div class="ndp-time-bar">
              <div class="ndp-time-label">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span>{{ isPersianUi() ? 'ساعت' : 'Time' }}</span>
              </div>

              <div class="ndp-time-controls">
                <div class="ndp-time-unit">
                  <button type="button" class="ndp-time-step" aria-label="Decrease hour" (click)="adjustHours(-1)">-</button>
                  <span class="ndp-time-val">{{ formattedHourDisplay() }}</span>
                  <button type="button" class="ndp-time-step" aria-label="Increase hour" (click)="adjustHours(1)">+</button>
                </div>

                <span class="ndp-time-colon">:</span>

                <div class="ndp-time-unit">
                  <button type="button" class="ndp-time-step" aria-label="Decrease minute" (click)="adjustMinutes(-1)">-</button>
                  <span class="ndp-time-val">{{ formattedMinuteDisplay() }}</span>
                  <button type="button" class="ndp-time-step" aria-label="Increase minute" (click)="adjustMinutes(1)">+</button>
                </div>

                @if (!resolvedUse24Hour()) {
                  <button type="button" class="ndp-ampm-btn" (click)="toggleAmPm()">
                    {{ amPmLabel() }}
                  </button>
                }
              </div>
            </div>
          }

          @if (secondaryDateText()) {
            <div class="ndp-secondary-date">{{ secondaryDateText() }}</div>
          }

          @if (resolvedShowToday() || !resolvedCloseOnSelect() || showTime()) {
            <div class="ndp-footer">
              @if (resolvedShowToday()) {
                <button type="button" class="ndp-footer-link" (click)="onTodayClick()">
                  {{ todayButtonLabel() }}
                </button>
              } @else {
                <span></span>
              }

              <div class="ndp-footer-actions">
                @if (hasValue() && resolvedClearable()) {
                  <button type="button" class="ndp-footer-ghost" (click)="clearValue()">
                    {{ clearButtonLabel() }}
                  </button>
                }
                @if (!inline() && (!resolvedCloseOnSelect() || showTime() || mode() === 'multiple')) {
                  <button type="button" class="ndp-footer-primary" (click)="closePopover(true)">
                    {{ applyButtonLabel() }}
                  </button>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  }

  @if (validationErrorText()) {
    <p class="ndp-message ndp-message--error" role="alert">{{ validationErrorText() }}</p>
  } @else if (hint()) {
    <p class="ndp-message ndp-message--hint">{{ hint() }}</p>
  }
</div>
`;
