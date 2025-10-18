<?php
// chat.php - server-side proxy for Jacky chatbot
// Security:
// - Reads the OpenAI API key from an environment variable OPENAI_API_KEY.
// - Do NOT hardcode or echo the key. Set it in Hostinger hPanel: Advanced → Environment → Add Variable.

// CORS: allow same-origin; preflight support
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$host = (isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
$allowOrigin = '';
if ($origin) {
  $originHost = parse_url($origin, PHP_URL_HOST);
  if ($originHost === $host) {
    $allowOrigin = $origin;
  }
}
if ($allowOrigin) {
  header('Access-Control-Allow-Origin: ' . $allowOrigin);
  header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode([ 'error' => 'Method not allowed' ]);
  exit;
}

$apiKey = getenv('OPENAI_API_KEY');
if (!$apiKey) {
  http_response_code(500);
  echo json_encode([ 'error' => 'Server is not configured with OPENAI_API_KEY. Please set it in your hosting environment.' ]);
  exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
  http_response_code(400);
  echo json_encode([ 'error' => 'Invalid JSON body' ]);
  exit;
}

$messages = isset($data['messages']) && is_array($data['messages']) ? $data['messages'] : [];
// Prepend a compact system message if the client didn’t provide one
$hasSystem = false;
foreach ($messages as $m) {
  if (isset($m['role']) && $m['role'] === 'system') { $hasSystem = true; break; }
}
if (!$hasSystem) {
  array_unshift($messages, [
    'role' => 'system',
    'content' => 'You are Jacky, a friendly, concise assistant for CC&N\'s Cleaning (ccns-cleaning.com). Keep replies short, helpful, and professional. Encourage users to request a free quote or call (813) 219-1920 when appropriate.'
  ]);
}

$payload = [
  'model' => 'gpt-4o-mini',
  'messages' => $messages,
  'temperature' => isset($data['temperature']) ? floatval($data['temperature']) : 0.6,
  'max_tokens' => isset($data['max_tokens']) ? intval($data['max_tokens']) : 512,
];

$ch = curl_init('https://api.openai.com/v1/chat/completions');
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => [
    'Authorization: Bearer ' . $apiKey,
    'Content-Type: application/json',
  ],
  CURLOPT_POSTFIELDS => json_encode($payload),
  CURLOPT_TIMEOUT => 30,
]);

$response = curl_exec($ch);
if ($response === false) {
  $err = curl_error($ch);
  curl_close($ch);
  http_response_code(502);
  echo json_encode([ 'error' => 'Upstream error', 'detail' => $err ]);
  exit;
}
$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);

if ($status < 200 || $status >= 300) {
  http_response_code($status ?: 502);
  echo $response; // pass through API error JSON
  exit;
}

$resp = json_decode($response, true);
$content = '';
if (isset($resp['choices'][0]['message']['content'])) {
  $content = $resp['choices'][0]['message']['content'];
}

echo json_encode([
  'reply' => $content,
  'model' => $resp['model'] ?? null,
  'usage' => $resp['usage'] ?? null,
]);
