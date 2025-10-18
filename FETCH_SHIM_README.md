# Fetch Shim Implementation

## Overview
This document describes the fetch shim that intercepts API calls to `/api/jacky/chat` and `/api/jacky/submit-quote` and redirects them to a Google Apps Script Web App.

## How It Works

### The Shim (`fetch_shim.js`)
- **Location**: `/fetch_shim.js`
- **Execution**: Runs immediately when the page loads (before other scripts)
- **Purpose**: Intercepts all `fetch()` calls made by the Jacky chat and quote submission components

### Request Flow

1. **Frontend Action**: User clicks "Chat with Jacky" or submits a quote form
2. **API Call**: JavaScript attempts to POST to `/api/jacky/chat` or `/api/jacky/submit-quote`
3. **Shim Intercepts**: The fetch shim detects the URL pattern
4. **Data Extraction**: Extracts JSON body data from the fetch request
5. **URL Building**: Constructs a GET request with the data encoded as a URL parameter:
   ```
   https://script.google.com/macros/d/1LjxpM-F1AhW2-kXhC5Xs5lfqPH0vkbJ-85pXGqVqKkJ0mxVKb9o9VFgNs/usercripts?op=chat&data={"message":"..."}
   ```
6. **CORS Handling**: Uses `Content-Type: text/plain` to avoid CORS preflight requests
7. **Backend Response**: Google Apps Script processes the request and returns JSON response
8. **Frontend**: JavaScript handles the response as if it came from a local API

### Endpoints Intercepted

| Endpoint | Operation | Purpose |
|----------|-----------|---------|
| `/api/jacky/chat` | `chat` | Chat messages |
| `/api/jacky/submit-quote` | `submit-quote` | Quote form submissions |

## Technical Details

### Why GET Instead of POST?

**POST Issues**:
- Can trigger CORS preflight requests (OPTIONS calls)
- May have redirect issues when crossing domains
- More complex CORS handling required

**GET Advantages**:
- No preflight requests
- Direct URL-based request
- Simpler CORS handling
- Data passed in query string (URL-encoded)

### Data Format

Request data is JSON-stringified and URL-encoded:
```javascript
const data = { message: "hello" };
const encodedData = encodeURIComponent(JSON.stringify(data));
// Result: %7B%22message%22%3A%22hello%22%7D
```

### Content-Type Header

- **Set to**: `text/plain`
- **Reason**: Avoids CORS preflight checks (which only apply to certain Content-Types)
- **Safe**: Google Apps Script still parses the request data correctly

## Files Involved

- **`fetch_shim.js`**: The shim implementation (main file)
- **`index.html`**: Homepage with shim injected
- **`services.html`**: Services page with shim injected
- **`booking.html`**: Booking page with shim injected

## Deployment Steps

1. ✅ **Created `fetch_shim.js`** with fetch interception logic
2. ✅ **Injected into all HTML files** before other scripts load
3. ✅ **Committed to git** and pushed to remote
4. ✅ **Ready for Hostinger deployment** via auto-deploy webhook

## Google Apps Script Configuration

### Required

Your Google Apps Script Web App should:

1. **Accept GET requests** with `op` and `data` parameters
2. **Parse URL query parameters**:
   ```javascript
   function doGet(e) {
     const op = e.parameter.op; // "chat" or "submit-quote"
     const dataStr = e.parameter.data; // JSON string
     const data = JSON.parse(decodeURIComponent(dataStr));
     
     if (op === 'chat') {
       // Handle chat request
     } else if (op === 'submit-quote') {
       // Handle quote submission
     }
   }
   ```

3. **Return JSON response**:
   ```javascript
   return ContentService.createTextOutput(JSON.stringify({
     status: 'success',
     message: 'Response from Google Apps Script'
   })).setMimeType(ContentService.MimeType.JSON);
   ```

## Testing

### Manual Testing Steps

1. **Open browser console** (F12 → Console tab)
2. **Check for shim initialization**:
   ```
   [Fetch Shim] Initialized - intercepting /api/jacky/* calls
   ```
3. **Trigger a chat or quote**:
   - Check Network tab for GET request to Google Apps Script
   - Should see in URL: `?op=chat&data=...` or `?op=submit-quote&data=...`

### Expected Behavior

- No 404 errors from `/api/jacky/` paths
- All requests should go to Google Apps Script domain
- Responses should be processed and displayed in UI

## Troubleshooting

### Shim Not Loading
- Check browser console for errors
- Verify `fetch_shim.js` exists and is accessible
- Ensure script tag is before other scripts

### Requests Still Going to `/api/jacky/`
- Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- Clear browser cache
- Check that shim initialization message appears in console

### CORS Errors
- Verify Google Apps Script has correct "Anyone" access settings
- Check that Content-Type is set to "text/plain"
- Ensure GET method is used (not POST)

### Data Not Received
- Check URL encoding of data parameter
- Verify JSON is properly stringified
- Test Google Apps Script independently with sample data

## Future Improvements

- Add error handling UI
- Implement request/response logging
- Add retry logic for failed requests
- Implement timeout handling
- Add support for additional endpoints

## Support

For questions or issues with the fetch shim:
1. Check browser console for error messages
2. Inspect Network tab for actual requests
3. Verify Google Apps Script logs for backend errors
