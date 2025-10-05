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

// Ensure object-contain so the whole logo shows
out = out.replace(/className:\"w-full h-full object-cover\"/g, 'className:"w-full h-full object-contain"');

// Add inline style to enforce exact 34px size to the logo wrapper without changing bar size
const wrappers = [
  'className:"w-8 h-8 flex items-center justify-center",',
  'className:"w-9 h-9 flex items-center justify-center",',
  'className:"w-10 h-10 flex items-center justify-center",',
  'className:"w-7 h-7 flex items-center justify-center",',
  'className:"w-6 h-6 flex items-center justify-center",',
];
for (const w of wrappers) {
  const withStyle = w + 'style:{width:34,height:34},';
  if (out.includes(w)) {
    // Prevent double style injection
    if (!out.includes(withStyle) && !out.includes('style:{width:34,height:34}')) {
      out = out.replace(w, withStyle);
      break; // patch once (floating logo occurs once)
    }
  }
}

if (out === src) {
  console.log('No changes applied (pattern not found or style already set).');
  process.exit(0);
}

const backupPath = path.join(backupDir, '_next__static__chunks__app__page-b7f70c74b48b01ea.js.bak');
fs.writeFileSync(backupPath, src, 'utf8');
fs.writeFileSync(bundle, out, 'utf8');
console.log('Floating logo set to 34px (inline style). Backup at:', backupPath);
