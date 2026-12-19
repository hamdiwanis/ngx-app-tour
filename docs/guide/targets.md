# Targets

A step can point at an anchor, a selector, an element, a function, or nothing at all.

```ts
{ anchorId: 'save' }                                 // <button tourAnchor="save">
{ target: '#billing .plan-card' }                    // CSS selector
{ target: this.chartRef.nativeElement }              // element
{ target: () => document.querySelector('.toast') }   // function
{ placement: 'center' }                              // no target: intro or outro
```

## Targets that load late

A target that isn't rendered yet is waited for, up to `targetTimeout` (3000 ms by default). If it never appears, `missingTarget` decides what happens:

| Value | What happens |
| --- | --- |
| `'skip'` | Skip the step (default) |
| `'center'` | Show the step centered, without a spotlight |
| `'end'` | End the tour |

The first step below waits for a box that appears a second after you press Run. The second points at something that never renders, so it's shown centered.

<LiveExample id="targets" :height="170" />

## Styling the active anchor

The element being highlighted gets the `touranchor--is-active` class while its step is showing.
