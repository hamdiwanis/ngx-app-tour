# Show once

Onboarding that doesn't nag.

```ts
tour.startIfNotSeen('billing-intro', steps);  // false if completed or skipped before
tour.isSeen('billing-intro');
tour.reset('billing-intro');
```

Finishing a tour or pressing **Skip** marks it as seen; closing with × or Escape doesn't. Turn this off with `persist: false`.

<LiveExample id="once" :height="130" />

## Keep it on your server

By default seen tours are stored in `localStorage`. Pass your own storage to keep them with the user's account:

```ts
provideAppTour({}, {
  storage: {
    get: (key) => user.prefs[key] ?? null,
    set: (key, value) => api.savePref(key, value),
    remove: (key) => api.deletePref(key),
  },
});
```
