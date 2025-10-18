#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const booking = path.join(root, 'booking.html');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', stamp);
fs.mkdirSync(backupDir, { recursive: true });

if (!fs.existsSync(booking)) {
  console.error('booking.html not found');
  process.exit(1);
}

let html = fs.readFileSync(booking, 'utf8');
const before = html;

// Replace Netlify form action with PHP handler. Keep honeypot attribute in place.
html = html.replace(
  /data-netlify="true"\s+netlify-honeypot="bot-field"\s+action="\/thank-you\.html"/,
  'action="/booking.php"'
);

// If the regex didn’t match (formatting differences), try a more liberal replacement of action only
if (html === before) {
  html = html.replace(
    /action="\/thank-you\.html"/g,
    'action="/booking.php"'
  );
}

if (html !== before) {
  const backupPath = path.join(backupDir, 'booking.html.bak');
  fs.writeFileSync(backupPath, before, 'utf8');
  fs.writeFileSync(booking, html, 'utf8');
  console.log('[ok] booking.html now posts to /booking.php (backup:', backupPath + ')');
} else {
  console.log('[noop] booking.html form action already set or pattern not found');
}
