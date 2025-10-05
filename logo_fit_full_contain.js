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

// Ensure image shows fully (object-contain) within wrapper
content = content.replace(/className:\"w-full h-full object-cover\"/g, 'className:"w-full h-full object-contain"');
content = content.replace(/className:\'w-full h-full object-cover\'/g, "className:'w-full h-full object-contain'");

// Enforce wrapper size to w-8 h-8 without changing bar size
const wrapperTargets = [
  /className:\"w-10 h-10 flex items-center justify-center\"/g,
  /className:\"w-9 h-9 flex items-center justify-center\"/g,
  /className:\"w-7 h-7 flex items-center justify-center\"/g,
  /className:\"w-6 h-6 flex items-center justify-center\"/g,
];
for (const re of wrapperTargets) {
  content = content.replace(re, 'className:"w-8 h-8 flex items-center justify-center"');
}

if (content === original) {
  console.log('No changes applied (pattern not found or already in desired state).');
  process.exit(0);
}

const backupPath = path.join(backupDir, '_next__static__chunks__app__page-b7f70c74b48b01ea.js.bak');
fs.writeFileSync(backupPath, original, 'utf8');
fs.writeFileSync(filePath, content, 'utf8');
console.log('Floating nav logo updated to show fully at current size. Backup at:', backupPath);
