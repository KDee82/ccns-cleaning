#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const filePath = path.join(root, '_next/static/chunks/app/page-b7f70c74b48b01ea.js');

if (!fs.existsSync(filePath)) {
  console.error('Floating nav bundle not found:', filePath);
  process.exit(1);
}

const now = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', now);
fs.mkdirSync(backupDir, { recursive: true });

const original = fs.readFileSync(filePath, 'utf8');
let content = original;

// 1) Make the floating bar black
content = content.replace(
  /className:\"bg-white\/90 backdrop-blur-2xl shadow-2xl border border-gray-200 rounded-2xl px-4 py-3 flex items-center justify-between\"/g,
  'className:"bg-black/90 backdrop-blur-2xl shadow-2xl border border-black rounded-2xl px-4 py-3 flex items-center justify-between"'
);

// 2) Reduce the floating nav logo size by 50% (w-9 h-9 -> w-4 h-4)
content = content.replace(
  /className:\"w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center\"/g,
  'className:"w-4 h-4 rounded-lg overflow-hidden flex items-center justify-center"'
);

// 3) Unify all floating nav buttons to hero gradient and identical sizes
// Replace the dark buttons
content = content.replace(
  /className:\"flex items-center gap-2 bg-gray-900\/80 text-white rounded-full px-4 py-2 text-sm font-medium\"/g,
  'className:"flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#ff80b5] via-[#ff8a5c] to-[#ffc15e]"'
);

// Replace the existing gradient button to match hero gradient
content = content.replace(
  /className:\"bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 text-white rounded-full px-4 py-2 text-sm font-semibold\"/g,
  'className:"bg-gradient-to-r from-[#ff80b5] via-[#ff8a5c] to-[#ffc15e] text-white rounded-full px-4 py-2 text-sm font-semibold"'
);

if (content === original) {
  console.log('No changes applied (patterns not found).');
  process.exit(0);
}

const backupPath = path.join(backupDir, '_next__static__chunks__app__page-b7f70c74b48b01ea.js.bak');
fs.writeFileSync(backupPath, original, 'utf8');
fs.writeFileSync(filePath, content, 'utf8');
console.log('Updated floating nav bundle. Backup at:', backupPath);
