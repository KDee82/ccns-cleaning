# Quick Start Guide - Fetch Shim Implementation

## ✅ What's Done
- Fetch shim created and deployed to all HTML files
- Intercepts Jacky chat and quote API calls  
- Converts to GET requests for Google Apps Script
- All code committed to GitHub and pushed to remote

## 🚀 What You Need to Do (5 Steps)

### Step 1: Create Google Sheet
1. Go to https://sheets.google.com
2. Create new sheet named "CC&N's Cleaning - Quotes"
3. Add headers in row 1:
   - A: Timestamp
   - B: Name
   - C: Email
   - D: Phone
   - E: Service
   - F: Message
   - G: Status

### Step 2: Get Sheet ID
1. Look at the URL: `https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit`
2. Copy the SHEET_ID value

### Step 3: Create Google Apps Script
1. Go to https://script.google.com
2. Create new project
3. Open `GOOGLE_APPS_SCRIPT_EXAMPLE.gs` in this repo
4. Copy all the code and paste into your project
5. Replace `SHEET_ID = '1c4uew2jpGeAQR5UHQtgvjWRPi47fKW3igVE2E3MfUFw'` with your Sheet ID
6. Replace `NOTIFICATION_EMAIL` with your email
7. Click Save

### Step 4: Deploy as Web App
1. Click "Deploy" → "New deployment"
2. Type: "Web app"
3. Execute as: Your email
4. Who has access: "Anyone"
5. Click "Deploy"
6. Copy the deployment URL (it will be shown)

### Step 5: Update Fetch Shim
1. Edit `fetch_shim.js` in the repository
2. Find line with `const GOOGLE_APPS_SCRIPT_URL = '...'`
3. Replace with your deployment URL (keep `/usercripts` at the end)
4. Example: `https://script.google.com/macros/d/YOUR_ID/usercripts`
5. Save, commit, and push to GitHub

## 🧪 Testing

1. Open your website (Hostinger or local)
2. Open browser console: F12 → Console tab
3. Look for: `[Fetch Shim] Initialized - intercepting /api/jacky/* calls`
4. Try chat or quote submission
5. Check Network tab for GET requests to Google Apps Script

## 📋 Checklist

- [ ] Google Sheet created with headers
- [ ] Sheet ID copied
- [ ] Google Apps Script project created
- [ ] Code from GOOGLE_APPS_SCRIPT_EXAMPLE.gs copied
- [ ] Sheet ID updated in Apps Script
- [ ] Email updated in Apps Script
- [ ] Deployed as Web App
- [ ] Web App URL copied
- [ ] fetch_shim.js updated with Web App URL
- [ ] Changes committed and pushed to GitHub
- [ ] Website deployed to Hostinger (or refreshed)
- [ ] Console shows init message
- [ ] Test quote submission works
- [ ] Check Google Sheet for new entry
- [ ] Check email for notification

## 🐛 Troubleshooting

**Console doesn't show init message:**
- Hard refresh: Ctrl+Shift+R (Cmd+Shift+R on Mac)
- Clear cache
- Check Network tab - should see fetch_shim.js loading

**Still getting 404 for /api/jacky/:**
- Your fetch_shim.js might not have the right Web App URL
- Check fetch_shim.js line 2-3 for correct URL
- Verify URL ends with `/usercripts`

**Google Apps Script returns error:**
- Check Apps Script execution logs
- Verify Sheet ID is correct
- Make sure you have "Anyone" access for Web App

## 📞 Support Files

- **IMPLEMENTATION_COMPLETE.md** - Full overview
- **FETCH_SHIM_README.md** - Technical deep dive
- **GOOGLE_APPS_SCRIPT_EXAMPLE.gs** - Complete backend code

## 📱 What Users Will See

When everything works:
1. Click "Chat with Jacky" → chat loads
2. Type message → gets sent to Google Apps Script
3. Response appears in chat
4. Quote form submission → data saved to Google Sheet
5. Confirmation message shown to user
6. Email notification received

---

**Estimated Setup Time**: 15-20 minutes  
**Difficulty Level**: Easy (mostly copying/pasting)  
**Support**: Check documentation files if stuck
