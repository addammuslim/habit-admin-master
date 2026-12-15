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

function posJson(bool $success, string $message, array $extra = [], int $statusCode = 200): void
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
    error_log('pos-actions error: ' . $exception->getMessage());
    posJson(false, 'Kesalahan server POS: ' . $exception->getMessage(), [], 500);
});

function posTableExists(mysqli $db, string $tableName): bool
{
    $safe = $db->real_escape_string($tableName);
    $res = $db->query("SHOW TABLES LIKE '{$safe}'");
    return $res && $res->num_rows > 0;
}

function posFetchProducts(mysqli $db): array
{
    if (!posTableExists($db, 'products')) {
        return [];
    }

    $hasCategories = posTableExists($db, 'categories');
    $sql = $hasCategories
        ? "SELECT p.*, COALESCE(c.name, CONCAT('Kategori #', p.category_id), 'Umum') AS category_name
           FROM products p
           LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'active'
           ORDER BY p.id DESC"
        : "SELECT p.*, IF(p.category_id IS NOT NULL AND p.category_id != '', CONCAT('Kategori #', p.category_id), 'Umum') AS category_name
           FROM products p
           WHERE p.status = 'active'
           ORDER BY p.id DESC";

    $rows = [];
    $res = $db->query($sql);
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $img = !empty($row['image']) ? $row['image'] : 'assets/images/skincare_serum.jpg';
            $rows[] = [
                'id'                => (string) $row['id'],
                'dbId'              => (int) $row['id'],
                'sku'               => (string) ($row['sku'] ?? ''),
                'name'              => (string) ($row['name'] ?? ''),
                'category'          => (string) ($row['category_name'] ?? 'Umum'),
                'price'             => (float) ($row['selling_price'] ?? 0),
                'costPrice'         => (float) ($row['purchase_price'] ?? 0),
                'stock'             => (int) ($row['stock'] ?? 0),
                'lowStockThreshold' => (int) ($row['min_stock'] ?? 5),
                'unit'              => (string) ($row['unit'] ?? 'pcs'),
                'status'            => ((int) ($row['stock'] ?? 0) <= 0)
                    ? 'Out of Stock'
                    : (((int) ($row['stock'] ?? 0) <= (int) ($row['min_stock'] ?? 5)) ? 'Low Stock' : 'In Stock'),
                'image'             => $img,
            ];
        }
    }
    return $rows;
}

function posFetchCustomers(mysqli $db): array
{
    if (!posTableExists($db, 'commerce_customers')) {
        return [];
    }
    $claimsMap = [];
    if (posTableExists($db, 'loyalty_milestone_claims')) {
        $cRes = $db->query("SELECT customer_ref, slot_number FROM loyalty_milestone_claims");
        while ($cRes && ($cr = $cRes->fetch_assoc())) {
            $cref = (string) $cr['customer_ref'];
            if (!isset($claimsMap[$cref])) $claimsMap[$cref] = [];
            $claimsMap[$cref][] = (int) $cr['slot_number'];
        }
    }

    $historyMap = [];
    if (posTableExists($db, 'loyalty_stamp_history')) {
        $hRes = $db->query("SELECT customer_ref, order_number, slot_number, cycle_number, stamp_date, created_at FROM loyalty_stamp_history ORDER BY id ASC");
        while ($hRes && ($hr = $hRes->fetch_assoc())) {
            $href = (string) $hr['customer_ref'];
            if (!isset($historyMap[$href])) $historyMap[$href] = [];
            $historyMap[$href][] = [
                'slot'        => (int) $hr['slot_number'],
                'cycle'       => (int) $hr['cycle_number'],
                'orderNumber' => (string) $hr['order_number'],
                'stampDate'   => (string) ($hr['stamp_date'] ?? ''),
                'date'        => (string) ($hr['stamp_date'] ?: substr((string) $hr['created_at'], 0, 10)),
            ];
        }
    }

    $rows = [];
    $res = $db->query("SELECT * FROM commerce_customers ORDER BY id DESC LIMIT 200");
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $ref = (string) $row['customer_ref'];
            $rows[] = [
                'id'                => $ref,
                'name'              => (string) $row['name'],
                'email'             => (string) ($row['email'] ?? ''),
                'phone'             => (string) ($row['phone'] ?? ''),
                'avatar'            => (string) (!empty($row['avatar']) ? $row['avatar'] : 'assets/images/admin_avatar.jpg'),
                'tier'              => (string) ($row['tier'] ?? 'Bronze'),
                'loyaltyPoints'     => (int) ($row['loyalty_points'] ?? 0),
                'stampsCount'       => (int) ($row['stamps_count'] ?? 0),
                'lastStampDate'     => (string) ($row['last_stamp_date'] ?? ''),
                'stampHistory'      => $historyMap[$ref] ?? [],
                'claimedMilestones' => $claimsMap[$ref] ?? [],
                'ordersCount'       => (int) ($row['orders_count'] ?? 0),
                'totalSpending'     => (float) ($row['total_spending'] ?? 0),
                'lastOrderDate'     => (string) ($row['last_order_date'] ?? ''),
                'joinDate'          => (string) ($row['join_date'] ?? ''),
                'birthDate'         => (string) ($row['birth_date'] ?? ''),
                'status'            => (string) ($row['status'] ?? 'Active'),
                'address'           => (string) ($row['address'] ?? ''),
                'notes'             => (string) ($row['notes'] ?? ''),
            ];
        }
    }
    return $rows;
}

function posFetchHeldOrders(mysqli $db): array
{
    if (!posTableExists($db, 'pos_held_orders')) {
        return [];
    }
    $rows = [];
    $res = $db->query("SELECT * FROM pos_held_orders ORDER BY id DESC LIMIT 100");
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $items = json_decode((string) ($row['items_json'] ?? '[]'), true);
            $rows[] = [
                'id'            => (string) $row['hold_ref'],
                'orderNumber'   => (string) $row['order_number'],
                'customerId'    => $row['customer_ref'] ?: null,
                'customerName'  => (string) $row['customer_name'],
                'customerPhone' => (string) ($row['customer_phone'] ?? ''),
                'orderType'     => (string) ($row['order_type'] ?? 'dine-in'),
                'tableNumber'   => (string) ($row['table_number'] ?? ''),
                'subtotal'      => (float) ($row['subtotal'] ?? 0),
                'discount'      => (float) ($row['discount'] ?? 0),
                'tax'           => (float) ($row['tax'] ?? 0),
                'total'         => (float) ($row['total'] ?? 0),
                'timestamp'     => date('H:i', strtotime((string) ($row['created_at'] ?? 'now'))),
                'items'         => is_array($items) ? $items : [],
            ];
        }
    }
    return $rows;
}

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$action = trim((string) ($_GET['action'] ?? ($_POST['action'] ?? 'bootstrap')));

if ($method === 'GET') {
    if ($action === 'bootstrap' || $action === 'products') {
        $products = posFetchProducts($db);
        $customers = posFetchCustomers($db);
        $heldOrders = posFetchHeldOrders($db);

        $tiers = [];
        if (posTableExists($db, 'loyalty_tiers')) {
            $res = $db->query("SELECT * FROM loyalty_tiers ORDER BY sort_order ASC, min_points ASC");
            while ($res && ($r = $res->fetch_assoc())) {
                $tiers[] = [
                    'name'       => $r['name'],
                    'minPoints'  => (int) $r['min_points'],
                    'multiplier' => (float) $r['multiplier'],
                    'badgeColor' => $r['badge_color'],
                    'badgeBg'    => $r['badge_bg'],
                    'perks'      => $r['perks'],
                ];
            }
        }

        $rewards = [];
        if (posTableExists($db, 'loyalty_rewards')) {
            $res = $db->query("SELECT * FROM loyalty_rewards WHERE status = 'Active' ORDER BY cost_points ASC");
            while ($res && ($r = $res->fetch_assoc())) {
                $rewards[] = [
                    'id'     => $r['reward_ref'],
                    'title'  => $r['title'],
                    'points' => (int) $r['cost_points'],
                    'type'   => $r['reward_type'],
                    'value'  => (float) $r['reward_value'],
                    'stock'  => (int) $r['stock'],
                ];
            }
        }

        $loyaltyV2 = null;
        if (posTableExists($db, 'loyalty_v2_milestones')) {
            $cfgRow = posTableExists($db, 'loyalty_v2_settings')
                ? ($db->query("SELECT card_title, total_slots FROM loyalty_v2_settings WHERE id = 1 LIMIT 1")->fetch_assoc() ?: null)
                : null;
            $msList = [];
            $msRes = $db->query("SELECT slot_number, reward, reward_category, discount_type, discount_value, product_options_json, note, image FROM loyalty_v2_milestones ORDER BY slot_number ASC");
            while ($msRes && ($mr = $msRes->fetch_assoc())) {
                $pOpts = json_decode((string) ($mr['product_options_json'] ?? '[]'), true);
                $msList[] = [
                    'slot'           => (int) $mr['slot_number'],
                    'reward'         => (string) $mr['reward'],
                    'category'       => (string) ($mr['reward_category'] ?? 'other'),
                    'discountType'   => (string) ($mr['discount_type'] ?? 'fixed'),
                    'discountValue'  => (float) ($mr['discount_value'] ?? 0),
                    'productOptions' => is_array($pOpts) ? $pOpts : [],
                    'note'           => (string) ($mr['note'] ?? ''),
                    'image'          => (string) ($mr['image'] ?? ''),
                ];
            }
            $loyaltyV2 = [
                'cardTitle'  => $cfgRow ? (string) $cfgRow['card_title'] : 'Loyalty Stamp Calendar (30 Kotak)',
                'totalSlots' => $cfgRow ? (int) $cfgRow['total_slots'] : 30,
                'milestones' => $msList,
            ];
        }

        posJson(true, 'OK', [
            'products'       => $products,
            'customers'      => $customers,
            'heldOrders'     => $heldOrders,
            'loyaltyTiers'   => $tiers,
            'loyaltyRewards' => $rewards,
            'loyaltyV2'      => $loyaltyV2,
        ]);
    }
    if ($action === 'get_order') {
        $code = trim((string) ($_GET['code'] ?? ''));
        if ($code === '') {
            posJson(false, 'Kode order kosong.', [], 400);
        }
        if (!posTableExists($db, 'commerce_orders')) {
            posJson(false, 'Tabel commerce_orders belum tersedia.', [], 404);
        }
        $stmt = $db->prepare("SELECT * FROM commerce_orders WHERE order_number = ? OR order_ref = ? LIMIT 1");
        $stmt->bind_param('ss', $code, $code);
        $stmt->execute();
        $res = $stmt->get_result();
        $row = $res ? $res->fetch_assoc() : null;
        $stmt->close();

        if (!$row) {
            posJson(false, 'Order "' . $code . '" tidak ditemukan.', [], 404);
        }

        $items = json_decode((string) ($row['items_json'] ?? '[]'), true);
        if (!is_array($items) || count($items) === 0) {
            $items = [];
            if (posTableExists($db, 'commerce_order_items')) {
                $oiStmt = $db->prepare("SELECT * FROM commerce_order_items WHERE order_id = ? OR order_ref = ?");
                $oid = (int) $row['id'];
                $oref = (string) $row['order_ref'];
                $oiStmt->bind_param('is', $oid, $oref);
                $oiStmt->execute();
                $oiRes = $oiStmt->get_result();
                while ($oiRes && ($ir = $oiRes->fetch_assoc())) {
                    $items[] = [
                        'productId' => $ir['product_id'] ? (string) $ir['product_id'] : '',
                        'sku'       => (string) ($ir['sku'] ?? ''),
                        'name'      => (string) $ir['product_name'],
                        'price'     => (float) $ir['price'],
                        'quantity'  => (int) $ir['quantity'],
                        'notes'     => (string) ($ir['notes'] ?? ''),
                    ];
                }
                $oiStmt->close();
            }
        }

        posJson(true, 'Order ditemukan.', [
            'order' => [
                'id'            => (string) $row['order_ref'],
                'orderNumber'   => (string) $row['order_number'],
                'customerRef'   => $row['customer_ref'] ?: null,
                'customerName'  => (string) $row['customer_name'],
                'customerEmail' => (string) ($row['customer_email'] ?? ''),
                'customerPhone' => (string) ($row['customer_phone'] ?? ''),
                'orderType'     => (string) ($row['order_type'] ?? 'pos'),
                'tableNumber'   => (string) ($row['table_number'] ?? ''),
                'paymentMethod' => (string) ($row['payment_method'] ?? 'Tunai'),
                'paymentStatus' => (string) ($row['payment_status'] ?? 'Unpaid'),
                'status'        => (string) ($row['order_status'] ?? 'Pending'),
                'subtotal'      => (float) ($row['subtotal'] ?? 0),
                'discount'      => (float) ($row['discount'] ?? 0),
                'tax'           => (float) ($row['tax'] ?? 0),
                'grandTotal'    => (float) ($row['grand_total'] ?? 0),
                'items'         => $items,
            ],
        ]);
    }
    posJson(false, 'Action GET POS tidak dikenal.', [], 404);
}

if ($method !== 'POST') {
    posJson(false, 'Metode request tidak diizinkan.', [], 405);
}

$rawBody = file_get_contents('php://input');
$jsonBody = is_string($rawBody) && $rawBody !== '' ? json_decode($rawBody, true) : null;
$input = is_array($jsonBody) ? $jsonBody : $_POST;

$csrf = (string) ($input['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''));
if ($csrf === '' || !hash_equals($_SESSION['csrf_token'], $csrf)) {
    posJson(false, 'CSRF token tidak valid. Silakan refresh halaman.', [], 403);
}

$action = trim((string) ($input['action'] ?? $action));

/* =====================================================
   CHECKOUT POS (Order + Order Items + Potong Stok + Loyalty)
   ===================================================== */
if ($action === 'pos_checkout') {
    $orderRef = substr(trim((string) ($input['orderRef'] ?? ('POS-' . time()))), 0, 64);
    $orderNumber = substr(trim((string) ($input['orderNumber'] ?? $orderRef)), 0, 64);
    $customerRef = $input['customerRef'] ? substr(trim((string) $input['customerRef']), 0, 64) : null;
    $customerName = substr(trim((string) ($input['customerName'] ?? 'Pelanggan Umum')), 0, 150);
    $customerEmail = substr(trim((string) ($input['customerEmail'] ?? '')), 0, 150);
    $customerPhone = substr(trim((string) ($input['customerPhone'] ?? '')), 0, 50);
    $orderType = substr(trim((string) ($input['orderType'] ?? 'dine-in')), 0, 40);
    $tableNumber = substr(trim((string) ($input['tableNumber'] ?? '')), 0, 40);
    $paymentMethod = substr(trim((string) ($input['paymentMethod'] ?? 'Tunai (Cash)')), 0, 80);
    $paymentStatus = substr(trim((string) ($input['paymentStatus'] ?? 'Paid')), 0, 30);
    $orderStatus = substr(trim((string) ($input['status'] ?? 'Completed')), 0, 30);
    $subtotal = (float) ($input['subtotal'] ?? 0);
    $discount = (float) ($input['discount'] ?? 0);
    $tax = (float) ($input['tax'] ?? 0);
    $grandTotal = (float) ($input['grandTotal'] ?? 0);
    $cashReceived = (float) ($input['cashReceived'] ?? $grandTotal);
    $changeAmount = (float) ($input['changeAmount'] ?? 0);
    $pointsEarned = (int) ($input['pointsEarned'] ?? 0);
    $pointsRedeemed = (int) ($input['pointsRedeemed'] ?? 0);
    $promoCode = substr(trim((string) ($input['promoCode'] ?? '')), 0, 64);
    $items = is_array($input['items'] ?? null) ? $input['items'] : [];
    $itemsJson = json_encode($items, JSON_UNESCAPED_UNICODE);

    $db->begin_transaction();
    try {
        if (posTableExists($db, 'commerce_orders')) {
            $stmt = $db->prepare("
                INSERT INTO commerce_orders
                (order_ref, order_number, customer_ref, customer_name, customer_email, customer_phone, order_type, table_number, payment_method, payment_status, order_status, subtotal, discount, tax, grand_total, cash_received, change_amount, points_earned, points_redeemed, promo_code, items_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    payment_method = VALUES(payment_method),
                    payment_status = VALUES(payment_status),
                    order_status = VALUES(order_status),
                    grand_total = VALUES(grand_total)
            ");
            $stmt->bind_param(
                'sssssssssssddddddiiss',
                $orderRef, $orderNumber, $customerRef, $customerName, $customerEmail, $customerPhone,
                $orderType, $tableNumber, $paymentMethod, $paymentStatus, $orderStatus,
                $subtotal, $discount, $tax, $grandTotal, $cashReceived, $changeAmount,
                $pointsEarned, $pointsRedeemed, $promoCode, $itemsJson
            );
            $stmt->execute();
            $orderId = (int) $db->insert_id;
            $stmt->close();

            if ($orderId > 0 && posTableExists($db, 'commerce_order_items')) {
                $oiStmt = $db->prepare("
                    INSERT INTO commerce_order_items
                    (order_id, order_ref, product_id, sku, product_name, price, quantity, subtotal, notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                foreach ($items as $it) {
                    $pid = isset($it['productId']) && is_numeric($it['productId']) ? (int) $it['productId'] : null;
                    $sku = substr((string) ($it['sku'] ?? ''), 0, 80);
                    $pname = substr((string) ($it['name'] ?? 'Produk'), 0, 200);
                    $price = (float) ($it['price'] ?? 0);
                    $qty = max(1, (int) ($it['quantity'] ?? 1));
                    $lineTotal = $price * $qty;
                    $notes = substr((string) ($it['notes'] ?? ''), 0, 255);
                    $oiStmt->bind_param('isissdids', $orderId, $orderRef, $pid, $sku, $pname, $price, $qty, $lineTotal, $notes);
                    $oiStmt->execute();
                }
                $oiStmt->close();
            }
        }

        // Potong stok di tabel products jika transaksi Paid
        if ($paymentStatus === 'Paid' && posTableExists($db, 'products')) {
            $stkStmt = $db->prepare("UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ? OR sku = ?");
            foreach ($items as $it) {
                $pid = isset($it['productId']) && is_numeric($it['productId']) ? (int) $it['productId'] : 0;
                $sku = (string) ($it['sku'] ?? '');
                $qty = max(1, (int) ($it['quantity'] ?? 1));
                $stkStmt->bind_param('iis', $qty, $pid, $sku);
                $stkStmt->execute();
            }
            $stkStmt->close();
        }

        // Update customer spending, points & loyalty stamp (1 stamp per hari per member, hanya saat transaksi sukses/Paid)
        $isPaidCompleted = ($paymentStatus === 'Paid' && $orderStatus === 'Completed');
        if ($customerRef && $isPaidCompleted && posTableExists($db, 'commerce_customers')) {
            $colCheck = $db->query("SHOW COLUMNS FROM commerce_customers LIKE 'last_stamp_date'");
            if ($colCheck && $colCheck->num_rows === 0) {
                @$db->query("ALTER TABLE commerce_customers ADD COLUMN last_stamp_date DATE NULL AFTER stamps_count");
            }

            $today = date('Y-m-d');
            $alreadyStampedToday = false;

            $chkCust = $db->prepare("SELECT last_stamp_date FROM commerce_customers WHERE customer_ref = ? LIMIT 1");
            $chkCust->bind_param('s', $customerRef);
            $chkCust->execute();
            $chkRes = $chkCust->get_result();
            if ($chkRow = ($chkRes ? $chkRes->fetch_assoc() : null)) {
                if (($chkRow['last_stamp_date'] ?? '') === $today) {
                    $alreadyStampedToday = true;
                }
            }
            $chkCust->close();

            if (!$alreadyStampedToday && posTableExists($db, 'loyalty_stamp_history')) {
                $shCol = $db->query("SHOW COLUMNS FROM loyalty_stamp_history LIKE 'stamp_date'");
                if ($shCol && $shCol->num_rows === 0) {
                    @$db->query("ALTER TABLE loyalty_stamp_history ADD COLUMN stamp_date DATE NULL AFTER cycle_number");
                }
                $chkHist = $db->prepare("SELECT id FROM loyalty_stamp_history WHERE customer_ref = ? AND stamp_date = ? LIMIT 1");
                $chkHist->bind_param('ss', $customerRef, $today);
                $chkHist->execute();
                if ($chkHist->get_result()->num_rows > 0) {
                    $alreadyStampedToday = true;
                }
                $chkHist->close();
            }

            $stampIncrement = $alreadyStampedToday ? 0 : 1;
            $cStmt = $db->prepare("
                UPDATE commerce_customers
                SET orders_count = orders_count + 1,
                    total_spending = total_spending + ?,
                    loyalty_points = GREATEST(0, loyalty_points - ? + ?),
                    stamps_count = stamps_count + ?,
                    last_stamp_date = IF(? > 0, ?, last_stamp_date),
                    last_order_date = CURDATE()
                WHERE customer_ref = ?
            ");
            $cStmt->bind_param('diiiiss', $grandTotal, $pointsRedeemed, $pointsEarned, $stampIncrement, $stampIncrement, $today, $customerRef);
            $cStmt->execute();
            $cStmt->close();

            if (!$alreadyStampedToday && posTableExists($db, 'loyalty_stamp_history')) {
                $slotNum = max(1, (int) ($input['stampSlot'] ?? 1));
                $cycleNum = max(1, (int) ($input['stampCycle'] ?? 1));
                $shStmt = $db->prepare("
                    INSERT IGNORE INTO loyalty_stamp_history (customer_ref, order_number, slot_number, cycle_number, stamp_date)
                    VALUES (?, ?, ?, ?, ?)
                ");
                $shStmt->bind_param('ssiis', $customerRef, $orderNumber, $slotNum, $cycleNum, $today);
                $shStmt->execute();
                $shStmt->close();
            }

            // Catat klaim hadiah milestone yang otomatis di-include pada order POS ini
            $claimedSlots = is_array($input['claimedSlots'] ?? null) ? $input['claimedSlots'] : [];
            if (count($claimedSlots) > 0 && posTableExists($db, 'loyalty_milestone_claims')) {
                $clStmt = $db->prepare("INSERT IGNORE INTO loyalty_milestone_claims (customer_ref, slot_number, order_number) VALUES (?, ?, ?)");
                foreach ($claimedSlots as $cSlot) {
                    $sNum = (int) $cSlot;
                    if ($sNum > 0) {
                        $clStmt->bind_param('sis', $customerRef, $sNum, $orderNumber);
                        $clStmt->execute();
                    }
                }
                $clStmt->close();
            }
        }

        $db->commit();
        posJson(true, 'Transaksi POS #' . $orderNumber . ' berhasil disimpan ke database.');
    } catch (Throwable $e) {
        $db->rollback();
        throw $e;
    }
}

/* =====================================================
   HOLD BILL & RECALL
   ===================================================== */
if ($action === 'hold_create') {
    if (!posTableExists($db, 'pos_held_orders')) {
        posJson(false, 'Tabel pos_held_orders belum diimport di phpMyAdmin.', [], 400);
    }
    $holdRef = substr(trim((string) ($input['holdRef'] ?? ('hold-' . time()))), 0, 64);
    $orderNumber = substr(trim((string) ($input['orderNumber'] ?? ('POS-HLD-' . rand(100, 999)))), 0, 64);
    $customerRef = $input['customerRef'] ? substr(trim((string) $input['customerRef']), 0, 64) : null;
    $customerName = substr(trim((string) ($input['customerName'] ?? 'Pelanggan Umum')), 0, 150);
    $customerPhone = substr(trim((string) ($input['customerPhone'] ?? '')), 0, 50);
    $orderType = substr(trim((string) ($input['orderType'] ?? 'dine-in')), 0, 40);
    $tableNumber = substr(trim((string) ($input['tableNumber'] ?? '')), 0, 40);
    $subtotal = (float) ($input['subtotal'] ?? 0);
    $discount = (float) ($input['discount'] ?? 0);
    $tax = (float) ($input['tax'] ?? 0);
    $total = (float) ($input['total'] ?? 0);
    $itemsJson = json_encode($input['items'] ?? [], JSON_UNESCAPED_UNICODE);

    $stmt = $db->prepare("
        INSERT INTO pos_held_orders
        (hold_ref, order_number, customer_ref, customer_name, customer_phone, order_type, table_number, subtotal, discount, tax, total, items_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            items_json = VALUES(items_json),
            total = VALUES(total)
    ");
    $stmt->bind_param(
        'sssssssdddds',
        $holdRef, $orderNumber, $customerRef, $customerName, $customerPhone,
        $orderType, $tableNumber, $subtotal, $discount, $tax, $total, $itemsJson
    );
    $stmt->execute();
    $stmt->close();

    posJson(true, 'Bill tersimpan ke database (' . $orderNumber . ').');
}

if ($action === 'hold_delete') {
    if (!posTableExists($db, 'pos_held_orders')) {
        posJson(true, 'OK');
    }
    $holdRef = substr(trim((string) ($input['holdRef'] ?? '')), 0, 64);
    if ($holdRef !== '') {
        $stmt = $db->prepare("DELETE FROM pos_held_orders WHERE hold_ref = ?");
        $stmt->bind_param('s', $holdRef);
        $stmt->execute();
        $stmt->close();
    }
    posJson(true, 'Bill pending dihapus dari database.');
}

posJson(false, 'Action POST POS tidak dikenal.', [], 404);
