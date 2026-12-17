<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$products = qAll($conn, "SELECT * FROM brand_products WHERE brand_id = $brand_id ORDER BY product_type ASC, sort_order ASC, id ASC");
$extraJson = h(json_encode(['brand_id' => $brand_id, 'reload' => 'pages/brand-products.php?brand_id=' . $brand_id], JSON_UNESCAPED_UNICODE));
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Menu, Produk & Layanan · <?php echo h($brand['name']); ?></h2>
      <p class="text-xs text-[var(--muted)]">Kelola menu andalan (signatures) dan paket layanan (services) yang tampil pada halaman detail brand.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_product" data-extra="<?php echo $extraJson; ?>">
      + Tambah Menu / Layanan
    </button>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr><th>Foto</th><th>Tipe</th><th>Nama & Deskripsi</th><th>Harga</th><th>Status</th><th class="text-right">Aksi</th></tr>
        </thead>
        <tbody>
          <?php if (empty($products)): ?>
            <tr><td colspan="6" class="text-center text-xs text-[var(--muted)] py-6">Belum ada menu atau layanan untuk brand ini.</td></tr>
          <?php else: foreach ($products as $p): ?>
            <tr>
              <td><img src="<?php echo h($p['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-14 h-10 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
              <td><span class="badge <?php echo $p['product_type'] === 'signatures' ? 'badge-primary' : 'badge-info'; ?>"><?php echo h($p['product_type']); ?></span></td>
              <td class="max-w-md">
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($p['name']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($p['description'], 100)); ?></div>
              </td>
              <td class="font-mono text-xs font-semibold"><?php echo h($p['price_label']); ?></td>
              <td><span class="badge <?php echo $p['is_available'] ? 'badge-success' : 'badge-neutral'; ?>"><?php echo $p['is_available'] ? 'Tersedia' : 'Nonaktif'; ?></span></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_product" data-row="<?php echo h(json_encode($p, JSON_UNESCAPED_UNICODE)); ?>" data-extra="<?php echo $extraJson; ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_product" data-id="<?php echo (int)$p['id']; ?>" data-reload="pages/brand-products.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
