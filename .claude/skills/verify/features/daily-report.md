# Daily report

## Sub-features
Plain-English summary, raw numbers, 3-day forecast, agent emails from the last 24 hours.

## How to get to it (user POV)
An email titled "root-cause daily report" arrives around 8am.

## Driving it with npm run check
`checks/agents.js` sends the report from replayed readings. Proof: the email holds the right low and high,
the forecast heading names today's date, and the prompt holds the watering rule.

## Gotchas
The summary wording comes from the model, so only a run on the real model proves it reads well.
