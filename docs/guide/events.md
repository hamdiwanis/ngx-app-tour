# Events and signals

Typed events for analytics, and signals for templates.

```ts
tour.events$.subscribe((e) => {
  if (e.type === 'end') {
    analytics.track('tour_end', { tour: e.tourId, reason: e.reason, step: e.index });
  }
});
```

| Event | When |
| --- | --- |
| `start` | A tour starts |
| `show` / `hide` | A step is shown or hidden |
| `pause` / `resume` | The tour is paused or resumed |
| `missingTarget` | A step's target never appeared |
| `end` | The tour ends, with `reason`: `completed`, `skipped`, `closed` or `error` |

<LiveExample id="events" :height="220" />

## Signals

`status()`, `step()`, `index()`, `total()`, `steps()`, `target()`, `isActive()` and `transitioning()` can be read straight from templates.
