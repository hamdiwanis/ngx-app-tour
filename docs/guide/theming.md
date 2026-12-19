# Theming

CSS custom properties, with light, dark and auto modes.

```css [styles.css]
:root {
  --ngx-tour-accent: #628200;
  --ngx-tour-radius: 16px;
  --ngx-tour-backdrop: rgb(20 30 0 / 0.6);
  --ngx-tour-font: 'Inter', sans-serif;
}
```

<LiveExample id="theme" :height="130" />

## Variables

| Variable | Default |
| --- | --- |
| `--ngx-tour-accent` / `-dark` | `#628200` / `#84bd00` |
| `--ngx-tour-accent-fg` / `-dark` | `#fff` / `#1c2a00` |
| `--ngx-tour-bg` / `-dark` | `#fff` / `#1d2129` |
| `--ngx-tour-fg` / `-dark` | `#1b1f27` / `#eef0f4` |
| `--ngx-tour-muted` / `-dark` | `#5d6675` / `#9aa3b2` |
| `--ngx-tour-backdrop` / `-dark` | the dim layer's colour |
| `--ngx-tour-radius` | `12px` |
| `--ngx-tour-max-width` | `340px` |
| `--ngx-tour-font` | system UI stack |
| `--ngx-tour-shadow` | soft drop shadow |
| `--ngx-tour-z-index` | `10000` |
| `--ngx-tour-pulse-color` | the accent |

## Per step

`backdropColor`, `spotlightPadding`, `spotlightRadius` (px or `'circle'`), `pulse`, `pulseColor` and `popoverClass`.
