# PlushCafe website

One page that lets a visitor wake five toys and put the café right. Plain HTML, CSS and a little script: no packages, no build, no cookies, nothing collected. The game is in `../PlushCafe`.

Look at it on this Mac:
```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

- `art/` holds small copies of the game's own pictures. The turtle and rhino are the owner's toys. Fonts are Fraunces and Nunito (licences beside them).
- Few words. No white words on navy, no dark words on yellow. Postcard notes are quoted from `app/src/game/trips.ts`.
- **Before it goes online:** a web address, a picture and full address for link previews (`og:image`), links to the privacy and support pages, and the two store links when they exist.
