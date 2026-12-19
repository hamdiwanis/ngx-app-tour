---
layout: home

hero:
  name: ngx-app-tour
  text: Product tours for Angular
  tagline: Spotlight any element, guide users step by step, and wait for them to act. Signals, SSR and RTL included, with zero dependencies.
  actions:
    - theme: brand
      text: Get started
      link: /getting-started
    - theme: alt
      text: Playground
      link: https://hamdiwanis.github.io/ngx-app-tour/demo/
    - theme: alt
      text: GitHub
      link: https://github.com/hamdiwanis/ngx-app-tour

features:
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>'
    title: Moving spotlight
    details: Morphs from target to target and follows it through scrolling, resizing and layout shifts.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 10l3-3 3 3M9 14l3 3 3-3"/></svg>'
    title: Always on screen
    details: The popover flips and shifts to stay visible, and becomes a bottom sheet on phones.
    link: /guide/placement
    linkText: Placement
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V5.5a1.5 1.5 0 013 0V11m0-1.5a1.5 1.5 0 013 0V11m0-.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L4.2 14.6a1.5 1.5 0 012.4-1.8L9 15"/></svg>'
    title: Steps users do
    details: Wait for a click, a key, a valid form or any DOM event before moving on.
    link: /guide/interactive
    linkText: Interactive steps
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 000-6H9a3 3 0 010-6h6.5"/></svg>'
    title: Real-app ready
    details: Waits for lazy content, navigates between routes and runs async hooks before a step.
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.2l2.7 2.7L16.2 9.4"/></svg>'
    title: Shows once
    details: Remembers who finished or skipped a tour. Storage is pluggable, so it can live on your server.
    link: /guide/show-once
    linkText: Show once
  - icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>'
    title: Zero dependencies
    details: Its own positioning, spotlight and scrolling. No CDK, no UI kit. About 14 kB gzipped, styles included.
---

<div class="at-home">

## See it in action

<p class="at-lead">Each step moves the spotlight and the popover follows. Steps can wait for the user, and every move is a typed event you can track.</p>

<TourDemo />

## Up and running in a minute

<p class="at-lead">One package, no stylesheet to register, nothing to configure.</p>

<div class="at-steps">
<div class="at-step">
<span class="n">1</span>

### Install

```sh
npm install ngx-app-tour
```

</div>
<div class="at-step">
<span class="n">2</span>

### Mark the elements

```html
<input tourAnchor="search" placeholder="Search…" />
```

</div>
<div class="at-step">
<span class="n">3</span>

### Start the tour

```ts
inject(TourService).startIfNotSeen('welcome', [
  { anchorId: 'search', title: 'Search', content: 'Find anything from here.' },
]);
```

</div>
</div>

## Why not build it yourself?

<p class="at-lead">A tooltip that points at a button is an afternoon. A tour that holds up in a real app is not.</p>

<div class="at-compare">
<div>

### A hand-rolled tour

- Breaks when the target loads late or sits on another route
- Popover runs off screen, or ends up behind a sticky header
- No focus handling, keyboard or screen reader support
- Shows again on every visit

</div>
<div class="hot">

### ngx-app-tour

- Waits for targets, navigates routes, runs async hooks
- Flips, shifts and scrolls into view; a bottom sheet on phones
- Dialog semantics, focus, keyboard, reduced motion
- Remembers who has seen it

</div>
</div>

<div class="at-callout">

::: tip Upgrading from 1.x?
Most 1.x code keeps working through deprecated aliases. The [upgrade guide](/project/migration) lists the few required changes.
:::

</div>

</div>
