# Ink Room: creative portfolio (design)

## Why
Ameya's personal site for creative work, separate from the CV site. It should feel hand-made and personal
(refs: smritidesign.work, rebecca-yang.com, yashf.in) and be good enough to submit to Awwwards.
It must grow: new projects, and later a whole new kind of work (photography), without a redesign.

## Approved direction (from prototype `proto-room-v2.html`)
A hand-drawn 3D bedroom in Three.js. Toon shading, ink outlines, paper grain, wobbly "boiling" lines.
Objects are flat drawn cut-outs with a thin paper edge (Claude's drawings, no sticker borders).
The prototype is the reference; the build keeps it as-is plus the tweaks below.

- **Work = cartridges on a shelf.** Click one and it flies into the CRT, the camera dollies in, and the piece runs live.
  Side panel: title, kind, blurb, "Open full ↗", "← Room". Templates are zines on the lower shelf.
- **Things to poke:** basketball bounces, F1 car drives, sneakers kick, lamp toggles, headphones toggle sound,
  window skips an hour, the jersey (tank top, hand-lettered WARRIORS 30) sways.
- **Notice board = About.** The camera pans to the board (board left, panel right). Links: CV site, say hi.
- **Door = "view all"** card index. Polaroid wall = "photos soon". The "next →?" tag on the shelf shows room to grow.
- **Time of day.** Sky, light, lamp and CRT glow follow the visitor's local time. A ☀︎/☾ slider in the nav previews other times.
- **Basketball cursor** with spin and squash. Hidden on touch devices.

## Growth
- One file, `projects.js`, lists every project: title, kind, colour, URL, blurb, poster image.
  Adding a project = one entry. It appears as a cartridge (generative), a zine (template) and a card in the index.
- New kind of work = new `kind` plus its own room spot (photography → the polaroid wall, which becomes clickable).

## Performance (must not hang a MacBook Neo)
- **No full-screen SVG filter.** Boil done cheaply: the scene renders "on twos" (12 fps) when the camera is still,
  with tiny per-frame jitter on outlines and cut-outs. Full frame rate only while the camera moves.
- **Render on demand:** stop rendering when nothing changes. Pause when the tab is hidden.
- **No iframe until asked.** The CRT shows a still poster image of each piece. The live piece loads only after a cartridge is picked,
  and unloads on "← Room". Never more than one running.
- **Shadows:** 1024 map, recomputed only when something moves or the time changes.
- **Pixel ratio:** 1.5 max, dropping automatically if frames run slow.
- **Small and local:** Three.js vendored in `lib/`, only the modules used. Cut-out textures built once.
  A short loader with real progress. Target: interactive in under 2 s on a fast connection.
- `prefers-reduced-motion`: no boil, instant camera moves, no pop-in.

## Phone and fallback
- Under 768 px wide, or without WebGL: the home page is the card index (paper style, cards with posters, tap to play full-screen).
  It must work at 320 px. The room stays a desktop/tablet experience.
- A plain HTML list of all projects with links is always in the page for keyboard and screen-reader users.

## Content
| Project | Kind | URL |
|---|---|---|
| Fathom | generative | ameyamprojects.github.io/fathom-aquarium-claude |
| Bloom Field | generative | ameyamprojects.github.io/bloom-field-site-claude |
| Orrery | generative | ameyamprojects.github.io/space-aquarium-site-claude |
| Night Cities | generative | ameyamprojects.github.io/night-cities-site-claude |
| Prom? / Recipe Binder / Diary | template | not hosted yet: zines say "soon" |

## Tech
Static site, no build step. `index.html` (room), `work.html` (card index), ES modules, Three.js r170 vendored.
Fonts: Caveat, Instrument Serif, JetBrains Mono. Git repo in `/Users/meya/Desktop/projects/portfolio`.

## Not in this build
Photography section, Ameya's own scans, real sound design (the placeholder room hum stays), templates being hosted.

## Approaches considered
Pop-up book (2.5D paper) and card binder (holo trading cards). The room was picked as most memorable and most "you".
The binder lives on as the "view all" index and the phone layout.

## Done means
Desktop and 320 px verified in a browser. No console errors. Smooth on a low-power Mac. Nothing published without asking.
Publishing would be a new GitHub Pages repo, named per the `-claude` rule (proposed: `ink-room-site-claude`).
