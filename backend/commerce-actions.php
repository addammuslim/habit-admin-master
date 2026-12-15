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

function commerceJson(bool $success, string $message, array $extra = [], int $statusCode = 200): void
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
    error_log('commerce-actions error: ' . $exception->getMessage());
    commerceJson(false, 'Kesalahan server: ' . $exception->getMessage(), [], 500);
});

function ensureCommerceTables(mysqli $db): void
{
    $db->query("
        CREATE TABLE IF NOT EXISTS commerce_orders (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            order_ref VARCHAR(64) NOT NULL UNIQUE,
            order_number VARCHAR(64) NOT NULL,
            customer_name VARCHAR(150) NOT NULL DEFAULT 'Walk-in Customer',
            customer_email VARCHAR(150) NOT NULL DEFAULT '',
            customer_phone VARCHAR(50) NOT NULL DEFAULT '',
            order_type VARCHAR(40) NOT NULL DEFAULT 'pos',
            payment_method VARCHAR(80) NOT NULL DEFAULT 'Tunai',
            payment_status VARCHAR(30) NOT NULL DEFAULT 'Paid',
            order_status VARCHAR(30) NOT NULL DEFAULT 'Completed',
            subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
            discount DECIMAL(15,2) NOT NULL DEFAULT 0,
            tax DECIMAL(15,2) NOT NULL DEFAULT 0,
            grand_total DECIMAL(15,2) NOT NULL DEFAULT 0,
            items_json LONGTEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $db->query("
        CREATE TABLE IF NOT EXISTS commerce_customers (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            customer_ref VARCHAR(64) NOT NULL UNIQUE,
            name VARCHAR(150) NOT NULL,
            email VARCHAR(150) NOT NULL DEFAULT '',
            phone VARCHAR(50) NOT NULL DEFAULT '',
            tier VARCHAR(40) NOT NULL DEFAULT 'Bronze',
            loyalty_points INT NOT NULL DEFAULT 0,
            stamps_count INT NOT NULL DEFAULT 0,
            orders_count INT NOT NULL DEFAULT 0,
            total_spending DECIMAL(15,2) NOT NULL DEFAULT 0,
            last_order_date DATE NULL,
            join_date DATE NULL,
            birth_date DATE NULL,
            status VARCHAR(30) NOT NULL DEFAULT 'Active',
            address TEXT NULL,
            notes TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $db->query("
        CREATE TABLE IF NOT EXISTS commerce_promotions (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            promo_ref VARCHAR(64) NOT NULL UNIQUE,
            code VARCHAR(64) NOT NULL,
            promo_type VARCHAR(40) NOT NULL DEFAULT 'Percentage',
            promo_value DECIMAL(15,2) NOT NULL DEFAULT 0,
            min_spend DECIMAL(15,2) NOT NULL DEFAULT 0,
            usage_count INT NOT NULL DEFAULT 0,
            usage_limit INT NOT NULL DEFAULT 500,
            start_date DATE NULL,
            end_date DATE NULL,
            last_order_date DATE NULL,
            join_date DATE NULL,
            birth_date DATE NULL,
            status VARCHAR(30) NOT NULL DEFAULT 'Active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");

    $db->query("
        CREATE TABLE IF NOT EXISTS commerce_expenses (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            expense_ref VARCHAR(64) NOT NULL UNIQUE,
            name VARCHAR(200) NOT NULL,
            category VARCHAR(80) NOT NULL DEFAULT 'Operational',
            amount DECIMAL(15,2) NOT NULL DEFAULT 0,
            expense_date DATE NOT NULL,
            notes TEXT NULL,
            status VARCHAR(30) NOT NULL DEFAULT 'Approved',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");
}

ensureCommerceTables($db);

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$action = trim((string) ($_POST['action'] ?? ($_GET['action'] ?? '')));

if ($method === 'GET') {
    if ($action === 'orders_list') {
        $rows = [];
        $res = $db->query("SELECT * FROM commerce_orders ORDER BY id DESC LIMIT 200");
        while ($res && ($row = $res->fetch_assoc())) {
            $rows[] = $row;
        }
        commerceJson(true, 'OK', ['orders' => $rows]);
    }
    if ($action === 'customers_list') {
        $rows = [];
        $res = $db->query("SELECT * FROM commerce_customers ORDER BY id DESC LIMIT 200");
        while ($res && ($row = $res->fetch_assoc())) {
            $rows[] = $row;
        }
        commerceJson(true, 'OK', ['customers' => $rows]);
    }
    if ($action === 'promotions_list') {
        $rows = [];
        $res = $db->query("SELECT * FROM commerce_promotions ORDER BY id DESC LIMIT 200");
        while ($res && ($row = $res->fetch_assoc())) {
            $rows[] = $row;
        }
        commerceJson(true, 'OK', ['promotions' => $rows]);
    }
    if ($action === 'expenses_list') {
        $rows = [];
        $res = $db->query("SELECT * FROM commerce_expenses ORDER BY expense_date DESC, id DESC LIMIT 200");
        while ($res && ($row = $res->fetch_assoc())) {
            $rows[] = $row;
        }
        commerceJson(true, 'OK', ['expenses' => $rows]);
    }
    commerceJson(false, 'Action GET tidak dikenal.', [], 404);
}

if ($method !== 'POST') {
    commerceJson(false, 'Metode request tidak diizinkan.', [], 405);
}

$rawBody = file_get_contents('php://input');
$jsonBody = is_string($rawBody) && $rawBody !== '' ? json_decode($rawBody, true) : null;
$input = is_array($jsonBody) ? $jsonBody : $_POST;

$csrf = (string) ($input['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''));
if ($csrf === '' || !hash_equals($_SESSION['csrf_token'], $csrf)) {
    commerceJson(false, 'CSRF token tidak valid. Silakan refresh halaman.', [], 403);
}

$action = trim((string) ($input['action'] ?? $action));

/* =====================================================
   1. ORDERS
   ===================================================== */
if ($action === 'order_create') {
    $orderRef = substr(trim((string) ($input['orderRef'] ?? ('ORD-' . time()))), 0, 64);
    $orderNumber = substr(trim((string) ($input['orderNumber'] ?? $orderRef)), 0, 64);
    $customerName = substr(trim((string) ($input['customerName'] ?? 'Walk-in Customer')), 0, 150);
    $customerEmail = substr(trim((string) ($input['customerEmail'] ?? '')), 0, 150);
    $customerPhone = substr(trim((string) ($input['customerPhone'] ?? '')), 0, 50);
    $orderType = substr(trim((string) ($input['orderType'] ?? 'pos')), 0, 40);
    $paymentMethod = substr(trim((string) ($input['paymentMethod'] ?? 'Tunai')), 0, 80);
    $paymentStatus = substr(trim((string) ($input['paymentStatus'] ?? 'Paid')), 0, 30);
    $orderStatus = substr(trim((string) ($input['status'] ?? 'Completed')), 0, 30);
    $subtotal = (float) ($input['subtotal'] ?? 0);
    $discount = (float) ($input['discount'] ?? 0);
    $tax = (float) ($input['tax'] ?? 0);
    $grandTotal = (float) ($input['grandTotal'] ?? 0);
    $itemsJson = is_string($input['items'] ?? null)
        ? $input['items']
        : json_encode($input['items'] ?? [], JSON_UNESCAPED_UNICODE);

    $stmt = $db->prepare("
        INSERT INTO commerce_orders
        (order_ref, order_number, customer_name, customer_email, customer_phone, order_type, payment_method, payment_status, order_status, subtotal, discount, tax, grand_total, items_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            payment_method = VALUES(payment_method),
            payment_status = VALUES(payment_status),
            order_status = VALUES(order_status),
            grand_total = VALUES(grand_total)
    ");
    $stmt->bind_param(
        'sssssssssdddds',
        $orderRef, $orderNumber, $customerName, $customerEmail, $customerPhone,
        $orderType, $paymentMethod, $paymentStatus, $orderStatus,
        $subtotal, $discount, $tax, $grandTotal, $itemsJson
    );
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Order #' . $orderNumber . ' berhasil disimpan ke database.');
}

if ($action === 'order_update_status') {
    $orderRef = substr(trim((string) ($input['orderRef'] ?? '')), 0, 64);
    $orderStatus = substr(trim((string) ($input['status'] ?? 'Processing')), 0, 30);
    $paymentStatus = substr(trim((string) ($input['paymentStatus'] ?? 'Paid')), 0, 30);
    if ($orderRef === '') {
        commerceJson(false, 'ID order tidak valid.', [], 400);
    }

    $stmt = $db->prepare("UPDATE commerce_orders SET order_status = ?, payment_status = ? WHERE order_ref = ? OR order_number = ?");
    $stmt->bind_param('ssss', $orderStatus, $paymentStatus, $orderRef, $orderRef);
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Status order berhasil diperbarui di database.');
}

/* =====================================================
   2. CUSTOMERS & LOYALTY
   ===================================================== */
if ($action === 'customer_save') {
    $custRef = substr(trim((string) ($input['customerRef'] ?? ('cust-' . time()))), 0, 64);
    $name = substr(trim((string) ($input['name'] ?? '')), 0, 150);
    if ($name === '') {
        commerceJson(false, 'Nama pelanggan wajib diisi.', [], 400);
    }
    $email = substr(trim((string) ($input['email'] ?? '')), 0, 150);
    $phone = substr(trim((string) ($input['phone'] ?? '')), 0, 50);
    $tier = substr(trim((string) ($input['tier'] ?? 'Bronze')), 0, 40);
    $points = (int) ($input['loyaltyPoints'] ?? 0);
    $stamps = (int) ($input['stampsCount'] ?? 0);
    $ordersCount = (int) ($input['ordersCount'] ?? 0);
    $totalSpending = (float) ($input['totalSpending'] ?? 0);
    $status = substr(trim((string) ($input['status'] ?? 'Active')), 0, 30);
    $birthDate = trim((string) ($input['birthDate'] ?? ($input['birth_date'] ?? '')));
    $birthDateVal = preg_match('/^\d{4}-\d{2}-\d{2}$/', $birthDate) ? $birthDate : null;
    $joinDateVal = date('Y-m-d');
    $address = (string) ($input['address'] ?? '');
    $notes = (string) ($input['notes'] ?? '');

    $colCheck = $db->query("SHOW COLUMNS FROM commerce_customers LIKE 'birth_date'");
    if ($colCheck && $colCheck->num_rows === 0) {
        @$db->query("ALTER TABLE commerce_customers ADD COLUMN birth_date DATE NULL AFTER status");
    }

    $stmt = $db->prepare("
        INSERT INTO commerce_customers
        (customer_ref, name, email, phone, tier, loyalty_points, stamps_count, orders_count, total_spending, join_date, birth_date, status, address, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            email = VALUES(email),
            phone = VALUES(phone),
            tier = VALUES(tier),
            birth_date = COALESCE(VALUES(birth_date), birth_date),
            status = VALUES(status),
            address = VALUES(address),
            notes = VALUES(notes)
    ");
    $stmt->bind_param(
        'sssssiiidsssss',
        $custRef, $name, $email, $phone, $tier,
        $points, $stamps, $ordersCount, $totalSpending, $joinDateVal, $birthDateVal, $status, $address, $notes
    );
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Data pelanggan ' . $name . ' berhasil disimpan ke database.');
}

if ($action === 'customer_adjust_points') {
    $custRef = substr(trim((string) ($input['customerRef'] ?? '')), 0, 64);
    $delta = (int) ($input['delta'] ?? 0);
    if ($custRef === '') {
        commerceJson(false, 'ID pelanggan tidak valid.', [], 400);
    }

    $stmt = $db->prepare("UPDATE commerce_customers SET loyalty_points = GREATEST(0, loyalty_points + ?) WHERE customer_ref = ?");
    $stmt->bind_param('is', $delta, $custRef);
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Poin loyalty pelanggan diperbarui di database.');
}

/* =====================================================
   3. PROMOTIONS
   ===================================================== */
if ($action === 'promotion_save') {
    $promoRef = substr(trim((string) ($input['promoRef'] ?? ('promo-' . time()))), 0, 64);
    $code = strtoupper(substr(trim((string) ($input['code'] ?? '')), 0, 64));
    if ($code === '') {
        commerceJson(false, 'Kode promo wajib diisi.', [], 400);
    }
    $type = substr(trim((string) ($input['type'] ?? 'Percentage')), 0, 40);
    $value = (float) ($input['value'] ?? 0);
    $minSpend = (float) ($input['minSpend'] ?? 0);
    $usageLimit = (int) ($input['usageLimit'] ?? 500);
    $startDate = substr(trim((string) ($input['startDate'] ?? date('Y-m-d'))), 0, 10);
    $endDate = substr(trim((string) ($input['endDate'] ?? date('Y-m-d', strtotime('+90 days')))), 0, 10);
    $status = substr(trim((string) ($input['status'] ?? 'Active')), 0, 30);

    $stmt = $db->prepare("
        INSERT INTO commerce_promotions
        (promo_ref, code, promo_type, promo_value, min_spend, usage_limit, start_date, end_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            code = VALUES(code),
            promo_type = VALUES(promo_type),
            promo_value = VALUES(promo_value),
            min_spend = VALUES(min_spend),
            status = VALUES(status)
    ");
    $stmt->bind_param('sssddisss', $promoRef, $code, $type, $value, $minSpend, $usageLimit, $startDate, $endDate, $status);
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Kupon promo ' . $code . ' berhasil disimpan ke database.');
}

if ($action === 'promotion_delete') {
    $promoRef = substr(trim((string) ($input['promoRef'] ?? '')), 0, 64);
    if ($promoRef === '') {
        commerceJson(false, 'ID promo tidak valid.', [], 400);
    }
    $stmt = $db->prepare("DELETE FROM commerce_promotions WHERE promo_ref = ?");
    $stmt->bind_param('s', $promoRef);
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Kupon promo berhasil dihapus dari database.');
}

/* =====================================================
   4. EXPENSES
   ===================================================== */
if ($action === 'expense_save') {
    $expRef = substr(trim((string) ($input['expenseRef'] ?? ('exp-' . time()))), 0, 64);
    $name = substr(trim((string) ($input['name'] ?? '')), 0, 200);
    if ($name === '') {
        commerceJson(false, 'Deskripsi pengeluaran wajib diisi.', [], 400);
    }
    $category = substr(trim((string) ($input['category'] ?? 'Operational')), 0, 80);
    $amount = (float) ($input['amount'] ?? 0);
    $date = substr(trim((string) ($input['date'] ?? date('Y-m-d'))), 0, 10);
    $notes = (string) ($input['notes'] ?? '');
    $status = substr(trim((string) ($input['status'] ?? 'Approved')), 0, 30);

    $stmt = $db->prepare("
        INSERT INTO commerce_expenses
        (expense_ref, name, category, amount, expense_date, notes, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            category = VALUES(category),
            amount = VALUES(amount),
            expense_date = VALUES(expense_date),
            notes = VALUES(notes),
            status = VALUES(status)
    ");
    $stmt->bind_param('sssdsss', $expRef, $name, $category, $amount, $date, $notes, $status);
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Pengeluaran "' . $name . '" berhasil disimpan ke database.');
}

if ($action === 'expense_delete') {
    $expRef = substr(trim((string) ($input['expenseRef'] ?? '')), 0, 64);
    if ($expRef === '') {
        commerceJson(false, 'ID pengeluaran tidak valid.', [], 400);
    }
    $stmt = $db->prepare("DELETE FROM commerce_expenses WHERE expense_ref = ?");
    $stmt->bind_param('s', $expRef);
    $stmt->execute();
    $stmt->close();

    commerceJson(true, 'Data pengeluaran berhasil dihapus dari database.');
}

commerceJson(false, 'Action POST tidak dikenal.', [], 404);
