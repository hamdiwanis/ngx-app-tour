# Step options

Everything a step can say about itself.

| Option | Description |
| --- | --- |
| `id` | For `goTo`, `nextStep`, `prevStep` and `start({ at })`. |
| `anchorId` · `target` | What to highlight. With neither, the step is centered. |
| `title` · `content` · `html` | Text, HTML or templates. |
| `stepTemplate` | Replace the popover's content. |
| `placement` · `offset` · `popoverClass` | Position and look. |
| `route` | A URL or router commands to navigate to first. |
| `nextStep` · `prevStep` | Branch to another step. |
| `beforeShow` · `onShow` · `onHide` | Hooks. `beforeShow` can be async and return `false` to skip the step. |
| `allowInteractions` · `nextOn` · `canAdvance` · `duration` | Interaction and auto-advance. |
| `disableBackdrop` · `backdropColor` | The dim layer. |
| `spotlightPadding` · `spotlightRadius` · `pulse` · `pulseColor` | The spotlight. |
| `preventScrolling` · `targetTimeout` · `missingTarget` | Finding and showing the target. |
| `prevBtnTitle` · `nextBtnTitle` · `endBtnTitle` | Per-step button labels. |
| `data` | Anything, for your own templates. |
