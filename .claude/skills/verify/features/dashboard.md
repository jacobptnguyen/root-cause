# Dashboard

## Sub-features
Soil, temperature, light and agent cards, a full log for each, an error message when data can't load.

## How to get to it (user POV)
Open the Live Dashboard link in the README. "View more" on a card opens its log.

## Driving it with npm run check
`checks/dashboard.js` uses `#soil-card`, `[data-log="soil|temp|light|agent"]` and the Close button. Proof:
every log opens with rows, nothing scrolls sideways at 390px, and there are no page errors.

## Gotchas
The live page runs inside a Google frame, so frame-only problems appear only on the live link.
