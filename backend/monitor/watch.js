// Opt-in, foreground watcher. Only newly added files directly in the chosen folder.
const fs = require('node:fs/promises');
const path = require('node:path');
const readline = require('node:readline');
const { parseFile } = require('../services/parserService');
const { scanDataset } = require('../services/detectionService');
const MAX_SIZE = 10 * 1024 * 1024;
const supported = new Set(['.csv', '.xlsx', '.json', '.txt', '.pdf', '.docx']);

async function ask(question, secret = false) {
  if (!secret) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise(resolve => rl.question(question, answer => { rl.close(); resolve(answer); }));
  }
  if (!process.stdin.isTTY) throw new Error('A terminal is required to enter a password privately.');
  process.stdout.write(question);
  return new Promise((resolve, reject) => {
    let value = '';
    const input = process.stdin;
    input.setRawMode(true); input.resume(); input.setEncoding('utf8');
    function cleanup() { input.off('data', onData); input.setRawMode(false); input.pause(); process.stdout.write('\n'); }
    function onData(chunk) {
      for (const c of chunk) {
        if (c === '\u0003') { cleanup(); reject(new Error('Cancelled')); return; }
        if (c === '\r' || c === '\n') { cleanup(); resolve(value); return; }
        if (c === '\u007f' || c === '\b') value = value.slice(0, -1);
        else if (c >= ' ') value += c;
      }
    }
    input.on('data', onData);
  });
}

async function start() {
  const folder = process.argv[2];
  if (!folder) throw new Error('Usage: node monitor/watch.js /path/to/folder');
  const root = await fs.realpath(folder);
  if (!(await fs.stat(root)).isDirectory()) throw new Error('Choose a directory.');
  const base = process.env.DCP_API_URL || 'http://localhost:5000';
  const url = new URL(base);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))) throw new Error('Use HTTPS for non-local servers.');
  console.log(`Watching only new CSV, XLSX, JSON, TXT, PDF, DOCX files directly in: ${root}`);
  console.log('Existing files are ignored. Contents are scanned locally; only filenames, counts and event times are sent. Press Ctrl+C to stop.');
  const email = await ask('Account email: ');
  const password = await ask('Password: ', true);
  const login = await fetch(new URL('/api/auth/login', url), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (!login.ok) throw new Error('Sign-in failed. Check your credentials and server.');
  const { token } = await login.json();
  const known = new Set(await fs.readdir(root));
  const pending = new Map();
  console.log('Monitoring started.');
  async function poll() {
    const names = await fs.readdir(root);
    const current = new Set(names);
    for (const name of known) if (!current.has(name)) { known.delete(name); pending.delete(name); }
    for (const name of names) {
      if (known.has(name)) continue;
      const full = path.join(root, name);
      if (!supported.has(path.extname(name).toLowerCase())) { known.add(name); continue; }
      try {
        const stat = await fs.lstat(full);
        if (!stat.isFile() || stat.isSymbolicLink() || stat.size > MAX_SIZE) { known.add(name); console.log(`Skipped unsupported entry: ${name}`); continue; }
        const previous = pending.get(name);
        const fingerprint = `${stat.size}:${stat.mtimeMs}`;
        if (!previous || previous !== fingerprint) { pending.set(name, fingerprint); continue; }
        const data = await parseFile(full, name);
        if (!data.length || !data.every(row => row && typeof row === 'object' && !Array.isArray(row))) throw new Error('Unsupported dataset shape');
        const result = scanDataset(data);
        if (result.findings.length) {
          const response = await fetch(new URL('/api/monitor/events', url), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ filename: name, observedAt: new Date().toISOString(), findings: result.findings.map(({ type, count }) => ({ type, count })) }) });
          if (!response.ok) throw new Error(`Event submission failed (${response.status}); will retry`);
          console.log(`Review event recorded: ${name}`);
        } else console.log(`No configured patterns matched: ${name}`);
        known.add(name); pending.delete(name);
      } catch (error) { console.error(`Could not process ${name}: ${error.message}`); }
    }
  }
  while (true) { try { await poll(); } catch (error) { console.error(`Monitoring error: ${error.message}`); } await new Promise(resolve => setTimeout(resolve, 3000)); }
}
start().catch(error => { console.error(error.message); process.exitCode = 1; });
