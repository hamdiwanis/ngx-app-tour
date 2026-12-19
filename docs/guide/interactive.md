# Interactive steps

Let users do the thing instead of reading about it.

```ts
{ anchorId: 'name', allowInteractions: true, canAdvance: () => this.form.valid() },
{ anchorId: 'plan', nextOn: 'change' },
{ anchorId: 'save', nextOn: ['click', 'keydown'] },
{ anchorId: 'stat', duration: 2000 },   // moves on by itself
```

| Option | What it does |
| --- | --- |
| `allowInteractions` | Clicks and typing reach the highlighted element. Form fields get focus. |
| `nextOn` | Moves on when the event fires on the target. Next and the arrow key are disabled meanwhile. |
| `canAdvance` | Keeps Next disabled until it returns true. Re-checked when the signals it reads change. |
| `duration` | Moves on after this many milliseconds, with a countdown bar. |

<LiveExample id="interactive" :height="200" />
