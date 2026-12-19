# Templates

Use the default popover, or render your own.

Set `stepTemplate` on a step, on a whole tour through `stepDefaults`, or app-wide with `tourStepTemplate`. The template context is typed.

```html
<ng-template tourStepTemplate let-step let-tour="tour" let-index="index" let-total="total">
  <h3>{{ step.title }}</h3>
  <p>{{ step.content }}</p>
  <button (click)="tour.prev()" [disabled]="!tour.hasPrev()">Back</button>
  <button (click)="tour.next()">{{ index + 1 === total ? 'Done' : 'Next' }}</button>
</ng-template>
```

<LiveExample id="template" :height="150" />

`title` and `content` can also be templates, and `content` can be HTML with `html: true` (sanitized by Angular).
