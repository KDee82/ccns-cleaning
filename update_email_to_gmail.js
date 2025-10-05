#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const files = [
  path.join(root, '_next/static/chunks/app/page-b7f70c74b48b01ea.js'),
  path.join(root, '_next/static/chunks/958-03e7895650457190.js'),
  path.join(root, 'index.html'),
  path.join(root, 'booking.html'),
  path.join(root, 'sitemap.html'),
];

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', stamp);
fs.mkdirSync(backupDir, { recursive: true });

function patch(content) {
  let out = content;
  // Replace mailto targets
  out = out.replace(/mailto:info@ccnscleaning\.com/gi, 'mailto:ccnscleaning@gmail.com');
  out = out.replace(/mailto:info@ccncleaning\.com/gi, 'mailto:ccnscleaning@gmail.com');
  // Replace visible text of the email
  out = out.replace(/info@ccnscleaning\.com/gi, 'ccnscleaning@gmail.com');
  out = out.replace(/info@ccncleaning\.com/gi, 'ccnscleaning@gmail.com');
  return out;
}

let changedAny = false;
for (const f of files) {
  if (!fs.existsSync(f)) { console.warn('[skip] not found:', f); continue; }
  const original = fs.readFileSync(f, 'utf8');
  const updated = patch(original);
  if (updated !== original) {
    const backupPath = path.join(backupDir, path.relative(root, f).replace(/[\\\/]/g, '__')) + '.bak';
    fs.writeFileSync(backupPath, original, 'utf8');
    fs.writeFileSync(f, updated, 'utf8');
    console.log('[ok] updated', path.relative(root, f), 'backup:', backupPath);
    changedAny = true;
  } else {
    console.log('[noop]', path.relative(root, f));
  }
}

if (!changedAny) console.log('No changes applied.');
