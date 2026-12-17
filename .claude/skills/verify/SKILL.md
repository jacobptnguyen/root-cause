---
name: verify
description: Verify root-cause, the radish agents in apps_script/Code.gs and the public dashboard. Use after any change to Code.gs, dashboard.html or targets.json, and before publishing.
---

# Verify root-cause

`npm run check` runs the real `Code.gs` and `dashboard.html` against fake Google services. It sends no
email, calls no model and never touches the live Sheet.

## Launch

Once per clone: `npm install && npx playwright install chromium --only-shell`.
There is no server to start or stop.

## Doctor

`node -e "import('playwright').then(p => p.chromium.launch()).then(b => b.close()).then(() => console.log('browser ok'))"`

## Drive

`npm run check`

- `checks/agents.js` replays readings through `checkAndAdvise` and `sendDailyReport`.
- `checks/dashboard.js` opens the dashboard at desktop and phone widths and clicks every log.
- `checks/apps-script-mock.js` is the only place that fakes Google services.

When a prompt changes, also run the new prompt on the model named in `Code.gs`, because the check fakes
the model's answers.

## Evidence

Screenshots land in `checks/output/`: `desktop.png`, `phone.png`, `desktop-soil-log.png`,
`phone-soil-log.png`, `load-error.png`. Look at them. Report the pass and fail counts.

## After publishing

Run `clasp pull` in a scratch folder holding a copy of `.clasp.json` and diff it with `apps_script/`.
Never POST to the webhook: it feeds the live agents and can send email.

## Cleanup

Nothing keeps running. `checks/output/` is git-ignored and is overwritten by the next run.

## Features

See [features/README.md](features/README.md).
