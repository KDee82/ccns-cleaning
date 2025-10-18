<?php
// dev_index.php - local-only preview wrapper that injects the Jacky chat widget loader
// Usage: from the project root, run:
//   export OPENAI_API_KEY=<your_new_key>
//   php -S 127.0.0.1:8080
// Then open http://127.0.0.1:8080/dev_preview/dev_index.php
// This does NOT modify index.html. It reads index.html, injects <script src="/jacky.js" defer></script> before </head>,
// and returns the result for local testing.

header('Content-Type: text/html; charset=utf-8');
$root = dirname(__DIR__);
$indexPath = $root . DIRECTORY_SEPARATOR . 'index.html';
if (!is_file($indexPath)) {
  http_response_code(500);
  echo '<h1>Missing index.html</h1>';
  exit;
}
$html = file_get_contents($indexPath);
if ($html === false) {
  http_response_code(500);
  echo '<h1>Unable to read index.html</h1>';
  exit;
}
// Inject jacky.js loader before </head> (first occurrence only)
$needle = '</head>';
$injection = "<script src=\"/jacky.js\" defer></script>\n</head>";
$out = $html;
$pos = stripos($html, $needle);
if ($pos !== false) {
  $out = substr($html, 0, $pos) . $injection . substr($html, $pos + strlen($needle));
}
// Output
echo $out;
