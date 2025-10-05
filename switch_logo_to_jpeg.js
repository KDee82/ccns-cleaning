#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const now = new Date();
const stamp = now.toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', stamp);

const files = [
  path.join(root, '_next/static/chunks/app/page-b7f70c74b48b01ea.js'),
  path.join(root, '_next/static/chunks/958-03e7895650457190.js'),
  path.join(root, 'index.html'),
  path.join(root, 'booking.html'),
  path.join(root, 'sitemap.html'),
];

// Ensure backup directory exists
fs.mkdirSync(backupDir, { recursive: true });

function patchContent(content) {
  const before = content;

  // Replace both double-quoted and single-quoted occurrences, and optional ?v=...
  const replacements = [
    // JS/HTML double quotes
    {
      re: /\/images\/ccns cleaning logo\.png(?:\?v=\d+)?\"/g,
      rep: '/images/ccns logo final.jpeg?v=3"',
    },
    // JS/HTML single quotes
    {
      re: /\/images\/ccns cleaning logo\.png(?:\?v=\d+)?\'/g,
      rep: "/images/ccns logo final.jpeg?v=3'",
    },
  ];

  for (const { re, rep } of replacements) {
    content = content.replace(re, rep);
  }

  return { changed: content !== before, content };
}

function processFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[skip] Not found: ${filePath}`);
    return { filePath, skipped: true };
  }
  const original = fs.readFileSync(filePath, 'utf8');
  const { content, changed } = patchContent(original);
  if (!changed) {
    console.log(`[noop] No changes needed: ${path.relative(root, filePath)}`);
    return { filePath, changed: false };
  }

  // Backup
  const rel = path.relative(root, filePath);
  const backupPath = path.join(backupDir, rel.replace(/[\\\/]/g, '__')) + '.bak';
  fs.writeFileSync(backupPath, original, 'utf8');

  // Write updated
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`[ok] Updated: ${rel} (backup: ${backupPath})`);
  return { filePath, changed: true, backupPath };
}

let anyChanged = false;
for (const f of files) {
  try {
    const res = processFile(f);
    if (res.changed) anyChanged = true;
  } catch (err) {
    console.error(`[error] Failed to update ${f}:`, err.message);
    process.exitCode = 1;
  }
}

if (!anyChanged) {
  console.log('No matching logo references changed.');
}
