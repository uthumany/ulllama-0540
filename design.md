# UthLmaan OS — Design System

A web-native operating system. Flat, calm, high-performance. Ubuntu dock + macOS menubar hybrid.

## Brand
- **Name:** UthLmaan OS
- **Logo:** minimalist flat mango with a bite on the side. Single solid color, clean silhouette. NO gradients, NO glow, NO drop shadows on the logo mark.
- **Personality:** modern, flat, confident, quiet. Linux-meets-Mac.

## Core rules (non-negotiable)
- **Flat only.** No gradient frames around icons. No glow. No neumorphism. No skeuomorphic textures.
- Icons are flat SVGs with a single fill + optional one accent.
- Subtle depth allowed ONLY on floating windows (1px border + soft shadow) to establish z-order. Nothing else floats with shadow.

## Color (dark-first)
Surface tokens (OS chrome is always dark; app content can be light/dark per app theme).

```
--os-bg:        #0B0D10   /* desktop base */
--os-bg-2:      #111418   /* panels, dock, bar */
--os-surface:   #161A1F   /* window body */
--os-surface-2: #1C2127   /* inputs, raised */
--os-border:    #262C34   /* hairlines */
--os-text:      #E6E9ED   /* primary text */
--os-text-dim:  #9AA4AF   /* secondary text */
--os-text-mute: #5C6670   /* tertiary */
--os-accent:    #F5A524   /* mango/amber — system accent (configurable) */
--os-accent-2:  #E8590C   /* mango deep — pressed/active */
--os-green:     #3FB950   /* success / online */
--os-red:       #F85149   /* destructive / close */
--os-yellow:    #D29922   /* warn / minimize */
```

Accent is user-configurable in Settings (amber default). Wallpaper is a flat solid or subtle 2-tone, never a busy photo by default.

## Typography
- **UI:** Inter (fallback: system-ui). Sizes: 12 (meta), 13 (body), 14 (default), 15 (titles), 20+ (headings).
- **Mono:** JetBrains Mono — terminal, code editor, file paths. 13px / 1.5 line-height.
- Tight letter-spacing on headings (-0.01em). Generous line-height in body (1.5).

## Layout
- **Top bar:** 28px tall, `--os-bg-2`, hairline bottom border. Left = OS menu (mango) + active app name. Right = indicators (net, sound, battery — mocked), clock, user avatar.
- **Left dock:** 56px wide vertical, `--os-bg-2`, hairline right border. Flat app icons 36px, 8px gap. Active app = 3px accent dot on the left edge. Hover = `--os-surface-2` rounded 10px tile.
- **Desktop:** fills remaining space. Solid `--os-bg` or 2-tone radial-free flat wallpaper.

## Windows
- Body `--os-surface`, 1px `--os-border`, radius 10px, soft shadow `0 12px 40px rgba(0,0,0,.45)`.
- **Title bar:** 36px, `--os-bg-2`, draggable. Left = 3 traffic-light dots (red close / yellow min / green max), 12px each. Center = app title (13px dim). 
- Resizable from edges + corners (8px hit area). Min 320x240.
- Focused window: full opacity + accent hairline top. Unfocused: title text dims.
- Snap: drag to top = maximize, left/right half-tile.

## App launcher (palette)
- Cmd/Ctrl+Space or dock grid icon. Centered modal, `--os-surface`, blurred backdrop.
- Search input on top, fuzzy filter, grid of flat app icons + labels below. Enter launches first match.

## Context menu (right-click)
- `--os-surface-2`, 1px border, radius 8px, 13px items, 28px row height, hover `--os-accent`/10% bg.

## Components
- **Buttons:** flat. Primary = accent bg, dark text. Secondary = `--os-surface-2` + border. Ghost = transparent + hover bg. Radius 8px, 32px height.
- **Inputs:** `--os-surface-2`, 1px border, radius 8px, focus = accent border.
- **Tabs:** underline-style, accent indicator.
- **Scrollbars:** thin (8px), `--os-border` thumb, transparent track.

## Motion
- Boot: logo fade-in + progress sweep, ~1.6s, then desktop reveal.
- Window open: scale 0.96→1 + fade, 180ms ease-out. Close: reverse 140ms.
- Dock hover: tile fade 120ms. No bouncing, no parallax. Calm.

## Icon set
Use `lucide-react` for in-app/system glyphs (flat, consistent stroke). App tile icons = simple flat lucide glyph on a solid `--os-surface-2` rounded-12 tile (NOT a gradient frame). The mango logo is custom SVG.

## Anti-patterns (forbidden)
- Gradient icon frames, glassmorphism overload, glow/neon, purple-on-white, busy photo wallpapers by default, drop shadows on flat icons, rounded-card grids that look like a generic dashboard.
