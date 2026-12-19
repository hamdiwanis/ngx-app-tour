# Upgrading from 1.x to 2.0

2.0 is a rewrite on current Angular (22+). The old API is kept as deprecated aliases, so most apps upgrade with a few small changes.

## Required

1. **Angular 22+.** 1.x targeted Angular 7.
2. **Remove the stylesheet** from `angular.json`: styles now ship with the component.
   ```diff
   - "node_modules/ngx-app-tour/styles/styles.css",
   ```
3. **Remove `@angular/cdk`** if you only installed it for this library. 2.0 has no dependencies beyond Angular.
4. **Popover markup changed.** 1.x used ng-zorro `ant-popover` classes. If you styled those, move to the `--ngx-tour-*` CSS variables or the `.ngx-tour-*` classes (see [Theming](/guide/theming)).

## Recommended

| 1.x                                              | 2.0                                                            |
| ------------------------------------------------ | -------------------------------------------------------------- |
| `NgxAppTour.forRoot()` in `AppModule`            | `provideAppTour()` in `app.config.ts` (the module still works) |
| `imports: [NgxAppTour]`                          | `imports: [TourAnchorDirective]`                               |
| `tour.initialize(steps, defaults); tour.start()` | `tour.start(steps, { stepDefaults: defaults })`                |
| `tour.startAt(x)`                                | `tour.start(steps, { at: x })` or `tour.goTo(x)`               |
| `tour.getStatus() === TourState.ON`              | `tour.status() === 'running'`                                  |
| `tour.currentStep`                               | `tour.step()`                                                  |
| `tour.stepShow$`, `stepHide$`, `end$`, …         | `tour.events$` filtered by `type`                              |
| `IStepOption`                                    | `TourStep`                                                     |
| `stepId`                                         | `id`                                                           |
| `enableRippleEffect`, `rippleColor`              | `pulse`, `pulseColor`                                          |
| `backdropRadius: '50%'`                          | `spotlightRadius: 'circle'` or a number in px                  |
| `placement: 'topLeft'` etc.                      | `'top-start'` etc. (old names still accepted)                  |

## Behaviour changes

- **Escape and arrow keys** are handled once per tour (1.x handled them once per anchor) and are ignored while typing in a text field.
- **Clicking the backdrop** no longer ends the tour. Set `backdropClick: 'close'` for the 1.x behaviour.
- **Missing targets** are waited for up to 3 s, then skipped. 1.x polled for 2 s and then ended the tour; use `missingTarget: 'end'` for that.
- **Duplicate `tourAnchor` ids** log a warning instead of throwing; the latest one wins.
- **`nextOn`** listeners are removed when you leave the step any other way (1.x leaked them).
- **`nextStep: 0` / `prevStep: 0`** now work (1.x treated 0 as unset).
- **`toggle(true)`** now resumes a paused tour (1.x could never resume).
- Next on the last step reads **Done** and completes the tour; `endBtnTitle` sets its label.
- Step objects you pass in are no longer mutated.
