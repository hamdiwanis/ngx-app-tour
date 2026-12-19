# Tour options

Passed to `start()` or `define()`, or to `provideAppTour()` as app-wide defaults.

| Option | Default | Description |
| --- | --- | --- |
| `id` | | Used in events and for `persist`. |
| `stepDefaults` | `{}` | Merged into every step. |
| `backdropClick` | `'none'` | `'none'` (the popover nudges), `'next'` or `'close'`. |
| `keyboard` | `true` | Arrow keys and Escape. |
| `showProgress` | `true` | Progress bar and “2 of 5”. |
| `showSkip` · `showClose` | `true` | |
| `persist` | `true` | Remember completed or skipped tours that have an `id`. |
| `mobileBreakpoint` | `600` | Bottom sheet below this width. `0` turns it off. |
| `theme` | `'auto'` | `'light'`, `'dark'` or `'auto'`. |
| `direction` | `'auto'` | `'ltr'`, `'rtl'` or `'auto'`. |
| `labels` | English | `next`, `prev`, `done`, `skip`, `close`, `progress`. |
| `restoreFocus` | `true` | Put focus back where it was when the tour ends. |
