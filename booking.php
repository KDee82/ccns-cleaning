<?php
// booking.php - Handles booking/enquiry form submissions and emails them to ccnscleaning@gmail.com
// Host: Hostinger (PHP mail). For best deliverability, consider creating a mailbox like no-reply@ccns-cleaning.com in hPanel
// and update FROM_EMAIL below to that mailbox, then set the envelope sender (-f) to the same address.

// Config
const TO_EMAIL    = 'ccnscleaning@gmail.com';
const FROM_EMAIL  = 'no-reply@ccns-cleaning.com'; // ideally a real mailbox on your domain
const SUBJECT_TAG = "New Booking Request - CC&N's Cleaning";

function sanitize($v) {
  return trim(filter_var($v ?? '', FILTER_SANITIZE_FULL_SPECIAL_CHARS));
}

function isPost() {
  return ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
}

function redirect($url) {
  header('Location: ' . $url, true, 303);
  exit;
}

if (!isPost()) {
  http_response_code(405);
  echo 'Method Not Allowed';
  exit;
}

// Honeypot (simple bot trap)
$bot = $_POST['bot-field'] ?? '';
if (!empty($bot)) {
  // Silently pretend success
  redirect('/thank-you.html');
}

$name    = sanitize($_POST['name'] ?? '');
$email   = sanitize($_POST['email'] ?? '');
$phone   = sanitize($_POST['phone'] ?? '');
$service = sanitize($_POST['service'] ?? '');
$message = trim($_POST['message'] ?? '');

// Basic validation
$errors = [];
if ($name === '')   { $errors[] = 'Name is required.'; }
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) { $errors[] = 'Valid email is required.'; }
if ($message === '') { $errors[] = 'Message is required.'; }

if (!empty($errors)) {
  http_response_code(400);
  echo 'There was a problem with your submission: ' . implode(' ', $errors);
  exit;
}

$ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$ua   = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
$when = date('Y-m-d H:i:s O');

$subject = SUBJECT_TAG;

$body = <<<HTML
<!doctype html>
<html><body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <h2 style="margin:0 0 12px;">New Booking / Enquiry</h2>
  <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
    <tr><td><strong>Name</strong></td><td>{$name}</td></tr>
    <tr><td><strong>Email</strong></td><td>{$email}</td></tr>
    <tr><td><strong>Phone</strong></td><td>{$phone}</td></tr>
    <tr><td><strong>Service</strong></td><td>{$service}</td></tr>
    <tr><td style="vertical-align:top;"><strong>Message</strong></td><td><pre style="white-space:pre-wrap;">{$message}</pre></td></tr>
  </table>
  <hr style="margin:16px 0;border:none;border-top:1px solid #e5e7eb;"/>
  <p style="color:#6b7280;font-size:12px;">Submitted: {$when}<br/>IP: {$ip}<br/>User-Agent: {$ua}</p>
</body></html>
HTML;

$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-type: text/html; charset=UTF-8\r\n";
$headers .= 'From: CCN Cleaning <' . FROM_EMAIL . ">\r\n";
$headers .= 'Reply-To: ' . $name . ' <' . $email . ">\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";

// Set envelope sender (-f) to reduce spam flagging
$additional_params = '-f ' . FROM_EMAIL;

$ok = @mail(TO_EMAIL, $subject, $body, $headers, $additional_params);

if ($ok) {
  redirect('/thank-you.html');
} else {
  http_response_code(500);
  echo 'Sorry, your request could not be sent. Please call (813) 219-1920 or email ccnscleaning@gmail.com.';
}
