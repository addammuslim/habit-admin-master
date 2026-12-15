
<?php
require_once __DIR__ . '/../backend/config.php';
require_once __DIR__ . '/../backend/session-check.php';

/* =========================================
   CSRF TOKEN
========================================= */

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

/* =========================================
   DAFTAR SETTING YANG BOLEH DISIMPAN
========================================= */

$allowedSettings = [
    'site_name'             => ['general', 'text'],
    'site_url'              => ['general', 'text'],
    'site_tagline'          => ['general', 'textarea'],
    'site_language'         => ['general', 'text'],
    'site_currency'         => ['general', 'text'],
    'site_timezone'         => ['general', 'text'],

    'primary_color'         => ['branding', 'color'],
    'secondary_color'       => ['branding', 'color'],

    'meta_title'            => ['seo', 'text'],
    'meta_description'      => ['seo', 'textarea'],

    'instagram_url'         => ['social', 'text'],
    'tiktok_url'            => ['social', 'text'],
    'whatsapp_number'       => ['social', 'text'],
    'youtube_url'           => ['social', 'text'],

    'contact_email'         => ['contact', 'text'],
    'contact_phone'         => ['contact', 'text'],
    'contact_address'       => ['contact', 'textarea'],

    'business_name'         => ['business', 'text'],
    'business_npwp'         => ['business', 'text'],

    'order_prefix'          => ['commerce', 'text'],
    'tax_rate'              => ['commerce', 'number'],
    'minimum_order'         => ['commerce', 'number'],

    'shipping_jne'          => ['shipping', 'boolean'],
    'shipping_sicepat'      => ['shipping', 'boolean'],
    'shipping_instant'      => ['shipping', 'boolean'],

    'payment_qris'          => ['payment', 'boolean'],
    'payment_gopay'         => ['payment', 'boolean'],
    'payment_shopeepay'     => ['payment', 'boolean'],
    'payment_bca_va'        => ['payment', 'boolean'],
    'payment_bni_va'        => ['payment', 'boolean'],
    'payment_bri_va'        => ['payment', 'boolean'],
    'payment_permata_va'    => ['payment', 'boolean'],
    'payment_echannel'      => ['payment', 'boolean'],
    'payment_credit_card'   => ['payment', 'boolean'],
    'payment_indomaret'     => ['payment', 'boolean'],
    'payment_alfamart'      => ['payment', 'boolean'],
    'bank_transfer_info'    => ['payment', 'text'],

    'google_analytics_id'   => ['analytics', 'text'],
    'meta_pixel_id'         => ['analytics', 'text'],

    'smtp_host'             => ['email', 'text'],
    'smtp_port'             => ['email', 'number'],

    'maintenance_mode'      => ['security', 'boolean'],
    'force_2fa'             => ['security', 'boolean'],
];

/* =========================================
   PROSES SIMPAN SETTING
========================================= */

$successMessage = '';
$errorMessage = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_settings'])) {

    $csrf = $_POST['csrf_token'] ?? '';

    if (!hash_equals($_SESSION['csrf_token'], $csrf)) {
        $errorMessage = 'Token keamanan tidak valid. Silakan refresh halaman.';
    } else {

        $submitted = $_POST['settings'] ?? [];

        try {
            $conn->query("
                CREATE TABLE IF NOT EXISTS web_settings (
                    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    setting_key VARCHAR(100) NOT NULL UNIQUE,
                    setting_value TEXT NULL,
                    setting_group VARCHAR(50) NOT NULL DEFAULT 'general',
                    setting_type VARCHAR(30) NOT NULL DEFAULT 'text',
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            ");

            $conn->begin_transaction();

            $stmt = $conn->prepare("
                INSERT INTO web_settings
                (setting_key, setting_value, setting_group, setting_type)
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    setting_value = VALUES(setting_value),
                    setting_group = VALUES(setting_group),
                    setting_type = VALUES(setting_type)
            ");

            foreach ($allowedSettings as $key => $config) {

                $group = $config[0];
                $type  = $config[1];

                if ($type === 'boolean') {
                    $value = isset($submitted[$key]) && $submitted[$key] === '1'
                        ? '1'
                        : '0';
                } else {
                    $value = trim((string)($submitted[$key] ?? ''));
                }

                $stmt->bind_param(
                    'ssss',
                    $key,
                    $value,
                    $group,
                    $type
                );

                $stmt->execute();
            }

            $stmt->close();
            $conn->commit();

            $successMessage = 'Pengaturan berhasil disimpan!';

        } catch (Throwable $e) {
            if ($conn->errno) {
                @$conn->rollback();
            }
            error_log('web-settings save error: ' . $e->getMessage());
            $errorMessage = 'Gagal menyimpan pengaturan. Periksa database dan coba kembali.';
        }
    }
}

/* =========================================
   AMBIL DATA SETTING
========================================= */

$settings = [];

$result = $conn->query("
    SELECT setting_key, setting_value
    FROM web_settings
");

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
}

/* =========================================
   HELPER
========================================= */

function ws_value($key, $default = '')
{
    global $settings;

    return htmlspecialchars(
        (string)($settings[$key] ?? $default),
        ENT_QUOTES,
        'UTF-8'
    );
}

function ws_checked($key, $default = '0')
{
    global $settings;

    $value = $settings[$key] ?? $default;

    return $value === '1' ? 'checked' : '';
}

function ws_select($key, $value, $default = '')
{
    global $settings;

    $current = $settings[$key] ?? $default;

    return (string)$current === (string)$value ? 'selected' : '';
}
?>