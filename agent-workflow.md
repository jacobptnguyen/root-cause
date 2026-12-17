# Agent workflow

Three agents each judge one data source. An email goes out only when one calls for action and
nobody blocks it. Code: `checkAndAdvise()` in `apps_script/Code.gs`, every 6 hours.

| Agent | Sees | Can say |
|---|---|---|
| **soil** | soil %, 24h change, target band, hours since last watering | water now / let it dry / hold / fine |
| **temp** | soil temperature, 24h max, germination max (sprouting stage only) | shade / hold / fine |
| **forecast** | today's rain | rain coming, hold off / fine |

## Each run

**Gate, no Claude calls.** The first match ends the run:

1. Latest reading is over 90 min old: email "no sensor reading".
2. A reading can't be real (e.g. -127°C): email "a sensor reading looks wrong".
3. Soil is in band and, while seeds sprout, soil temperature is at or under the germination max: log "OK".
4. Soil is too wet, a "too wet" email already went out, and the soil hasn't dried to the middle of its
   band since: log it and stop. So each soaking sends one email, not one every 6 hours. If the soil is
   also too hot, the run continues without the soil agent.
5. An email went out in the last 5 hours: stop.
6. `AI_PAUSED` is `true`: stop.

The two failure emails are also skipped during the 5-hour cooldown.

**Who runs.** The forecast agent joins only when the soil is too dry, because rain only matters when the
question is whether to water.

**Round 1.** Each agent gets only its own facts and returns `{verdict: act|hold|fine, action, cites}`.
The code compares the soil reading with the target band and tells the soil agent whether the soil is
too dry or too wet. The soil agent decides whether to act. If it says `act`, the code writes the
sentence from the reading, so the email can't say "water now" when the soil is too wet.

**Checks in code.** Any of these logs the reason and stops:

- Nobody said `act`.
- Anyone said `hold` (e.g. soil is dry but rain is forecast).
- An `act` or `hold` agent cited nothing, cited an unknown fact, or cited a number more than 0.5 off
  the real value.

**Round 2.** The forecast agent reviews the other agents' `act` recommendations. It may object only
when one of its own facts directly contradicts them. Soil and temp don't vote.

**Email.** The first `act` sentence (soil, then temp, then forecast) goes out with the current
readings. If the forecast agent objected, the email says "No action needed right now" and gives its
reason instead. Any email starts the cooldown.

## Daily report

`sendDailyReport()` emails around 8am whether or not anything is wrong. Sonnet writes a short
plain-English summary, with the raw numbers below it so you can cross-check by hand. If the Claude
call fails, the numbers go out alone.

## Pausing

With `AI_PAUSED` set to `true`, no Claude calls are made and no daily report is sent. Sensor logging
and the two failure emails keep running.

## Edge cases

- A failed call or bad JSON counts as "no answer", so it can neither trigger nor veto an email.
- With no forecast or no temp reading, that agent sits out the run.
- Runs that stop at the checks don't start the cooldown, so a lasting problem re-runs the Haiku agents
  every 6 hours (a few calls per run).
- An unlogged watering looks like a sudden soil jump. `Events` dates have no time of day, so "hours
  since watering" is coarse.
- All three agents are the same model and lean toward agreeing. The number check in code is what
  makes agreement mean something.

Run `npm run check` to replay real readings through the agents and drive the dashboard in a browser.
Run `demo()` in the Apps Script editor to test the parsing and citation logic without API calls.
