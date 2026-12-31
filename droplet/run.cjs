// Starts one site on the droplet: `node run.cjs website`.
// Private settings live in /etc/bas/<site>.json (written by `bas-settings`),
// readable only by root and that site's own user.
const fs = require('node:fs');
const path = require('node:path');

const site = process.argv[2];
if (!/^[a-z]+$/.test(site || '')) throw new Error('Say which site to run.');
const settingsDir = process.env.BAS_SETTINGS_DIR || '/etc/bas';
const appsDir = process.env.BAS_APPS_DIR || '/opt/bas';

const file = path.join(settingsDir, `${site}.json`);
if (fs.existsSync(file)) {
  for (const [key, value] of Object.entries(JSON.parse(fs.readFileSync(file, 'utf8')))) {
    if (typeof value === 'string' && value) process.env[key] = value;
  }
}
require(path.join(appsDir, site, 'current', 'server.js'));
