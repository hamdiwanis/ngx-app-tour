# Keyboard and accessibility

Usable without a mouse, and announced properly.

| Key | Action |
| --- | --- |
| <kbd>→</kbd> | Next (mirrored in RTL) |
| <kbd>←</kbd> | Back |
| <kbd>Esc</kbd> | Close |

Shortcuts are ignored while the user types in a field, and can be turned off with `keyboard: false`.

The popover is a labelled `role="dialog"`. Focus moves into it on every step (or into the target field on interactive steps) and goes back to where it was when the tour ends. Animations are cut down under `prefers-reduced-motion`.
