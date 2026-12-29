<?php
// Configure this address as a working mailbox on the hosting account.
$recipient = 'hi@skyladderindia.com';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond($code, $message) {
    http_response_code($code);
    echo json_encode(['ok' => $code === 200, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, 'Method not allowed.');
}
if (isset($_SERVER['CONTENT_LENGTH']) && (int) $_SERVER['CONTENT_LENGTH'] > 32768) {
    respond(413, 'The enquiry is too large.');
}
// Reject malformed nested fields before passing them to string functions.
foreach (['name', 'email', 'phone', 'message', 'company_website', 'company', 'service', 'stage', 'timeline', 'budget', 'source'] as $field) {
    if (isset($_POST[$field]) && !is_string($_POST[$field])) {
        respond(400, 'Please check the form and try again.');
    }
}
// A hidden field catches some automated submissions without affecting real users.
if (trim($_POST['company_website'] ?? '') !== '') {
    respond(200, 'Enquiry received.');
}
$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$message = trim($_POST['message'] ?? '');
function valid_text($value, $max, $multiline = false) {
    if (!preg_match('//u', $value)) return false;
    $length = preg_match_all('/./us', $value);
    $controls = $multiline ? '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/';
    return $length !== false && $length <= $max && !preg_match($controls, $value);
}
if ($name === '' || $message === '' || !valid_text($name, 100) || !valid_text($email, 254) ||
    !valid_text($phone, 40) || !valid_text($message, 4000, true) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, 'Please check the form and try again.');
}
$details = [];
foreach (['company' => 'Company', 'service' => 'Service interest', 'stage' => 'Business stage', 'timeline' => 'Timeline', 'budget' => 'Budget', 'source' => 'Found us through'] as $field => $label) {
    $value = trim($_POST[$field] ?? '');
    if (!valid_text($value, 150)) respond(400, 'Please check the form and try again.');
    if ($value !== '') $details[] = "$label: $value";
}
// Limit valid enquiries per visitor. Do not trust client-supplied forwarding headers.
// A locked file keeps concurrent requests from bypassing the limit.
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if (!filter_var($ip, FILTER_VALIDATE_IP)) {
    respond(503, 'The enquiry service is temporarily unavailable. Please email us instead.');
}
$rateDir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'skyladder-contact-limits';
if ((!is_dir($rateDir) && !@mkdir($rateDir, 0700, true) && !is_dir($rateDir)) || is_link($rateDir)) {
    respond(503, 'The enquiry service is temporarily unavailable. Please email us instead.');
}
$rateFile = $rateDir . DIRECTORY_SEPARATOR . hash('sha256', $ip) . '.json';
if (is_link($rateFile)) {
    respond(503, 'The enquiry service is temporarily unavailable. Please email us instead.');
}
$handle = @fopen($rateFile, 'c+');
if ($handle === false || !flock($handle, LOCK_EX)) {
    if ($handle !== false) fclose($handle);
    respond(503, 'The enquiry service is temporarily unavailable. Please email us instead.');
}
$now = time();
$record = json_decode(stream_get_contents($handle), true);
if (!is_array($record) || !isset($record['start'], $record['count']) ||
    !is_int($record['start']) || !is_int($record['count']) ||
    $record['start'] > $now || $now - $record['start'] >= 900) {
    $record = ['start' => $now, 'count' => 0];
}
if ($record['count'] >= 5) {
    $retryAfter = max(1, 900 - ($now - $record['start']));
    flock($handle, LOCK_UN);
    fclose($handle);
    header('Retry-After: ' . $retryAfter);
    respond(429, 'Too many enquiries. Please try again in a little while or email us.');
}
$record['count']++;
rewind($handle);
$encoded = json_encode($record);
$written = ftruncate($handle, 0) && fwrite($handle, $encoded) === strlen($encoded) && fflush($handle);
flock($handle, LOCK_UN);
fclose($handle);
if (!$written) {
    respond(503, 'The enquiry service is temporarily unavailable. Please email us instead.');
}
$body = "New website enquiry\n\nName: $name\nEmail: $email\nPhone: $phone" . ($details ? "\n" . implode("\n", $details) : '') . "\n\nMessage:\n$message";
$headers = "From: Skyladder Website <hi@skyladderindia.com>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";
if (!mail($recipient, 'New Skyladder website enquiry', $body, $headers)) {
    respond(500, 'Could not send your enquiry.');
}
respond(200, 'Enquiry sent.');
