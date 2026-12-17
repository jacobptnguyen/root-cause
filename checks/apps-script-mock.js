import fs from 'node:fs';
import vm from 'node:vm';

const CODE = new URL('../apps_script/Code.gs', import.meta.url);
const TRIGGER = 'scheduled';

const sheet = rows => ({
  getDataRange: () => ({ getValues: () => rows }),
  appendRow: row => rows.push(row)
});

export function cooperativeModel(prompt) {
  if (prompt.startsWith('You write the daily report')) return 'Report summary.';
  if (prompt.includes('agree|object')) return { vote: 'agree', reason: '' };
  const facts = JSON.parse(/Your facts: (.*)/.exec(prompt)[1]);
  if ('soil_pct' in facts) return { verdict: 'act', action: 'Model wording.', cites: { soil_pct: facts.soil_pct } };
  if (facts.temp_c > facts.germination_max) return { verdict: 'act', action: 'Shade the planter.', cites: { temp_c: facts.temp_c } };
  return { verdict: 'fine' };
}

export function appsScript({ start, model = cooperativeModel, agentLog = [], rainMm = 0, properties = {} }) {
  const clock = { now: Date.parse(start) };
  const emails = [];
  const prompts = [];
  const tabs = { Log: [], AgentLog: [...agentLog], Events: [] };

  class ClockDate extends Date {
    constructor(...args) { args.length ? super(...args) : super(clock.now); }
    static now() { return clock.now; }
    static [Symbol.hasInstance](value) { return Object.prototype.toString.call(value) === '[object Date]'; }
  }

  const respond = (url, options) => {
    if (url.includes('/points/')) return { properties: { forecastGridData: 'grid' } };
    if (url === 'grid') {
      const validTime = `${new Date(clock.now).toISOString()}/PT6H`;
      return { properties: { quantitativePrecipitation: { values: [{ validTime, value: rainMm }] }, maxTemperature: { values: [{ validTime, value: 18 }] } } };
    }
    const prompt = JSON.parse(options.payload).messages[0].content;
    prompts.push(prompt);
    const answer = model(prompt);
    if (answer === null) return { error: 'failed' };
    return { content: [{ type: 'text', text: typeof answer === 'string' ? answer : JSON.stringify(answer) }] };
  };

  const context = vm.createContext({
    Date: ClockDate,
    console: { warn() {} },
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => ({ LAT: '0', LON: '0', ...properties })[key] ?? null }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: name => sheet(tabs[name]) }) },
    ScriptApp: { getProjectTriggers: () => [{ getUniqueId: () => TRIGGER }] },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'grower' }), getScriptTimeZone: () => 'UTC' },
    Utilities: { formatDate: date => date.toISOString().slice(0, 10) },
    MailApp: { sendEmail: (to, subject, body) => emails.push({ at: new Date(clock.now).toISOString(), subject, body }) },
    UrlFetchApp: { fetch: (url, options) => { const body = JSON.stringify(respond(url, options)); return { getResponseCode: () => 200, getContentText: () => body }; } }
  });
  vm.runInContext(fs.readFileSync(CODE, 'utf8'), context);

  return {
    emails, prompts, tabs, clock,
    targets: () => JSON.parse(vm.runInContext('JSON.stringify(TARGETS)', context)),
    dashboardData: () => JSON.parse(JSON.stringify(context.getDashboardData())),
    readings: () => JSON.parse(JSON.stringify(context.getReadings())),
    selfTest: () => context.demo(),
    check: () => context.checkAndAdvise({ triggerUid: TRIGGER }),
    report: () => context.sendDailyReport({ triggerUid: TRIGGER })
  };
}

export function replay(app, readings, readingsPerCheck = 24) {
  readings.forEach(([time, soil, lux, temp], i) => {
    app.clock.now = Date.parse(time);
    app.tabs.Log.push([new Date(time), soil, lux, temp]);
    if (i % readingsPerCheck === readingsPerCheck - 1) app.check();
  });
  return app;
}
