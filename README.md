# PlushCafe website

One page that lets a visitor play with the game before it is out. Plain HTML, CSS and one script: no packages, no build, no cookies, nothing collected. The game is in `../PlushCafe`.

Look at it on this Mac:
```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

## What a visitor can do
| Part | What happens |
|---|---|
| The café (top) | Wake five toys. Each one puts part of the room right, as the story does |
| Your toy | Take Shelly's picture: photographed, cut out, awake. Then try hats on |
| The tray | A small piece of Top Heavy, the café’s game. Tap a lane and Shelly catches its bottom treat; two alike squash, guests take what they asked for, too tall a tower topples and nothing is lost. As in the game, a treat can be set aside on the plate, and a full bar lets the visitor start a short party where all of a kind come at once |
| Postcards | Turn four over |
| The lane | The game's ten works in its own order, then a party |

Every interaction works by tap, by mouse and by keyboard, and holds still when the visitor asks for less motion. Sound is off until the visitor turns it on in the bar.

## Rules
- `art/` and `sfx/` hold small copies of the game's own pictures and sounds. The turtle and rhino are the owner's toys. Fonts are Fraunces and Nunito (licences beside them).
- Colours and type are the game's (`app/src/ui/theme.ts`). No white words on navy, no dark words on yellow. Few words.
- Words are the game's wherever it has them: menu names from `cafe.ts`, postcard notes and stamps from `trips.ts`, the lane's works from `lane.ts`, hat names from `models.ts`, the rest from `STORE.md`. If the game changes one, change it here.
- The page never asks for anything and keeps nothing, not even the sound choice.

## Being found
The page lives at https://plushcafe.app. `index.html` carries that address in the canonical link, the share tags and the structured data; `robots.txt` and `sitemap.xml` carry it too, and `vercel.json` sends the old `plushcafe.vercel.app` address there. Change all of them together if it moves, and the sitemap's date when the page's words change.

## Before it goes online
Links to the privacy and support pages, and the two store links in place of "Soon on" when they exist.
