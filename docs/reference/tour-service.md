# TourService

Runs tours, one at a time. Inject it anywhere.

## Methods

| Method | Description |
| --- | --- |
| `start(steps, options?)` | Start a tour. `options.at` starts at a step id or index. |
| `start(id, options?)` | Start a tour registered with `define()`. |
| `define(id, steps, options?)` | Register a tour by id. |
| `startIfNotSeen(id, steps?, options?)` | Start unless it was completed or skipped before. Returns whether it started. |
| `next()` · `prev()` · `goTo(idOrIndex)` | Move. `next()` on the last step completes the tour. |
| `end()` · `skip()` | Close (not remembered) or skip (remembered). |
| `pause()` · `resume()` · `toggle(pause?)` | Hide the current step and bring it back. |
| `hasNext()` · `hasPrev()` | Whether there's a step to move to. |
| `isSeen(id)` · `reset(id)` | Read or clear what's remembered. |

## Signals

| Signal | Type |
| --- | --- |
| `status` | `'idle' \| 'running' \| 'paused'` |
| `step` | `TourStep \| null` |
| `index` · `total` | `number` |
| `steps` | `readonly TourStep[]` |
| `target` | `Element \| null` |
| `isActive` · `transitioning` | `boolean` |
| `options` | the running tour's resolved options |

## Events

`events$` is an `Observable<TourEvent>`. See [Events and signals](/guide/events).
