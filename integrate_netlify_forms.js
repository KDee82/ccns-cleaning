#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = "/Users/libanhassan/Desktop/static-html 3";
const bookingPath = path.join(root, 'booking.html');
const indexPath = path.join(root, 'index.html');
const chunks = [
  path.join(root, '_next/static/chunks/app/page-b7f70c74b48b01ea.js'),
  path.join(root, '_next/static/chunks/958-03e7895650457190.js'),
];

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, 'bundle_backups', stamp);
fs.mkdirSync(backupDir, { recursive: true });

// 1) Ensure thank-you.html exists
const thankYouPath = path.join(root, 'thank-you.html');
if (!fs.existsSync(thankYouPath)) {
  const thankYouHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>Thank You</title><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0b0b0e;color:#fff} .card{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);padding:24px 28px;border-radius:16px;max-width:560px;text-align:center} .card h1{margin:0 0 8px;font-size:26px} .card p{margin:0;color:#d6d6db}</style></head><body><div class="card"><h1>Thanks! We received your request.</h1><p>We'll get back to you at ccnscleaning@gmail.com as soon as possible.</p></div></body></html>`;
  fs.writeFileSync(thankYouPath, thankYouHtml, 'utf8');
  console.log('[ok] created thank-you.html');
} else {
  console.log('[noop] thank-you.html already exists');
}

function backupWrite(p, content) {
  const rel = path.relative(root, p);
  const backupPath = path.join(backupDir, rel.replace(/[\\\/]/g, '__')) + '.bak';
  fs.writeFileSync(backupPath, fs.readFileSync(p, 'utf8'), 'utf8');
  fs.writeFileSync(p, content, 'utf8');
  console.log('[ok] updated', rel, 'backup:', backupPath);
}

// 2) Inject Netlify form into booking.html before </body>
if (fs.existsSync(bookingPath)) {
  let booking = fs.readFileSync(bookingPath, 'utf8');
  if (!booking.includes('name="form-name" value="booking"') && booking.includes('</body>')) {
    const form = `\n<section id="booking-form" style="max-width:960px;margin:40px auto;padding:24px;border-radius:16px;border:1px solid #e5e7eb;background:#fff;color:#111;">\n  <h2 style="margin:0 0 16px;font-size:24px;">Request a Quote</h2>\n  <form name="booking" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/thank-you.html" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">\n    <input type="hidden" name="form-name" value="booking"/>\n    <p style="display:none"><label>Don’t fill this out if you're human: <input name="bot-field"/></label></p>\n    <label style="display:flex;flex-direction:column;gap:6px;grid-column:1/3;">Full Name<input type="text" name="name" required style="padding:10px;border:1px solid #e5e7eb;border-radius:8px;"/></label>\n    <label style="display:flex;flex-direction:column;gap:6px;">Email<input type="email" name="email" required style="padding:10px;border:1px solid #e5e7eb;border-radius:8px;"/></label>\n    <label style="display:flex;flex-direction:column;gap:6px;">Phone<input type="tel" name="phone" style="padding:10px;border:1px solid #e5e7eb;border-radius:8px;"/></label>\n    <label style="display:flex;flex-direction:column;gap:6px;grid-column:1/3;">Service\n      <select name="service" style="padding:10px;border:1px solid #e5e7eb;border-radius:8px;">\n        <option value="Residential Cleaning">Residential Cleaning</option>\n        <option value="Commercial Cleaning">Commercial Cleaning</option>\n        <option value="Deep Cleaning">Deep Cleaning</option>\n        <option value="Move In/Out">Move In/Out</option>\n        <option value="Other">Other</option>\n      </select>\n    </label>\n    <label style="display:flex;flex-direction:column;gap:6px;grid-column:1/3;">Message<textarea name="message" rows="5" required style="padding:10px;border:1px solid #e5e7eb;border-radius:8px;"></textarea></label>\n    <div style="grid-column:1/3;display:flex;gap:10px;justify-content:flex-start;">\n      <button type="submit" style="background:#111827;color:white;padding:10px 16px;border-radius:9999px;border:none;cursor:pointer;">Send</button>\n      <a href="tel:(813)219-1920" style="background:#f3f4f6;color:#111827;padding:10px 16px;border-radius:9999px;text-decoration:none;">Call (813) 219-1920</a>\n    </div>\n  </form>\n</section>\n`;
    booking = booking.replace('</body>', form + '</body>');
    backupWrite(bookingPath, booking);
  } else {
    console.log('[noop] booking.html already contains booking form or missing </body>');
  }
} else {
  console.warn('[skip] booking.html not found');
}

// 3) Update links to point to the form anchor
const updateHref = (s) => s
  .replace(/href:\"\/booking\.html\"/g, 'href:"/booking.html#booking-form"')
  .replace(/href=\"\/booking\.html\"/g, 'href="/booking.html#booking-form"');

for (const p of chunks) {
  if (fs.existsSync(p)) {
    const original = fs.readFileSync(p, 'utf8');
    const updated = updateHref(original);
    if (updated !== original) {
      backupWrite(p, updated);
    } else {
      console.log('[noop]', path.relative(root, p));
    }
  }
}

if (fs.existsSync(indexPath)) {
  const original = fs.readFileSync(indexPath, 'utf8');
  const updated = original.replace(/href=\"\/booking\.html\"/g, 'href="/booking.html#booking-form"');
  if (updated !== original) backupWrite(indexPath, updated); else console.log('[noop] index.html');
}
