(function() {
  const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/d/1LjxpM-F1AhW2-kXhC5Xs5lfqPH0vkbJ-85pXGqVqKkJ0mxVKb9o9VFgNs/usercripts';
  const API_ENDPOINTS = {
    '/api/jacky/chat': 'chat',
    '/api/jacky/submit-quote': 'submit-quote'
  };

  // Store the original fetch function
  const originalFetch = window.fetch;

  // Override fetch globally
  window.fetch = function(resource, config) {
    // Extract the URL string from various input types
    let urlString = typeof resource === 'string' ? resource : resource.url || String(resource);

    // Check if this is one of our API endpoints
    let op = null;
    for (const [endpoint, operation] of Object.entries(API_ENDPOINTS)) {
      if (urlString.includes(endpoint)) {
        op = operation;
        break;
      }
    }

    // If this is an API endpoint we're intercepting
    if (op) {
      try {
        // Extract the JSON body if present
        const body = config && config.body ? config.body : null;
        let dataToSend = {};

        if (body) {
          try {
            dataToSend = typeof body === 'string' ? JSON.parse(body) : body;
          } catch (e) {
            dataToSend = { rawBody: body };
          }
        }

        // Build the GET URL with data parameter
        const queryUrl = GOOGLE_APPS_SCRIPT_URL + '?op=' + encodeURIComponent(op) + '&data=' + encodeURIComponent(JSON.stringify(dataToSend));

        // Make the GET request to Google Apps Script
        return originalFetch(queryUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'text/plain' // text/plain to avoid preflight
          }
        });
      } catch (error) {
        console.error('[Fetch Shim] Error intercepting API call:', error);
        // Fall back to original fetch if there's an error
        return originalFetch.apply(this, arguments);
      }
    }

    // For all other requests, use the original fetch
    return originalFetch.apply(this, arguments);
  };

  console.log('[Fetch Shim] Initialized - intercepting /api/jacky/* calls');
})();
