<?php
/**
 * Midtrans Snap & Status API Endpoint (100% PHP Native)
 * Actions: config | test | snap | status | notification | save_config
 */

declare(strict_types=1);

ini_set('display_errors', '0');

require_once dirname(__DIR__) . '/backend/midtrans_config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

function midtrans_send_json(int $statusCode, array $payload): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function midtrans_require_session(): void
{
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => $isHttps,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }
    if (empty($_SESSION['user_id'])) {
        midtrans_send_json(401, [
            'ok'    => false,
            'error' => 'Sesi login tidak aktif. Silakan login ulang terlebih dahulu.',
        ]);
    }
}

function midtrans_is_same_origin(): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        return true;
    }
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? ($_SERVER['HTTP_HOST'] ?? '');
    if ($host === '') {
        return false;
    }
    $parsed = parse_url($origin);
    if (!is_array($parsed) || empty($parsed['host'])) {
        return false;
    }
    $originHost = $parsed['host'] . (isset($parsed['port']) ? ':' . $parsed['port'] : '');
    return strcasecmp($originHost, $host) === 0;
}

function midtrans_read_json_body(int $maxBytes = 1048576): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false) {
        midtrans_send_json(400, ['ok' => false, 'error' => 'Gagal membaca body request.']);
    }
    if (strlen($raw) > $maxBytes) {
        midtrans_send_json(413, ['ok' => false, 'error' => 'Payload terlalu besar.']);
    }
    $trimmed = trim($raw);
    if ($trimmed === '') {
        return [];
    }
    $decoded = json_decode($trimmed, true);
    if (!is_array($decoded)) {
        midtrans_send_json(400, ['ok' => false, 'error' => 'Format JSON tidak valid.']);
    }
    return $decoded;
}

function midtrans_http_request(string $method, string $url, array $headers = [], ?string $body = null): array
{
    if (!function_exists('curl_init')) {
        return ['ok' => false, 'status' => 0, 'error' => 'Ekstensi PHP cURL belum aktif di XAMPP/Apache.', 'data' => []];
    }

    $ch = curl_init($url);
    $opts = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => strtoupper($method),
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_TIMEOUT        => 30,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ];
    if ($body !== null) {
        $opts[CURLOPT_POSTFIELDS] = $body;
    }
    curl_setopt_array($ch, $opts);

    $responseBody = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($responseBody === false) {
        return ['ok' => false, 'status' => 0, 'error' => $curlErr !== '' ? $curlErr : 'Gagal menghubungi server Midtrans.', 'data' => []];
    }

    $decoded = json_decode($responseBody, true);
    return [
        'ok'     => ($httpCode >= 200 && $httpCode < 300),
        'status' => $httpCode,
        'error'  => '',
        'data'   => is_array($decoded) ? $decoded : [],
        'raw'    => $responseBody,
    ];
}

function midtrans_cache_dir(): string
{
    $dir = rtrim(sys_get_temp_dir(), '/\\') . '/auramaster_midtrans_cache';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    return $dir;
}

function midtrans_cache_set(string $orderId, array $payload): void
{
    $safe = preg_replace('/[^A-Za-z0-9_-]/', '', $orderId);
    if ($safe === '') {
        return;
    }
    $path = midtrans_cache_dir() . '/' . $safe . '.json';
    @file_put_contents($path, json_encode($payload, JSON_UNESCAPED_SLASHES), LOCK_EX);
}

function midtrans_cache_get(string $orderId): ?array
{
    $safe = preg_replace('/[^A-Za-z0-9_-]/', '', $orderId);
    if ($safe === '') {
        return null;
    }
    $path = midtrans_cache_dir() . '/' . $safe . '.json';
    if (!is_file($path) || !is_readable($path)) {
        return null;
    }
    $raw = @file_get_contents($path);
    if (!is_string($raw) || $raw === '') {
        return null;
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : null;
}

function midtrans_map_status(string $status, string $fraud = ''): array
{
    $tx = strtolower(trim($status));
    $fr = strtolower(trim($fraud));
    $isPaid = ($tx === 'settlement') || ($tx === 'capture' && $fr !== 'challenge');
    $isPending = ($tx === 'pending') || ($tx === 'capture' && $fr === 'challenge');
    $isFailed = in_array($tx, ['deny', 'cancel', 'expire', 'failure'], true);
    return [
        'isPaid'    => $isPaid,
        'isPending' => $isPending,
        'isFailed'  => $isFailed,
    ];
}

$action = strtolower(trim((string) ($_GET['action'] ?? 'config')));
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$cfg = auramaster_get_midtrans_settings();

if ($action !== 'notification') {
    midtrans_require_session();
}

if ($action === 'config' && $method === 'GET') {
    midtrans_send_json(200, [
        'ok'                        => true,
        'configured'                => ($cfg['serverKey'] !== '' && $cfg['clientKey'] !== '' && !$cfg['keyLooksLikeLabel']),
        'signatureSecretConfigured' => ($cfg['signatureSecretKey'] !== '' && !auramaster_looks_like_key_label($cfg['signatureSecretKey'])),
        'serverKeyConfigured'       => ($cfg['serverKey'] !== '' && !$cfg['keyLooksLikeLabel']),
        'clientKeyConfigured'       => ($cfg['clientKey'] !== ''),
        'keyLooksLikeLabel'         => $cfg['keyLooksLikeLabel'],
        'clientKey'                 => $cfg['clientKey'],
        'merchantId'                => $cfg['merchantId'],
        'isProduction'              => $cfg['isProduction'],
        'modeLabel'                 => $cfg['isProduction'] ? 'Production' : 'Sandbox',
        'snapJsUrl'                 => $cfg['snapJsUrl'],
    ]);
}

if ($action === 'save_config' && $method === 'POST') {
    if (!midtrans_is_same_origin()) {
        midtrans_send_json(403, ['ok' => false, 'error' => 'Origin tidak diizinkan.']);
    }

    $body = midtrans_read_json_body();
    $savedPath = dirname(__DIR__) . '/backend/midtrans_saved_config.php';
    $existing = [];
    if (is_file($savedPath) && is_readable($savedPath)) {
        $loaded = include $savedPath;
        if (is_array($loaded)) {
            $existing = $loaded;
        }
    }

    $nextClientKey = trim((string) ($body['clientKey'] ?? ($existing['client_key'] ?? $cfg['clientKey'])));
    $nextServerKey = trim((string) ($body['serverKey'] ?? ''));
    if ($nextServerKey === '') {
        $nextServerKey = trim((string) ($existing['server_key'] ?? $cfg['serverKey']));
    }
    $nextSigKey = trim((string) ($body['signatureSecretKey'] ?? ''));
    if ($nextSigKey === '') {
        $nextSigKey = $nextServerKey;
    }
    $nextMerchantId = trim((string) ($body['merchantId'] ?? ($existing['merchant_id'] ?? $cfg['merchantId'])));
    $nextIsProd = !empty($body['isProduction']);

    if ($nextServerKey !== '' && auramaster_looks_like_key_label($nextServerKey)) {
        midtrans_send_json(400, [
            'ok'    => false,
            'error' => 'Server Key tidak boleh berupa ID label (...-DEFAULT-PAYMENT-CLIENT). Gunakan token SB-Mid-server-... atau Mid-server-....',
        ]);
    }

    $exportData = [
        'server_key'           => $nextServerKey,
        'signature_secret_key' => $nextSigKey,
        'client_key'           => $nextClientKey,
        'merchant_id'          => $nextMerchantId,
        'is_production'        => $nextIsProd,
        'updated_at'           => date('c'),
    ];

    $phpContent = "<?php\n"
        . "if (realpath(__FILE__) === realpath(\$_SERVER['SCRIPT_FILENAME'] ?? '')) {\n"
        . "    http_response_code(403);\n"
        . "    exit('Forbidden');\n"
        . "}\n"
        . 'return ' . var_export($exportData, true) . ";\n";

    if (@file_put_contents($savedPath, $phpContent, LOCK_EX) === false) {
        midtrans_send_json(500, [
            'ok'    => false,
            'error' => 'Gagal menulis file backend/midtrans_saved_config.php. Periksa izin folder backend/ atau edit backend/midtrans_config.php langsung.',
        ]);
    }

    $updatedCfg = auramaster_get_midtrans_settings();
    midtrans_send_json(200, [
        'ok'                        => true,
        'message'                   => 'Konfigurasi Midtrans PHP berhasil disimpan.',
        'configured'                => ($updatedCfg['serverKey'] !== '' && $updatedCfg['clientKey'] !== '' && !$updatedCfg['keyLooksLikeLabel']),
        'serverKeyConfigured'       => ($updatedCfg['serverKey'] !== '' && !$updatedCfg['keyLooksLikeLabel']),
        'clientKeyConfigured'       => ($updatedCfg['clientKey'] !== ''),
        'signatureSecretConfigured' => ($updatedCfg['signatureSecretKey'] !== '' && !auramaster_looks_like_key_label($updatedCfg['signatureSecretKey'])),
        'clientKey'                 => $updatedCfg['clientKey'],
        'merchantId'                => $updatedCfg['merchantId'],
        'isProduction'              => $updatedCfg['isProduction'],
        'modeLabel'                 => $updatedCfg['isProduction'] ? 'Production' : 'Sandbox',
        'snapJsUrl'                 => $updatedCfg['snapJsUrl'],
    ]);
}

if ($action === 'test' && $method === 'POST') {
    if (!midtrans_is_same_origin()) {
        midtrans_send_json(403, ['ok' => false, 'error' => 'Origin tidak diizinkan.']);
    }
    if ($cfg['serverKey'] === '' || $cfg['keyLooksLikeLabel'] || $cfg['clientKey'] === '') {
        midtrans_send_json(503, [
            'ok'        => false,
            'connected' => false,
            'error'     => 'Server Key / Client Key Midtrans belum lengkap di backend/midtrans_config.php.',
        ]);
    }

    $authHeader = 'Authorization: Basic ' . base64_encode($cfg['serverKey'] . ':');
    $res = midtrans_http_request('GET', $cfg['apiBaseUrl'] . '/AURAMASTER-CONN-TEST/status', [
        'Accept: application/json',
        $authHeader,
    ]);

    if ($res['status'] === 0) {
        midtrans_send_json(502, [
            'ok'        => false,
            'connected' => false,
            'error'     => 'Gagal terhubung ke server Midtrans: ' . $res['error'],
        ]);
    }

    $modeLabel = $cfg['isProduction'] ? 'Production' : 'Sandbox';
    if ($res['status'] === 401) {
        $hintPrefix = $cfg['isProduction'] ? 'Production (Mid-server-...)' : 'Sandbox (SB-Mid-server-...)';
        midtrans_send_json(200, [
            'ok'        => false,
            'connected' => false,
            'modeLabel' => $modeLabel,
            'error'     => 'Midtrans menolak Server Key (401 Unauthorized). Pastikan key cocok dengan mode ' . $hintPrefix . '.',
        ]);
    }

    if ($res['ok'] || $res['status'] === 404) {
        midtrans_send_json(200, [
            'ok'        => true,
            'connected' => true,
            'modeLabel' => $modeLabel,
            'message'   => 'Otentikasi API Midtrans (' . $modeLabel . ') berhasil diverifikasi via PHP Native.',
        ]);
    }

    midtrans_send_json(200, [
        'ok'        => false,
        'connected' => false,
        'modeLabel' => $modeLabel,
        'error'     => $res['data']['status_message'] ?? ('Respon API Midtrans HTTP ' . $res['status']),
    ]);
}

if ($action === 'snap' && $method === 'POST') {
    if (!midtrans_is_same_origin()) {
        midtrans_send_json(403, ['ok' => false, 'error' => 'Origin tidak diizinkan.']);
    }
    if ($cfg['serverKey'] === '' || $cfg['keyLooksLikeLabel']) {
        midtrans_send_json(503, [
            'ok'         => false,
            'configured' => false,
            'error'      => $cfg['keyLooksLikeLabel']
                ? 'Nilai Server Key masih berupa nama/ID key (...-DEFAULT-PAYMENT-CLIENT). Gunakan token Server Key (Mid-server-... / SB-Mid-server-...).'
                : 'Server Key Midtrans belum dikonfigurasi di Settings atau backend/midtrans_config.php.',
        ]);
    }

    $body = midtrans_read_json_body();
    $rawOrderId = preg_replace('/[^A-Za-z0-9_-]/', '', (string) ($body['orderId'] ?? ('AUR-' . time())));
    $rawOrderId = substr($rawOrderId, 0, 50);
    if (strlen($rawOrderId) < 3) {
        midtrans_send_json(400, ['ok' => false, 'error' => 'orderId tidak valid.']);
    }

    $rawItems = is_array($body['items'] ?? null) ? array_slice($body['items'], 0, 50) : [];
    $itemDetails = [];
    foreach ($rawItems as $idx => $it) {
        if (!is_array($it)) {
            continue;
        }
        $price = max(0, (int) round((float) ($it['price'] ?? 0)));
        $qty = max(1, (int) round((float) ($it['quantity'] ?? 1)));
        if ($price <= 0) {
            continue;
        }
        $itemDetails[] = [
            'id'       => substr((string) ($it['id'] ?? ('ITEM-' . ($idx + 1))), 0, 50),
            'price'    => $price,
            'quantity' => $qty,
            'name'     => substr((string) ($it['name'] ?? 'Produk'), 0, 50),
        ];
    }

    $computedGross = 0;
    foreach ($itemDetails as $it) {
        $computedGross += $it['price'] * $it['quantity'];
    }

    $requestedGross = (int) round((float) ($body['grossAmount'] ?? 0));
    if (count($itemDetails) === 0) {
        $computedGross = $requestedGross;
    } elseif ($requestedGross > 0 && $requestedGross !== $computedGross) {
        $diff = $requestedGross - $computedGross;
        if ($diff > 0) {
            $itemDetails[] = ['id' => 'TAX-FEE', 'price' => $diff, 'quantity' => 1, 'name' => 'PPN / Biaya Layanan'];
            $computedGross += $diff;
        } elseif ($diff < 0 && abs($diff) < $computedGross) {
            $itemDetails[] = ['id' => 'DISCOUNT', 'price' => $diff, 'quantity' => 1, 'name' => 'Diskon & Poin Loyalty'];
            $computedGross += $diff;
        }
    }

    if ($computedGross <= 0) {
        midtrans_send_json(400, ['ok' => false, 'error' => 'Total pembayaran harus lebih besar dari Rp 0.']);
    }

    $customer = is_array($body['customer'] ?? null) ? $body['customer'] : [];
    $fullName = trim((string) ($customer['name'] ?? 'Pelanggan'));
    if ($fullName === '') {
        $fullName = 'Pelanggan';
    }
    $nameParts = preg_split('/\s+/', $fullName);
    $firstName = substr((string) ($nameParts[0] ?? 'Pelanggan'), 0, 30);
    $lastName = substr(count($nameParts) > 1 ? implode(' ', array_slice($nameParts, 1)) : '-', 0, 30);

    $allowedPayments = [
        'credit_card', 'gopay', 'shopeepay', 'qris',
        'bca_va', 'bni_va', 'bri_va', 'permata_va', 'echannel', 'other_va',
        'indomaret', 'alfamart', 'akulaku',
    ];
    $enabledPayments = [];
    if (is_array($body['enabledPayments'] ?? null)) {
        foreach ($body['enabledPayments'] as $ch) {
            $chStr = (string) $ch;
            if (in_array($chStr, $allowedPayments, true)) {
                $enabledPayments[] = $chStr;
            }
        }
    }

    $sanitizedPhone = substr(preg_replace('/[^0-9+]/', '', (string) ($customer['phone'] ?? '')), 0, 20);
    if ($sanitizedPhone === '') {
        $sanitizedPhone = '08123456789';
    }
    $rawEmail = trim((string) ($customer['email'] ?? ''));
    $validEmail = filter_var($rawEmail, FILTER_VALIDATE_EMAIL) ? substr($rawEmail, 0, 80) : 'customer@auraglow.id';

    $payload = [
        'transaction_details' => [
            'order_id'     => $rawOrderId,
            'gross_amount' => $computedGross,
        ],
        'credit_card' => [
            'secure' => true,
        ],
        'customer_details' => [
            'first_name' => $firstName,
            'last_name'  => $lastName,
            'email'      => $validEmail,
            'phone'      => $sanitizedPhone,
        ],
    ];
    if (count($itemDetails) > 0) {
        $payload['item_details'] = $itemDetails;
    }
    if (count($enabledPayments) > 0) {
        $payload['enabled_payments'] = $enabledPayments;
    }

    $authHeader = 'Authorization: Basic ' . base64_encode($cfg['serverKey'] . ':');
    $reqHeaders = [
        'Accept: application/json',
        'Content-Type: application/json',
        $authHeader,
    ];

    $midRes = midtrans_http_request('POST', $cfg['snapBaseUrl'], $reqHeaders, json_encode($payload));
    if ($midRes['status'] === 0) {
        midtrans_send_json(502, ['ok' => false, 'error' => 'Gagal menghubungi API Midtrans: ' . $midRes['error']]);
    }

    $data = $midRes['data'];
    if (!$midRes['ok'] && $midRes['status'] === 400 && isset($payload['enabled_payments'])) {
        $retryPayload = $payload;
        unset($retryPayload['enabled_payments']);
        $retryRes = midtrans_http_request('POST', $cfg['snapBaseUrl'], $reqHeaders, json_encode($retryPayload));
        if ($retryRes['ok'] && !empty($retryRes['data']['token'])) {
            $midRes = $retryRes;
            $data = $retryRes['data'];
        }
    }

    $modeLabel = $cfg['isProduction'] ? 'Production' : 'Sandbox';
    if (!$midRes['ok'] || empty($data['token'])) {
        $msg = 'Gagal membuat transaksi Midtrans Snap.';
        if (!empty($data['error_messages']) && is_array($data['error_messages'])) {
            $msg = implode(', ', $data['error_messages']);
        } elseif (!empty($data['status_message'])) {
            $msg = (string) $data['status_message'];
        }
        if ($midRes['status'] === 401) {
            $msg = 'Midtrans menolak Server Key (401 Unauthorized) pada mode ' . $modeLabel . '. Periksa kembali Server Key & mode Sandbox/Production.';
        }
        $httpErr = $midRes['status'] >= 400 ? $midRes['status'] : 502;
        midtrans_send_json($httpErr, ['ok' => false, 'error' => $msg]);
    }

    $activeChannels = [];
    $merchantName = '';
    $detectedMerchantId = $cfg['merchantId'];

    $metaRes = midtrans_http_request('GET', $cfg['snapBaseUrl'] . '/' . rawurlencode((string) $data['token']), [
        'Accept: application/json',
    ]);
    if ($metaRes['ok'] && is_array($metaRes['data'])) {
        $metaData = $metaRes['data'];
        if (isset($metaData['enabled_payments']) && is_array($metaData['enabled_payments'])) {
            $activeChannels = $metaData['enabled_payments'];
        }
        if (isset($metaData['merchant']) && is_array($metaData['merchant'])) {
            if (!empty($metaData['merchant']['merchant_id'])) {
                $detectedMerchantId = (string) $metaData['merchant']['merchant_id'];
            }
            if (!empty($metaData['merchant']['preference']['display_name'])) {
                $merchantName = (string) $metaData['merchant']['preference']['display_name'];
            }
        }
    }

    midtrans_cache_set($rawOrderId, [
        'orderId'           => $rawOrderId,
        'transactionStatus' => 'pending',
        'paymentType'       => '',
        'grossAmount'       => (string) $computedGross,
        'updatedAt'         => date('c'),
    ]);

    midtrans_send_json(200, [
        'ok'             => true,
        'token'          => (string) $data['token'],
        'redirectUrl'    => (string) ($data['redirect_url'] ?? ''),
        'orderId'        => $rawOrderId,
        'grossAmount'    => $computedGross,
        'isProduction'   => $cfg['isProduction'],
        'modeLabel'      => $modeLabel,
        'merchantId'     => $detectedMerchantId,
        'merchantName'   => $merchantName,
        'activeChannels' => $activeChannels,
    ]);
}

if ($action === 'status' && $method === 'GET') {
    $rawId = trim((string) ($_GET['order_id'] ?? ''));
    if (!preg_match('/^[A-Za-z0-9_-]{3,50}$/', $rawId)) {
        midtrans_send_json(400, ['ok' => false, 'error' => 'Format Order ID tidak valid.']);
    }
    if ($cfg['serverKey'] === '') {
        midtrans_send_json(503, ['ok' => false, 'error' => 'Server Key Midtrans belum dikonfigurasi.']);
    }

    $authHeader = 'Authorization: Basic ' . base64_encode($cfg['serverKey'] . ':');
    $midRes = midtrans_http_request('GET', $cfg['apiBaseUrl'] . '/' . rawurlencode($rawId) . '/status', [
        'Accept: application/json',
        $authHeader,
    ]);

    if ($midRes['status'] === 0) {
        midtrans_send_json(502, ['ok' => false, 'error' => 'Gagal memeriksa status Midtrans: ' . $midRes['error']]);
    }
    if (!$midRes['ok'] && $midRes['status'] !== 404) {
        midtrans_send_json($midRes['status'], [
            'ok'    => false,
            'error' => $midRes['data']['status_message'] ?? 'Gagal mengambil status transaksi Midtrans.',
        ]);
    }

    $data = $midRes['data'];
    $cached = midtrans_cache_get($rawId);
    $txStatus = (string) ($data['transaction_status'] ?? ($cached['transactionStatus'] ?? 'not_found'));
    $fraudStatus = (string) ($data['fraud_status'] ?? ($cached['fraudStatus'] ?? ''));
    $mapped = midtrans_map_status($txStatus, $fraudStatus);

    midtrans_send_json(200, [
        'ok'                => true,
        'orderId'           => $rawId,
        'transactionId'     => (string) ($data['transaction_id'] ?? ($cached['transactionId'] ?? '')),
        'transactionStatus' => $txStatus,
        'fraudStatus'       => $fraudStatus,
        'paymentType'       => (string) ($data['payment_type'] ?? ($cached['paymentType'] ?? '')),
        'grossAmount'       => (string) ($data['gross_amount'] ?? ($cached['grossAmount'] ?? '')),
        'settlementTime'    => (string) ($data['settlement_time'] ?? ''),
        'statusMessage'     => (string) ($data['status_message'] ?? ''),
        'isPaid'            => $mapped['isPaid'],
        'isPending'         => $mapped['isPending'],
        'isFailed'          => $mapped['isFailed'],
    ]);
}

if ($action === 'notification' && $method === 'POST') {
    if ($cfg['signatureSecretKey'] === '') {
        midtrans_send_json(503, ['ok' => false, 'error' => 'Signature Secret Key Midtrans belum dikonfigurasi.']);
    }

    $body = midtrans_read_json_body();
    $orderId = (string) ($body['order_id'] ?? '');
    $statusCode = (string) ($body['status_code'] ?? '');
    $grossAmount = (string) ($body['gross_amount'] ?? '');
    $signatureKey = (string) ($body['signature_key'] ?? '');

    if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $signatureKey === '') {
        midtrans_send_json(400, ['ok' => false, 'error' => 'Payload notifikasi Midtrans tidak lengkap.']);
    }

    $expectedSig = hash('sha512', $orderId . $statusCode . $grossAmount . $cfg['signatureSecretKey']);
    if (!hash_equals($expectedSig, strtolower($signatureKey))) {
        midtrans_send_json(401, ['ok' => false, 'error' => 'Signature Midtrans tidak valid.']);
    }

    $txStatus = (string) ($body['transaction_status'] ?? '');
    midtrans_cache_set($orderId, [
        'orderId'           => $orderId,
        'transactionId'     => (string) ($body['transaction_id'] ?? ''),
        'transactionStatus' => $txStatus,
        'fraudStatus'       => (string) ($body['fraud_status'] ?? ''),
        'paymentType'       => (string) ($body['payment_type'] ?? ''),
        'grossAmount'       => $grossAmount,
        'updatedAt'         => date('c'),
    ]);

    midtrans_send_json(200, [
        'ok'                => true,
        'orderId'           => $orderId,
        'transactionStatus' => $txStatus,
    ]);
}

midtrans_send_json(404, ['ok' => false, 'error' => 'Endpoint API Midtrans tidak ditemukan.']);
