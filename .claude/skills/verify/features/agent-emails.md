# Agent emails

## Sub-features
Water now, too wet, shade, no sensor reading, sensor reading looks wrong.

## How to get to it (user POV)
An email titled "root-cause: update" arrives after a 6-hour check. Every check adds a row to `AgentLog`.

## Driving it with npm run check
`checks/agents.js` replays soil and temperature timelines and asserts the exact emails. Proof: readings
hovering at the limit send one too-wet email, and waterlogged soil sends exactly one per soaking.

## Gotchas
- A too-wet email is recognized later by its exact sentence in `AgentLog`, so changing the sentence
  allows one extra email.
- The soil sensor's position changes its readings. Readings before and after it was moved don't compare.
