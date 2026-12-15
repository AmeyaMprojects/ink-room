# Ink Room

A hand-drawn 3D bedroom that holds my creative work. Each generative project is a cartridge on a shelf: click one and it plays on the CRT. Templates sit on the lower shelf as zines. The room is built with Three.js, toon shading and ink outlines.

**Live:** https://ameyamprojects.github.io/ink-room/

## What is in the room

- **Work:** the cartridges and zines. `work.html` is the plain index of everything.
- **Time of day:** the sky, light, lamp and CRT glow follow the visitor's local clock.
- **Things to poke:** a basketball, a lamp, headphones and a window that skips an hour.

## Adding a project

Every project lives in one list, `js/projects.js`. Add an entry (title, kind, colour, URL, blurb, poster image) and it shows up as a cartridge or zine in the room and as a card in the index.

## Running locally

No build step. Serve the folder with any static server:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Tests

```bash
npm test
```

The tests check project data, the time-of-day logic, photo alt text and that the pages point at the current asset version.

After changing any file in `js/`, `css/` or `lib/`, run `npm run stamp`. GitHub Pages lets browsers cache files for a few minutes, so every script and style URL carries a version hash; the version test fails until the hashes are refreshed.

## Files

- `index.html`, `work.html`: the room and the full work index
- `js/`: the room scene, cursor, cards, time-of-day and the project list
- `css/`: styles for the room, cards and base layout
- `lib/`: vendored Three.js
- `img/`: favicon, share image, project posters and photos
- `tools/stamp.mjs`: cache-busting version stamp
- `docs/`: design notes
