<?php
/**
 * Konfigurasi Midtrans Payment Gateway (PHP Native)
 *
 * Anda dapat mengisi kunci Midtrans langsung di variabel fallback di bawah ini,
 * melalui form Settings -> Payment Gateway di Admin Panel,
 * atau melalui file .env / environment server Apache.
 */

if (realpath(__FILE__) === realpath($_SERVER['SCRIPT_FILENAME'] ?? '')) {
    http_response_code(403);
    exit('Forbidden');
}

function auramaster_load_dotenv_file(string $envPath): array
{
    $vars = [];
    if (!is_file($envPath) || !is_readable($envPath)) {
        return $vars;
    }
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return $vars;
    }
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || $trimmed[0] === '#') {
            continue;
        }
        $eqPos = strpos($trimmed, '=');
        if ($eqPos === false || $eqPos <= 0) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $eqPos));
        $val = trim(substr($trimmed, $eqPos + 1));
        $len = strlen($val);
        if ($len >= 2) {
            $first = $val[0];
            $last = $val[$len - 1];
            if (($first === '"' && $last === '"') || ($first === "'" && $last === "'")) {
                $val = substr($val, 1, -1);
            }
        }
        if ($key !== '' && $val !== '') {
            $vars[$key] = $val;
        }
    }
    return $vars;
}

function auramaster_looks_like_key_label(string $val): bool
{
    $s = trim($val);
    if ($s === '') {
        return false;
    }
    if (preg_match('/-DEFAULT-PAYMENT-CLIENT$/i', $s)) {
        return true;
    }
    return (bool) preg_match('/^M\d+/i', $s)
        && stripos($s, 'Mid-') !== 0
        && stripos($s, 'SB-') !== 0;
}

function auramaster_get_midtrans_settings(): array
{
    // Opsional: isi langsung di sini jika tidak menggunakan Settings UI atau .env
    $manualDefaults = [
        'server_key'           => '', // Contoh Sandbox: SB-Mid-server-xxxx
        'signature_secret_key' => '', // Opsional, biasanya sama dengan server_key
        'client_key'           => '', // Contoh Sandbox: SB-Mid-client-xxxx
        'merchant_id'          => '', // Contoh: G123456789
        'is_production'        => false,
    ];

    $savedPath = __DIR__ . '/midtrans_saved_config.php';
    $saved = [];
    if (is_file($savedPath) && is_readable($savedPath)) {
        $loaded = include $savedPath;
        if (is_array($loaded)) {
            $saved = $loaded;
        }
    }

    $dotenv = auramaster_load_dotenv_file(dirname(__DIR__) . '/.env');

    $pick = static function (string $envKey, string $savedKey, string $default = '') use ($saved, $dotenv, $manualDefaults): string {
        if (!empty($saved[$savedKey])) {
            return trim((string) $saved[$savedKey]);
        }
        $envVal = getenv($envKey);
        if (is_string($envVal) && trim($envVal) !== '') {
            return trim($envVal);
        }
        if (!empty($_ENV[$envKey])) {
            return trim((string) $_ENV[$envKey]);
        }
        if (!empty($dotenv[$envKey])) {
            return trim((string) $dotenv[$envKey]);
        }
        return trim((string) ($manualDefaults[$savedKey] ?? $default));
    };

    $rawServerKey = $pick('MIDTRANS_SERVER_KEY', 'server_key');
    $rawSignatureKey = $pick('MIDTRANS_SIGNATURE_SECRET_KEY', 'signature_secret_key');
    $clientKey = $pick('MIDTRANS_CLIENT_KEY', 'client_key');
    $merchantId = $pick('MIDTRANS_MERCHANT_ID', 'merchant_id');

    $envProdRaw = '';
    if (array_key_exists('is_production', $saved)) {
        $envProdRaw = $saved['is_production'] ? 'true' : 'false';
    } else {
        $envProdVal = getenv('MIDTRANS_IS_PRODUCTION');
        if (is_string($envProdVal) && $envProdVal !== '') {
            $envProdRaw = strtolower(trim($envProdVal));
        } elseif (!empty($dotenv['MIDTRANS_IS_PRODUCTION'])) {
            $envProdRaw = strtolower(trim((string) $dotenv['MIDTRANS_IS_PRODUCTION']));
        } else {
            $envProdRaw = !empty($manualDefaults['is_production']) ? 'true' : 'false';
        }
    }

    $serverKeyIsLabel = auramaster_looks_like_key_label($rawServerKey);
    $sigKeyIsLabel = auramaster_looks_like_key_label($rawSignatureKey);

    if ($rawServerKey !== '' && !$serverKeyIsLabel) {
        $serverKey = $rawServerKey;
    } elseif ($rawSignatureKey !== '' && !$sigKeyIsLabel) {
        $serverKey = $rawSignatureKey;
    } else {
        $serverKey = $rawServerKey !== '' ? $rawServerKey : $rawSignatureKey;
    }

    if ($rawSignatureKey !== '' && !$sigKeyIsLabel) {
        $signatureSecretKey = $rawSignatureKey;
    } elseif ($rawServerKey !== '' && !$serverKeyIsLabel) {
        $signatureSecretKey = $rawServerKey;
    } else {
        $signatureSecretKey = $rawSignatureKey !== '' ? $rawSignatureKey : $rawServerKey;
    }

    if ($merchantId === '' && $serverKeyIsLabel) {
        if (preg_match('/^(M\d+)/i', $rawServerKey, $m)) {
            $merchantId = $m[1];
        } else {
            $merchantId = $rawServerKey;
        }
    }

    $keyLooksLikeLabel = ($serverKey !== '' && auramaster_looks_like_key_label($serverKey));
    $hasSandboxPrefix = (strpos($serverKey, 'SB-') === 0) || (strpos($clientKey, 'SB-') === 0);
    $hasProdPrefix = (strpos($serverKey, 'Mid-server-') === 0 && strpos($serverKey, 'SB-') !== 0)
        || (strpos($clientKey, 'Mid-client-') === 0 && strpos($clientKey, 'SB-') !== 0);

    $isProduction = $hasSandboxPrefix
        ? false
        : ($hasProdPrefix || $envProdRaw === 'true' || $envProdRaw === '1');

    return [
        'serverKey'          => $serverKey,
        'signatureSecretKey' => $signatureSecretKey,
        'clientKey'          => $clientKey,
        'merchantId'         => $merchantId,
        'keyLooksLikeLabel'  => $keyLooksLikeLabel,
        'isProduction'       => $isProduction,
        'snapBaseUrl'        => $isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions',
        'snapJsUrl'          => $isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js',
        'apiBaseUrl'         => $isProduction
            ? 'https://api.midtrans.com/v2'
            : 'https://api.sandbox.midtrans.com/v2',
    ];
}
