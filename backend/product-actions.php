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
    exit('Koneksi database tidak ditemukan.');
}

if (empty($_SESSION['product_csrf'])) {
    $_SESSION['product_csrf'] = bin2hex(random_bytes(32));
}

$uploadDir = dirname(__DIR__) . '/uploads/products/';
$uploadUrl = 'uploads/products/';
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0775, true);
}

function productJson($success, $message, $extra = [])
{
    while (ob_get_level() > 0) ob_end_clean();
    if (!headers_sent()) header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array_merge(['success' => $success, 'message' => $message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

function productEscape($value)
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

// Semua exception yang tidak tertangani tetap dikembalikan sebagai JSON
// agar fetch() tidak menerima halaman error HTML.
set_exception_handler(function ($exception) {
    productJson(false, 'Kesalahan server: ' . $exception->getMessage());
});

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    productJson(false, 'Metode request tidak diizinkan.');
}
if (!hash_equals($_SESSION['product_csrf'] ?? '', $_POST['csrf_token'] ?? '')) {
    productJson(false, 'CSRF token tidak valid. Silakan refresh halaman.');
}

$action = $_POST['action'] ?? '';

/* =====================================================
   QUICK UPDATE STATUS
===================================================== */

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'update_status') {
    if (!hash_equals($_SESSION['product_csrf'], $_POST['csrf_token'] ?? '')) {
        productJson(false, 'CSRF token tidak valid. Silakan refresh halaman.');
    }

    $productId = (int)($_POST['id'] ?? 0);
    $newStatus = $_POST['status'] ?? '';

    if ($productId <= 0 || !in_array($newStatus, ['active', 'inactive'], true)) {
        productJson(false, 'Data status produk tidak valid.');
    }

    $statusStmt = $db->prepare("UPDATE products SET status = ? WHERE id = ?");
    $statusStmt->bind_param('si', $newStatus, $productId);
    $statusStmt->execute();
    $affected = $statusStmt->affected_rows;
    $statusStmt->close();

    // affected_rows = 0 juga bisa berarti status sudah sama; pastikan produknya ada.
    $existsStmt = $db->prepare("SELECT id FROM products WHERE id = ? LIMIT 1");
    $existsStmt->bind_param('i', $productId);
    $existsStmt->execute();
    $exists = $existsStmt->get_result()->num_rows > 0;
    $existsStmt->close();

    if (!$exists) {
        productJson(false, 'Produk tidak ditemukan.');
    }

    productJson(true, 'Status produk berhasil diperbarui.', ['status' => $newStatus]);
}

/* =====================================================
   SAVE PRODUCT
===================================================== */

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'save') {

    if (!hash_equals($_SESSION['product_csrf'], $_POST['csrf_token'] ?? '')) {
        productJson(false, 'CSRF token tidak valid. Silakan refresh halaman.');
    }

    $id = (int)($_POST['id'] ?? 0);
    $sku = trim($_POST['sku'] ?? '');
    $name = trim($_POST['name'] ?? '');
    $categoryRaw = trim($_POST['category_id'] ?? '');
    $categoryId = $categoryRaw === '' ? null : (int)$categoryRaw;
    $description = trim($_POST['description'] ?? '');

    $purchasePrice = (float)($_POST['purchase_price'] ?? 0);
    $sellingPrice = (float)($_POST['selling_price'] ?? 0);
    $stock = (int)($_POST['stock'] ?? 0);
    $minStock = (int)($_POST['min_stock'] ?? 5);

    $unit = trim($_POST['unit'] ?? 'pcs');
    $status = $_POST['status'] ?? 'active';

    if ($sku === '' || $name === '') {
        productJson(false, 'SKU dan nama produk wajib diisi.');
    }

    if (
        $purchasePrice < 0 ||
        $sellingPrice < 0 ||
        $stock < 0 ||
        $minStock < 0
    ) {
        productJson(false, 'Harga dan stok tidak boleh bernilai negatif.');
    }

    if (!in_array($status, ['active', 'inactive'], true)) {
        productJson(false, 'Status produk tidak valid.');
    }

    if ($unit === '') {
        $unit = 'pcs';
    }

    /* Cek SKU duplikat */
    if ($id > 0) {
        $check = $db->prepare(
            "SELECT id FROM products WHERE sku = ? AND id != ? LIMIT 1"
        );
        $check->bind_param('si', $sku, $id);
    } else {
        $check = $db->prepare(
            "SELECT id FROM products WHERE sku = ? LIMIT 1"
        );
        $check->bind_param('s', $sku);
    }

    $check->execute();
    $duplicate = $check->get_result()->num_rows > 0;
    $check->close();

    if ($duplicate) {
        productJson(false, 'SKU sudah digunakan produk lain.');
    }

    /* Hitung gambar yang diunggah */
    $newFiles = [];

    if (
        isset($_FILES['images']) &&
        is_array($_FILES['images']['name'])
    ) {
        foreach ($_FILES['images']['name'] as $index => $filename) {
            if (
                $_FILES['images']['error'][$index] !== UPLOAD_ERR_NO_FILE
            ) {
                $newFiles[] = $index;
            }
        }
    }

    /* Cek foto lama dan foto utama yang sudah tersedia */
    $existingCount = 0;
    $hasPrimaryImage = false;

    if ($id > 0) {
        $countStmt = $db->prepare(
            "SELECT COUNT(*) AS total, MAX(is_primary) AS has_primary FROM product_images WHERE product_id = ?"
        );
        $countStmt->bind_param('i', $id);
        $countStmt->execute();
        $countData = $countStmt->get_result()->fetch_assoc();
        $existingCount = (int)$countData['total'];
        $hasPrimaryImage = (int)$countData['has_primary'] === 1;
        $countStmt->close();
    }

    $hasMainUpload = isset($_FILES['main_image']) &&
        $_FILES['main_image']['error'] !== UPLOAD_ERR_NO_FILE;
    $mainAddsNewSlot = $hasMainUpload && !($id > 0 && $hasPrimaryImage);

    if (($existingCount + count($newFiles) + ($mainAddsNewSlot ? 1 : 0)) > 10) {
        productJson(false, 'Maksimal 10 foto untuk setiap produk, termasuk foto utama.');
    }

    $uploadedFiles = [];

    try {

        $db->begin_transaction();

        /* INSERT */
        if ($id <= 0) {

            $stmt = $db->prepare("
                INSERT INTO products
                (
                    sku,
                    name,
                    category_id,
                    description,
                    purchase_price,
                    selling_price,
                    stock,
                    min_stock,
                    unit,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");

            $stmt->bind_param(
                'ssisddiiss',
                $sku,
                $name,
                $categoryId,
                $description,
                $purchasePrice,
                $sellingPrice,
                $stock,
                $minStock,
                $unit,
                $status
            );

            $stmt->execute();
            $id = $db->insert_id;
            $stmt->close();

        } else {

            /* UPDATE */
            $stmt = $db->prepare("
                UPDATE products SET
                    sku = ?,
                    name = ?,
                    category_id = ?,
                    description = ?,
                    purchase_price = ?,
                    selling_price = ?,
                    stock = ?,
                    min_stock = ?,
                    unit = ?,
                    status = ?
                WHERE id = ?
            ");

            $stmt->bind_param(
                'ssisddiissi',
                $sku,
                $name,
                $categoryId,
                $description,
                $purchasePrice,
                $sellingPrice,
                $stock,
                $minStock,
                $unit,
                $status,
                $id
            );

            $stmt->execute();
            $stmt->close();
        }

        /* Upload foto utama produk secara terpisah dari galeri */
        $primaryExists = $hasPrimaryImage;

        if ($hasMainUpload) {
            if ($_FILES['main_image']['error'] !== UPLOAD_ERR_OK) {
                throw new Exception('Terjadi kesalahan saat mengunggah foto utama.');
            }

            $mainTmp = $_FILES['main_image']['tmp_name'];
            $mainSize = (int)$_FILES['main_image']['size'];

            if ($mainSize > 5 * 1024 * 1024) {
                throw new Exception('Ukuran foto utama maksimal 5 MB.');
            }

            $mainInfo = getimagesize($mainTmp);
            if (!$mainInfo) {
                throw new Exception('Foto utama bukan gambar yang valid.');
            }

            $mainTypes = [
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp'
            ];
            if (!isset($mainTypes[$mainInfo['mime']])) {
                throw new Exception('Format foto utama harus JPG, PNG, atau WEBP.');
            }

            // Pastikan folder tujuan benar-benar tersedia dan bisa ditulis oleh Apache/PHP.
            if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0775, true)) {
                throw new Exception('Folder uploads/products belum ada dan PHP gagal membuatnya. Buat folder master-admin/uploads/products secara manual.');
            }

            if (!is_writable($uploadDir)) {
                throw new Exception('Folder uploads/products tidak memiliki izin tulis untuk Apache/PHP. Periksa permission folder master-admin/uploads/products.');
            }

            if (!is_uploaded_file($mainTmp)) {
                throw new Exception('File foto utama tidak diterima sebagai upload PHP yang valid. Periksa batas upload di php.ini.');
            }

            $mainFilename = bin2hex(random_bytes(16)) . '.' . $mainTypes[$mainInfo['mime']];
            $mainDestination = $uploadDir . $mainFilename;
            $mainRelativePath = $uploadUrl . $mainFilename;

            if (!move_uploaded_file($mainTmp, $mainDestination)) {
                $lastError = error_get_last();
                $detail = !empty($lastError['message']) ? ' Detail: ' . $lastError['message'] : '';
                throw new Exception('PHP gagal memindahkan foto utama ke folder uploads/products.' . $detail);
            }
            $uploadedFiles[] = $mainDestination;

            if ($hasPrimaryImage) {
                $primaryStmt = $db->prepare("UPDATE product_images SET image = ?, is_primary = 1 WHERE product_id = ? AND is_primary = 1");
                $primaryStmt->bind_param('si', $mainRelativePath, $id);
                $primaryStmt->execute();
                $primaryStmt->close();
            } else {
                $primaryStmt = $db->prepare("INSERT INTO product_images (product_id, image, is_primary, sort_order) VALUES (?, ?, 1, 0)");
                $primaryStmt->bind_param('is', $id, $mainRelativePath);
                $primaryStmt->execute();
                $primaryStmt->close();
            }

            $productImageStmt = $db->prepare("UPDATE products SET image = ? WHERE id = ?");
            $productImageStmt->bind_param('si', $mainRelativePath, $id);
            $productImageStmt->execute();
            $productImageStmt->close();
            $primaryExists = true;
        }

        /* Upload foto galeri tambahan */
        foreach ($newFiles as $index) {

            $error = $_FILES['images']['error'][$index];

            if ($error !== UPLOAD_ERR_OK) {
                throw new Exception('Terjadi kesalahan saat mengunggah gambar.');
            }

            $tmpName = $_FILES['images']['tmp_name'][$index];
            $fileSize = (int)$_FILES['images']['size'][$index];

            if ($fileSize > 5 * 1024 * 1024) {
                throw new Exception('Ukuran setiap gambar maksimal 5 MB.');
            }

            $imageInfo = getimagesize($tmpName);

            if (!$imageInfo) {
                throw new Exception('File yang diunggah bukan gambar valid.');
            }

            $mime = $imageInfo['mime'];

            $allowedTypes = [
                'image/jpeg' => 'jpg',
                'image/png'  => 'png',
                'image/webp' => 'webp'
            ];

            if (!isset($allowedTypes[$mime])) {
                throw new Exception('Format gambar harus JPG, PNG, atau WEBP.');
            }

            $extension = $allowedTypes[$mime];
            $newFilename = bin2hex(random_bytes(16)) . '.' . $extension;

            if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0775, true)) {
                throw new Exception('Folder uploads/products tidak dapat dibuat.');
            }
            if (!is_writable($uploadDir)) {
                throw new Exception('Folder uploads/products tidak memiliki izin tulis untuk Apache/PHP.');
            }

            $destination = $uploadDir . $newFilename;
            $relativePath = $uploadUrl . $newFilename;

            if (!move_uploaded_file($tmpName, $destination)) {
                $lastError = error_get_last();
                $detail = !empty($lastError['message']) ? ' Detail: ' . $lastError['message'] : '';
                throw new Exception('PHP gagal memindahkan foto galeri ke folder uploads/products.' . $detail);
            }

            $uploadedFiles[] = $destination;

            $isPrimary = $primaryExists ? 0 : 1;

            $imageStmt = $db->prepare("
                INSERT INTO product_images
                (product_id, image, is_primary, sort_order)
                VALUES (?, ?, ?, 0)
            ");

            $imageStmt->bind_param(
                'isi',
                $id,
                $relativePath,
                $isPrimary
            );

            $imageStmt->execute();
            $imageStmt->close();

            /* Gambar pertama menjadi gambar utama */
            if (!$primaryExists) {

                $updateImage = $db->prepare("
                    UPDATE products SET image = ? WHERE id = ?
                ");

                $updateImage->bind_param(
                    'si',
                    $relativePath,
                    $id
                );

                $updateImage->execute();
                $updateImage->close();

                $primaryExists = true;
            }
        }

        $db->commit();

        productJson(true, 'Produk berhasil disimpan.');

    } catch (Throwable $e) {

        $db->rollback();

        foreach ($uploadedFiles as $file) {
            if (is_file($file)) {
                unlink($file);
            }
        }

        productJson(false, 'Gagal menyimpan produk: ' . $e->getMessage());
    }
}


/* =====================================================
   DELETE PRODUCT
===================================================== */
if ($action === 'delete') {
    $productId = (int)($_POST['id'] ?? 0);
    if ($productId <= 0) productJson(false, 'ID produk tidak valid.');

    $images = [];
    $imageStmt = $db->prepare("SELECT image FROM product_images WHERE product_id = ?");
    $imageStmt->bind_param('i', $productId);
    $imageStmt->execute();
    $imageResult = $imageStmt->get_result();
    while ($imageRow = $imageResult->fetch_assoc()) $images[] = $imageRow['image'];
    $imageStmt->close();

    $productStmt = $db->prepare("SELECT image FROM products WHERE id = ? LIMIT 1");
    $productStmt->bind_param('i', $productId);
    $productStmt->execute();
    $productRow = $productStmt->get_result()->fetch_assoc();
    $productStmt->close();
    if (!$productRow) productJson(false, 'Produk tidak ditemukan.');
    if (!empty($productRow['image'])) $images[] = $productRow['image'];

    try {
        $db->begin_transaction();
        $deleteImages = $db->prepare("DELETE FROM product_images WHERE product_id = ?");
        $deleteImages->bind_param('i', $productId);
        $deleteImages->execute();
        $deleteImages->close();

        $deleteProduct = $db->prepare("DELETE FROM products WHERE id = ?");
        $deleteProduct->bind_param('i', $productId);
        $deleteProduct->execute();
        if ($deleteProduct->affected_rows < 1) throw new Exception('Produk gagal dihapus atau sudah tidak tersedia.');
        $deleteProduct->close();
        $db->commit();

        // Hapus file hanya setelah transaksi database berhasil. Batasi ke folder produk.
        $realUploadDir = realpath($uploadDir);
        if ($realUploadDir) {
            foreach (array_unique($images) as $relativeImage) {
                $relativeImage = ltrim((string)$relativeImage, '/');
                if (strpos($relativeImage, 'uploads/products/') !== 0) continue;
                $candidate = $realUploadDir . DIRECTORY_SEPARATOR . basename($relativeImage);
                if (is_file($candidate)) @unlink($candidate);
            }
        }
        productJson(true, 'Produk berhasil dihapus.');
    } catch (Throwable $e) {
        $db->rollback();
        productJson(false, 'Gagal menghapus produk: ' . $e->getMessage());
    }
}

/* =====================================================
   BULK UPDATE STATUS
===================================================== */
if ($action === 'bulk_status') {
    $ids = $_POST['ids'] ?? [];
    $newStatus = $_POST['status'] ?? '';
    if (!is_array($ids) || !in_array($newStatus, ['active', 'inactive'], true)) {
        productJson(false, 'Data pembaruan massal tidak valid.');
    }
    $ids = array_values(array_unique(array_filter(array_map('intval', $ids), function ($id) { return $id > 0; })));
    if (!$ids) productJson(false, 'Pilih minimal satu produk terlebih dahulu.');
    if (count($ids) > 500) productJson(false, 'Maksimal 500 produk dalam satu proses.');

    // IDs sudah dikonversi menjadi integer, sehingga aman disusun ke klausa IN.
    $safeIds = implode(',', $ids);
    $stmt = $db->prepare("UPDATE products SET status = ? WHERE id IN ($safeIds)");
    $stmt->bind_param('s', $newStatus);
    $stmt->execute();
    $updated = $stmt->affected_rows;
    $stmt->close();
    productJson(true, 'Status berhasil diperbarui untuk ' . count($ids) . ' produk.', ['count' => count($ids), 'affected' => $updated, 'status' => $newStatus]);
}

productJson(false, 'Aksi tidak dikenal.');
