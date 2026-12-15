<?php
ob_start();
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/session-check.php';

$db = $conn ?? $koneksi ?? null;
if (!$db || !($db instanceof mysqli)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Koneksi database tidak ditemukan.']);
    exit;
}

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

function loyaltyJson(bool $success, string $message, array $extra = [], int $statusCode = 200): void
{
    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    if (!headers_sent()) {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
    }
    echo json_encode(array_merge(['success' => $success, 'message' => $message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

set_exception_handler(function ($exception) {
    error_log('loyalty-actions error: ' . $exception->getMessage());
    loyaltyJson(false, 'Kesalahan server Loyalty: ' . $exception->getMessage(), [], 500);
});

function ensureLoyaltyTables(mysqli $db): void
{
    $db->query("
        CREATE TABLE IF NOT EXISTS loyalty_v2_settings (
            id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
            card_title VARCHAR(150) NOT NULL DEFAULT 'Loyalty Stamp Calendar',
            total_slots INT NOT NULL DEFAULT 30,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $db->query("
        CREATE TABLE IF NOT EXISTS loyalty_v2_milestones (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            slot_number INT NOT NULL,
            reward VARCHAR(200) NOT NULL,
            reward_category VARCHAR(30) NOT NULL DEFAULT 'other',
            discount_type VARCHAR(20) NOT NULL DEFAULT 'fixed',
            discount_value DECIMAL(15,2) NOT NULL DEFAULT 0.00,
            product_options_json TEXT NULL,
            note VARCHAR(255) NOT NULL DEFAULT '',
            image MEDIUMTEXT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            UNIQUE KEY uniq_milestone_slot (slot_number)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $extraCols = [
        'reward_category'      => "ALTER TABLE loyalty_v2_milestones ADD COLUMN reward_category VARCHAR(30) NOT NULL DEFAULT 'other' AFTER reward",
        'discount_type'        => "ALTER TABLE loyalty_v2_milestones ADD COLUMN discount_type VARCHAR(20) NOT NULL DEFAULT 'fixed' AFTER reward_category",
        'discount_value'       => "ALTER TABLE loyalty_v2_milestones ADD COLUMN discount_value DECIMAL(15,2) NOT NULL DEFAULT 0.00 AFTER discount_type",
        'product_options_json' => "ALTER TABLE loyalty_v2_milestones ADD COLUMN product_options_json TEXT NULL AFTER discount_value",
    ];
    foreach ($extraCols as $col => $alterSql) {
        $cRes = $db->query("SHOW COLUMNS FROM loyalty_v2_milestones LIKE '{$col}'");
        if ($cRes && $cRes->num_rows === 0) {
            @$db->query($alterSql);
        }
    }

    $db->query("
        CREATE TABLE IF NOT EXISTS loyalty_milestone_claims (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            customer_ref VARCHAR(64) NOT NULL,
            slot_number INT NOT NULL,
            order_number VARCHAR(64) NOT NULL DEFAULT '',
            claimed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            UNIQUE KEY uniq_customer_slot_claim (customer_ref, slot_number)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $db->query("INSERT IGNORE INTO loyalty_v2_settings (id, card_title, total_slots) VALUES (1, 'Loyalty Stamp Calendar (30 Kotak)', 30)");
}

ensureLoyaltyTables($db);

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$action = trim((string) ($_GET['action'] ?? ($_POST['action'] ?? 'list')));

if ($method === 'GET') {
    if ($action === 'list') {
        $cfgRes = $db->query("SELECT card_title, total_slots FROM loyalty_v2_settings WHERE id = 1 LIMIT 1");
        $cfgRow = $cfgRes ? $cfgRes->fetch_assoc() : null;

        $milestones = [];
        $msRes = $db->query("SELECT slot_number, reward, reward_category, discount_type, discount_value, product_options_json, note, image FROM loyalty_v2_milestones ORDER BY slot_number ASC");
        while ($msRes && ($r = $msRes->fetch_assoc())) {
            $prodOpts = json_decode((string) ($r['product_options_json'] ?? '[]'), true);
            $milestones[] = [
                'slot'           => (int) $r['slot_number'],
                'reward'         => (string) $r['reward'],
                'category'       => (string) ($r['reward_category'] ?? 'other'),
                'discountType'   => (string) ($r['discount_type'] ?? 'fixed'),
                'discountValue'  => (float) ($r['discount_value'] ?? 0),
                'productOptions' => is_array($prodOpts) ? $prodOpts : [],
                'note'           => (string) ($r['note'] ?? ''),
                'image'          => (string) ($r['image'] ?? ''),
            ];
        }

        $claimsByCustomer = [];
        $clRes = $db->query("SELECT customer_ref, slot_number FROM loyalty_milestone_claims");
        while ($clRes && ($cr = $clRes->fetch_assoc())) {
            $ref = (string) $cr['customer_ref'];
            if (!isset($claimsByCustomer[$ref])) {
                $claimsByCustomer[$ref] = [];
            }
            $claimsByCustomer[$ref][] = (int) $cr['slot_number'];
        }

        loyaltyJson(true, 'OK', [
            'cardTitle'        => $cfgRow ? (string) $cfgRow['card_title'] : 'Loyalty Stamp Calendar (30 Kotak)',
            'totalSlots'       => $cfgRow ? (int) $cfgRow['total_slots'] : 30,
            'milestones'       => $milestones,
            'claimsByCustomer' => $claimsByCustomer,
        ]);
    }
    loyaltyJson(false, 'Action GET Loyalty tidak dikenal.', [], 404);
}

if ($method !== 'POST') {
    loyaltyJson(false, 'Metode request tidak diizinkan.', [], 405);
}

$rawBody = file_get_contents('php://input');
$jsonBody = is_string($rawBody) && $rawBody !== '' ? json_decode($rawBody, true) : null;
$input = is_array($jsonBody) ? $jsonBody : $_POST;

$csrf = (string) ($input['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''));
if ($csrf === '' || !hash_equals($_SESSION['csrf_token'], $csrf)) {
    loyaltyJson(false, 'CSRF token tidak valid. Silakan refresh halaman.', [], 403);
}

$action = trim((string) ($input['action'] ?? $action));

/* =====================================================
   CREATE / EDIT MILESTONE REWARD PER KOTAK
   ===================================================== */
if ($action === 'milestone_save') {
    $slot = (int) ($input['slot'] ?? 0);
    $reward = substr(trim((string) ($input['reward'] ?? '')), 0, 200);
    $category = substr(trim((string) ($input['category'] ?? 'other')), 0, 30);
    if (!in_array($category, ['product', 'discount', 'merchandise', 'other'], true)) {
        $category = 'other';
    }
    $discountType = ($input['discountType'] ?? 'fixed') === 'percent' ? 'percent' : 'fixed';
    $discountValue = max(0, (float) ($input['discountValue'] ?? 0));
    $productOptions = is_array($input['productOptions'] ?? null) ? $input['productOptions'] : [];
    $productOptionsJson = json_encode($productOptions, JSON_UNESCAPED_UNICODE);
    $note = substr(trim((string) ($input['note'] ?? '')), 0, 255);
    $image = (string) ($input['image'] ?? '');

    if ($slot < 1 || $slot > 31 || $reward === '') {
        loyaltyJson(false, 'Nomor kotak (1-31) dan nama hadiah wajib diisi.', [], 400);
    }

    $stmt = $db->prepare("
        INSERT INTO loyalty_v2_milestones (slot_number, reward, reward_category, discount_type, discount_value, product_options_json, note, image)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            reward = VALUES(reward),
            reward_category = VALUES(reward_category),
            discount_type = VALUES(discount_type),
            discount_value = VALUES(discount_value),
            product_options_json = VALUES(product_options_json),
            note = VALUES(note),
            image = VALUES(image)
    ");
    $stmt->bind_param('isssdsss', $slot, $reward, $category, $discountType, $discountValue, $productOptionsJson, $note, $image);
    $stmt->execute();
    $stmt->close();

    loyaltyJson(true, 'Hadiah milestone kotak #' . $slot . ' berhasil disimpan ke database.');
}

/* =====================================================
   DELETE MILESTONE REWARD
   ===================================================== */
if ($action === 'milestone_delete') {
    $slot = (int) ($input['slot'] ?? 0);
    if ($slot < 1) {
        loyaltyJson(false, 'Nomor kotak tidak valid.', [], 400);
    }
    $stmt = $db->prepare("DELETE FROM loyalty_v2_milestones WHERE slot_number = ?");
    $stmt->bind_param('i', $slot);
    $stmt->execute();
    $stmt->close();

    loyaltyJson(true, 'Hadiah milestone kotak #' . $slot . ' berhasil dihapus dari database.');
}

/* =====================================================
   SAVE CONFIG (CARD TITLE & TOTAL SLOTS)
   ===================================================== */
if ($action === 'config_save') {
    $title = substr(trim((string) ($input['cardTitle'] ?? 'Loyalty Stamp Calendar (30 Kotak)')), 0, 150);
    $totalSlots = max(10, min(31, (int) ($input['totalSlots'] ?? 30)));
    $stmt = $db->prepare("UPDATE loyalty_v2_settings SET card_title = ?, total_slots = ? WHERE id = 1");
    $stmt->bind_param('si', $title, $totalSlots);
    $stmt->execute();
    $stmt->close();

    loyaltyJson(true, 'Pengaturan kartu stamp berhasil disimpan.');
}

/* =====================================================
   TOGGLE CLAIM MILESTONE
   ===================================================== */
if ($action === 'claim_toggle') {
    $customerRef = substr(trim((string) ($input['customerRef'] ?? '')), 0, 64);
    $slot = (int) ($input['slot'] ?? 0);
    $orderNumber = substr(trim((string) ($input['orderNumber'] ?? 'MANUAL')), 0, 64);
    if ($customerRef === '' || $slot < 1) {
        loyaltyJson(false, 'Data klaim tidak valid.', [], 400);
    }

    $chk = $db->prepare("SELECT id FROM loyalty_milestone_claims WHERE customer_ref = ? AND slot_number = ? LIMIT 1");
    $chk->bind_param('si', $customerRef, $slot);
    $chk->execute();
    $exists = $chk->get_result()->num_rows > 0;
    $chk->close();

    if ($exists) {
        $del = $db->prepare("DELETE FROM loyalty_milestone_claims WHERE customer_ref = ? AND slot_number = ?");
        $del->bind_param('si', $customerRef, $slot);
        $del->execute();
        $del->close();
        loyaltyJson(true, 'Status klaim kotak #' . $slot . ' dibatalkan.', ['claimed' => false]);
    } else {
        $ins = $db->prepare("INSERT INTO loyalty_milestone_claims (customer_ref, slot_number, order_number) VALUES (?, ?, ?)");
        $ins->bind_param('sis', $customerRef, $slot, $orderNumber);
        $ins->execute();
        $ins->close();
        loyaltyJson(true, 'Hadiah kotak #' . $slot . ' ditandai sudah diklaim.', ['claimed' => true]);
    }
}

loyaltyJson(false, 'Action POST Loyalty tidak dikenal.', [], 404);
