#!/usr/bin/env node
// Asks for a site's private settings and saves them on this server only.
//   bas-settings website      bas-settings studio
// Secret answers aren't shown while you type or paste them.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { execFileSync } = require('node:child_process');

const SITES = {
  website: [
    { key: 'ADMIN_EMAILS', ask: 'Emails of the dashboard owners, separated by commas', required: true,
      check: (v) => v.split(',').every((e) => /^\S+@\S+\.\S+$/.test(e.trim())) || 'That doesn’t look like an email address.' },
    { key: 'ANTHROPIC_API_KEY', ask: 'Claude API key', secret: true,
      check: (v) => v.startsWith('sk-ant-') || 'A Claude key starts with sk-ant-' },
    { key: 'INDEXNOW_KEY', ask: 'IndexNow key (tells Bing about new articles)',
      check: (v) => /^[a-zA-Z0-9-]{8,128}$/.test(v) || 'It should be 8 to 128 letters, digits or dashes.' },
  ],
  studio: [
    { key: 'BAS_STUDIO_PASSCODE', ask: 'Studio passcode (leave empty to use the one saved in Studio’s Settings)', secret: true,
      check: (v) => v.length >= 10 || 'Use at least 10 characters.' },
    { key: 'FIREBASE_SERVICE_ACCOUNT_KEY', ask: 'Firebase service account key: paste it on one line, or type the path of the .json file', secret: true, required: true,
      clean: serviceAccount, check: (v) => { try { const k = JSON.parse(v); return !!(k.project_id && k.client_email && k.private_key) || 'That isn’t a service account key.'; } catch { return 'That isn’t a complete key. Paste all of it, from { to }.'; } } },
    { key: 'FIREBASE_STORAGE_BUCKET', ask: 'Firebase storage bucket', preset: 'bas-website-75a3f.firebasestorage.app' },
    { key: 'ANTHROPIC_API_KEY', ask: 'Claude API key (leave empty if it’s saved in Studio’s Settings)', secret: true,
      check: (v) => v.startsWith('sk-ant-') || 'A Claude key starts with sk-ant-' },
    { key: 'XAI_API_KEY', ask: 'xAI (Grok) key, optional', secret: true },
  ],
};

function serviceAccount(v) {
  if (!v.startsWith('{') && v.endsWith('.json') && fs.existsSync(v)) return JSON.stringify(JSON.parse(fs.readFileSync(v, 'utf8')));
  return v;
}

async function main() {
  const site = process.argv[2];
  if (!SITES[site]) {
    console.error(`Use: bas-settings ${Object.keys(SITES).join(' | ')}`);
    process.exit(1);
  }
  const dir = process.env.BAS_SETTINGS_DIR || '/etc/bas';
  const file = path.join(dir, `${site}.json`);
  const saved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};

  let hidden = false;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
  const write = rl._writeToOutput?.bind(rl);
  if (write) rl._writeToOutput = (s) => { if (!hidden) write(s); };
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (text, secret) => {
    process.stdout.write(text);
    hidden = secret && process.stdin.isTTY;
    const { value, done } = await lines.next();
    if (hidden) process.stdout.write('\n');
    hidden = false;
    if (done) throw new Error('Stopped before the end. Nothing was saved.');
    return value.trim();
  };

  console.log(`\nSettings for the ${site}. Press Enter to keep what’s already saved, or type - to clear it.\n`);
  for (const s of SITES[site]) {
    for (;;) {
      const now = saved[s.key] ? (s.secret ? ' [saved]' : ` [${saved[s.key]}]`) : s.preset ? ` [${s.preset}]` : '';
      let value = await ask(`${s.ask}${now}: `, s.secret);
      if (value === '-' && !s.required) { delete saved[s.key]; break; }
      if (!value) {
        if (!saved[s.key] && s.preset) saved[s.key] = s.preset;
        if (saved[s.key] || !s.required) break;
        console.log('  This one is needed.');
        continue;
      }
      try { if (s.clean) value = s.clean(value); } catch { /* the check below explains */ }
      const ok = s.check ? s.check(value) : true;
      if (ok !== true) { console.log(`  ${ok || 'That doesn’t look right.'}`); continue; }
      saved[s.key] = value;
      break;
    }
  }
  rl.close();

  const tmp = `${file}.new`;
  fs.writeFileSync(tmp, JSON.stringify(saved, null, 2), { mode: 0o600 });
  if (process.getuid?.() === 0 && !process.env.BAS_SETTINGS_DIR) {
    execFileSync('chown', [`root:bas-${site}`, tmp]);
    fs.chmodSync(tmp, 0o640);
  }
  fs.renameSync(tmp, file);
  console.log('\nSaved.');
  if (!process.env.BAS_SETTINGS_DIR) {
    try {
      if (fs.existsSync(`/opt/bas/${site}/current`)) {
        execFileSync('systemctl', ['restart', `bas-${site}`]);
        console.log(`The ${site} restarted with the new settings.`);
      }
    } catch { console.log(`Couldn’t restart it. Run: systemctl restart bas-${site}`); }
  }
}
main().catch((err) => { console.error(err.message); process.exit(1); });
