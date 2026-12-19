# Translations and RTL

Every label is configurable, and layouts mirror in right-to-left.

```ts
provideAppTour({
  labels: {
    next: 'التالي', prev: 'السابق', done: 'تم',
    skip: 'تخطي', close: 'إغلاق', progress: '{current} من {total}',
  },
});
```

Direction is read from the page (`dir="rtl"`) or forced with `direction`. Placements are written for left-to-right and mirror automatically, and so do the arrow keys.

<LiveExample id="rtl" :height="130" />
