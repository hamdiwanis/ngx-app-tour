# Placement

Pick a side; the popover takes care of staying on screen.

`top`, `bottom`, `left` and `right`, each with `-start` or `-end`, plus `auto` (the default) and `center`. When the chosen side has no room, the popover flips to the opposite side, then shifts along the edge. The arrow keeps pointing at the target.

<LiveExample id="placement" :height="230" />

::: tip Sticky header covering your targets?
Set `scroll-padding-top` on `html`. The tour respects it when it scrolls a target into view.
:::

## Phones

Below `mobileBreakpoint` (600 px by default) the popover becomes a bottom sheet, and targets are scrolled into view above it. Set `mobileBreakpoint: 0` to turn this off.
