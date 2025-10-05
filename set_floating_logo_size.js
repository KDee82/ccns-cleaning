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

const src = fs.readFileSync(bundle, 'utf8');
let out = src;

// Normalize the floating logo container to w-6 h-6 regardless of current value
const targets = [
  /className:\"w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center\"/g,
  /className:\"w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center\"/g,
  /className:\"w-4 h-4 rounded-lg overflow-hidden flex items-center justify-center\"/g,
];
for (const re of targets) {
  out = out.replace(re, 'className:"w-6 h-6 rounded-lg overflow-hidden flex items-center justify-center"');
}

if (out === src) {
  console.log('No changes applied; expected pattern not found.');
  process.exit(0);
}

const backupPath = path.join(backupDir, '_next__static__chunks__app__page-b7f70c74b48b01ea.js.bak');
fs.writeFileSync(backupPath, src, 'utf8');
fs.writeFileSync(bundle, out, 'utf8');
console.log('Floating logo set to w-6 h-6. Backup at:', backupPath);
