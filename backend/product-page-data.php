<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/session-check.php';

$db = $conn ?? $koneksi ?? null;
if (!$db || !($db instanceof mysqli)) {
    exit('Koneksi database tidak ditemukan. Periksa config.php.');
}
if (empty($_SESSION['product_csrf'])) {
    $_SESSION['product_csrf'] = bin2hex(random_bytes(32));
}
$csrf = $_SESSION['product_csrf'];

function productEscape($value)
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

$products = [];
$result = $db->query("SELECT p.*, (SELECT COUNT(*) FROM product_images pi WHERE pi.product_id = p.id) AS image_count FROM products p ORDER BY p.id DESC");
while ($row = $result->fetch_assoc()) {
    $row['gallery'] = [];
    $imageStmt = $db->prepare("SELECT id, image, is_primary FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC, id ASC");
    $imageStmt->bind_param('i', $row['id']);
    $imageStmt->execute();
    $imagesResult = $imageStmt->get_result();
    while ($image = $imagesResult->fetch_assoc()) $row['gallery'][] = $image;
    $imageStmt->close();
    $products[] = $row;
}
$totalProducts = count($products);
$activeProducts = 0;
$inactiveProducts = 0;
$totalStock = 0;
foreach ($products as $product) {
    if ($product['status'] === 'active') $activeProducts++;
    else $inactiveProducts++;
    $totalStock += (int)$product['stock'];
}
