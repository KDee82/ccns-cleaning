#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const bundle = path.join(root, '_next/static/chunks/app/page-b7f70c74b48b01ea.js');

if (!fs.existsSync(bundle)) {
  console.error('Bundle not found:', bundle);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', stamp);
fs.mkdirSync(backupDir, { recursive: true });

let src = fs.readFileSync(bundle, 'utf8');
let out = src;

// Reduce only the floating-logo wrapper by ~10%:
// Prefer w-9 h-9 -> w-8 h-8; if not found, also handle w-10->w-9 and w-8->w-7.
const pairs = [
  { from: /className:\"w-9 h-9 flex items-center justify-center\"/g, to: 'className:"w-8 h-8 flex items-center justify-center"' },
  { from: /className:\"w-10 h-10 flex items-center justify-center\"/g, to: 'className:"w-9 h-9 flex items-center justify-center"' },
  { from: /className:\"w-8 h-8 flex items-center justify-center\"/g, to: 'className:"w-7 h-7 flex items-center justify-center"' },
];

let changed = false;
for (const { from, to } of pairs) {
  const before = out;
  out = out.replace(from, to);
  if (out !== before) changed = true;
}

if (!changed) {
  console.log('No changes applied; expected logo wrapper pattern not found.');
  process.exit(0);
}

const backupPath = path.join(backupDir, '_next__static__chunks__app__page-b7f70c74b48b01ea.js.bak');
fs.writeFileSync(backupPath, src, 'utf8');
fs.writeFileSync(bundle, out, 'utf8');
console.log('Floating logo reduced by ~10%. Backup at:', backupPath);
