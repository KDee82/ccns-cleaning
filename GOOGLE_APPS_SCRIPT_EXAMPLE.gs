/**
 * Google Apps Script example for handling fetch shim requests
 * 
 * Deploy as Web App:
 * 1. In Google Apps Script editor, click "Deploy" → "New deployment"
 * 2. Select type: "Web app"
 * 3. Execute as: Your email
 * 4. Who has access: "Anyone"
 * 5. Copy the deployment URL and use it in fetch_shim.js
 */

// Your Google Sheet ID (update this with your actual Sheet ID)
const SHEET_ID = '1c4uew2jpGeAQR5UHQtgvjWRPi47fKW3igVE2E3MfUFw';

// Email where quote notifications are sent
const NOTIFICATION_EMAIL = 'your-email@gmail.com';

/**
 * Main entry point for GET requests from fetch shim
 */
function doGet(e) {
  try {
    const op = e.parameter.op;           // Operation: 'chat' or 'submit-quote'
    const dataStr = e.parameter.data;    // JSON stringified data
    
    // Decode and parse the data
    const data = JSON.parse(decodeURIComponent(dataStr));
    
    // Route to appropriate handler
    if (op === 'chat') {
      return handleChat(data);
    } else if (op === 'submit-quote') {
      return handleSubmitQuote(data);
    } else {
      return sendResponse({
        status: 'error',
        message: 'Unknown operation: ' + op
      }, 400);
    }
  } catch (error) {
    Logger.log('Error in doGet: ' + error);
    return sendResponse({
      status: 'error',
      message: 'Server error: ' + error.toString()
    }, 500);
  }
}

/**
 * Handle chat requests from Jacky chat widget
 */
function handleChat(data) {
  try {
    // Extract message and context
    const message = data.message || '';
    const context = data.context || {};
    
    // Log the chat message
    Logger.log('Chat message received: ' + message);
    Logger.log('Context: ' + JSON.stringify(context));
    
    // TODO: Add your chat logic here
    // Examples:
    // - Send to OpenAI API for AI responses
    // - Search knowledge base
    // - Route to support team
    // - Generate automated responses
    
    // For now, return a basic response
    const response = {
      status: 'success',
      message: 'Message received. Our team will respond shortly.',
      timestamp: new Date().toISOString()
    };
    
    return sendResponse(response);
  } catch (error) {
    Logger.log('Error in handleChat: ' + error);
    return sendResponse({
      status: 'error',
      message: 'Failed to process chat message'
    }, 500);
  }
}

/**
 * Handle quote submission from booking form
 */
function handleSubmitQuote(data) {
  try {
    // Extract form data
    const name = data.name || '';
    const email = data.email || '';
    const phone = data.phone || '';
    const service = data.service || '';
    const message = data.message || '';
    const timestamp = new Date();
    
    // Validate required fields
    if (!name || !email || !service) {
      return sendResponse({
        status: 'error',
        message: 'Missing required fields: name, email, service'
      }, 400);
    }
    
    // Append to Google Sheet
    appendToSheet([
      timestamp,
      name,
      email,
      phone,
      service,
      message,
      'Pending'  // Status
    ]);
    
    // Send notification email
    sendNotificationEmail(name, email, phone, service, message);
    
    // Return success response
    const response = {
      status: 'success',
      message: 'Quote submitted successfully! We\'ll contact you within 24 hours.',
      ticketId: generateTicketId(),
      timestamp: timestamp.toISOString()
    };
    
    return sendResponse(response);
  } catch (error) {
    Logger.log('Error in handleSubmitQuote: ' + error);
    return sendResponse({
      status: 'error',
      message: 'Failed to submit quote'
    }, 500);
  }
}

/**
 * Append quote data to Google Sheet
 */
function appendToSheet(rowData) {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();
    sheet.appendRow(rowData);
    Logger.log('Data appended to sheet');
  } catch (error) {
    Logger.log('Error appending to sheet: ' + error);
    throw error;
  }
}

/**
 * Send notification email for new quote
 */
function sendNotificationEmail(name, email, phone, service, message) {
  try {
    const subject = 'New Quote Request from ' + name;
    const body = `
New quote request received:

Name: ${name}
Email: ${email}
Phone: ${phone}
Service: ${service}

Message:
${message}

---
Submitted: ${new Date().toString()}
    `.trim();
    
    MailApp.sendEmail(NOTIFICATION_EMAIL, subject, body);
    Logger.log('Notification email sent to ' + NOTIFICATION_EMAIL);
  } catch (error) {
    Logger.log('Error sending email: ' + error);
    // Don't throw - email failure shouldn't block the response
  }
}

/**
 * Generate a unique ticket ID
 */
function generateTicketId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 9).toUpperCase();
  return 'TKT-' + timestamp + '-' + random;
}

/**
 * Send HTTP response with proper CORS headers
 */
function sendResponse(data, httpCode = 200) {
  const jsonString = JSON.stringify(data);
  
  return ContentService
    .createTextOutput(jsonString)
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

/**
 * Handle CORS preflight requests (not needed for GET, but good practice)
 */
function doOptions(e) {
  return HtmlService.createHtmlOutput()
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

// ============================================================================
// SETUP INSTRUCTIONS
// ============================================================================
/*

1. CREATE GOOGLE SHEET
   - Go to Google Sheets and create a new spreadsheet
   - Name it "CC&N's Cleaning - Quote Requests" (or similar)
   - Add column headers in row 1:
     A: Timestamp
     B: Name
     C: Email
     D: Phone
     E: Service
     F: Message
     G: Status

2. UPDATE SHEET ID
   - Replace 'SHEET_ID' value above with your actual Google Sheet ID
   - Find ID in the spreadsheet URL: 
     https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit

3. UPDATE EMAIL
   - Replace 'NOTIFICATION_EMAIL' with your email address

4. CREATE GOOGLE APPS SCRIPT PROJECT
   - Go to Google Apps Script: https://script.google.com
   - Create a new project
   - Copy and paste all the code from this file
   - Save the project

5. DEPLOY AS WEB APP
   - Click "Deploy" → "New deployment"
   - Type: "Web app"
   - Execute as: Your email
   - Who has access: "Anyone"
   - Click "Deploy"
   - Copy the deployment URL

6. UPDATE FETCH_SHIM.JS
   - Replace the GOOGLE_APPS_SCRIPT_URL in fetch_shim.js with your deployment URL
   - Keep the /usercripts path
   - Example: https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/usercripts

7. TEST
   - Open your website in a browser
   - Open Developer Console (F12)
   - Look for "[Fetch Shim] Initialized" message
   - Try submitting a quote or sending a chat message
   - Check your Google Sheet for the new entry
   - Check your email for notification

8. ITERATE
   - You can modify this script without redeploying
   - Just save the changes in Google Apps Script editor
   - Changes take effect immediately

*/
