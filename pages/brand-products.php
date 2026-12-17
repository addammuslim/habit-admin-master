<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name, index_code FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$products = qAll($conn, "SELECT * FROM brand_products WHERE brand_id = $brand_id ORDER BY product_type ASC, sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code'] . ' · ' . $brand['name']); ?></span>
    <h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Menu, Produk & Layanan — <?php echo h($brand['name']); ?></h2>
    <p class="text-xs text-[var(--muted)]">Kelola menu signature (`signatures`) dan layanan paket (`services`) pada tabel `brand_products`.</p>
  </div>

  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-products.php?brand_id=<?php echo $brand_id; ?>">
    <input type="hidden" name="action" value="save_brand_product">
    <input type="hidden" name="id" value="0">
    <input type="hidden" name="brand_id" value="<?php echo $brand_id; ?>">

    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Menu / Layanan</h3>
      <button type="submit" class="btn btn-primary btn-sm">Simpan Item</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Tipe Item</label>
        <select name="product_type" class="form-select text-xs">
          <option value="signatures">signatures (Menu Andalan)</option>
          <option value="services">services (Paket Layanan)</option>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Nama Menu / Layanan</label>
        <input type="text" name="name" class="form-input text-xs" required>
      </div>
      <div>
        <label class="form-label text-xs">Label Harga</label>
        <input type="text" name="price_label" class="form-input text-xs" placeholder="Rp 45.000" required>
      </div>
      <div class="flex items-end pb-2">
        <label class="inline-flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" name="is_available" value="1" checked> Tersedia
        </label>
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Deskripsi</label>
        <input type="text" name="description" class="form-input text-xs" placeholder="Catatan rasa atau isi paket">
      </div>
      <div>
        <label class="form-label text-xs">URL Gambar</label>
        <input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
      </div>
      <div>
        <label class="form-label text-xs">Urutan</label>
        <input type="number" name="sort_order" class="form-input text-xs" value="<?php echo count($products) + 1; ?>">
      </div>
    </div>
  </form>

  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Produk & Layanan (<?php echo count($products); ?>)</h3></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Tipe</th><th>Nama & Deskripsi</th><th>Harga</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($products)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada produk atau layanan terdaftar untuk brand ini.</td></tr>
          <?php else: foreach ($products as $p): ?>
            <tr>
              <td><span class="badge <?php echo $p['product_type'] === 'signatures' ? 'badge-primary' : 'badge-info'; ?>"><?php echo h($p['product_type']); ?></span></td>
              <td>
                <div class="font-bold text-xs"><?php echo h($p['name']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($p['description']); ?></div>
              </td>
              <td class="font-semibold text-xs whitespace-nowrap"><?php echo h($p['price_label']); ?></td>
              <td><span class="badge <?php echo $p['is_available'] ? 'badge-success' : 'badge-neutral'; ?>"><?php echo $p['is_available'] ? 'Tersedia' : 'Habis'; ?></span></td>
              <td class="text-right">
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_product" data-id="<?php echo (int)$p['id']; ?>" data-reload="pages/brand-products.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
