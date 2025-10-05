#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const filePath = path.join(root, '_next/static/chunks/app/page-b7f70c74b48b01ea.js');

if (!fs.existsSync(filePath)) {
  console.error('Floating nav bundle not found:', filePath);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', stamp);
fs.mkdirSync(backupDir, { recursive: true });

const original = fs.readFileSync(filePath, 'utf8');
let content = original;

// 1) Reduce horizontal spacing next to the logo
content = content.replace(
  /className:\"hidden sm:flex items-center space-x-2\"/g,
  'className:"hidden sm:flex items-center space-x-0"'
);

// 2) Increase only the logo size (no nav bar change): w-6 h-6 -> w-9 h-9 and remove rounded/overflow
content = content.replace(
  /className:\"w-6 h-6 rounded-lg overflow-hidden flex items-center justify-center\"/g,
  'className:"w-9 h-9 flex items-center justify-center"'
);

// 3) Make the logo fully fill its wrapper (remove internal buffers)
content = content.replace(
  /className:\"w-full h-full object-contain\"/g,
  'className:"w-full h-full object-cover"'
);

if (content === original) {
  console.log('No changes applied (patterns not found or already updated).');
  process.exit(0);
}

const backupPath = path.join(backupDir, '_next__static__chunks__app__page-b7f70c74b48b01ea.js.bak');
fs.writeFileSync(backupPath, original, 'utf8');
fs.writeFileSync(filePath, content, 'utf8');
console.log('Floating nav logo fit updated. Backup at:', backupPath);
