<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name, index_code FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$items = qAll($conn, "SELECT * FROM brand_versatility WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code'] . ' · ' . $brand['name']); ?></span>
    <h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Versatility & Paket Acara — <?php echo h($brand['name']); ?></h2>
    <p class="text-xs text-[var(--muted)]">Kelola penggunaan ruang fleksibel seperti akad intim, yoga pagi, ulang tahun, hingga brand pop-up (`brand_versatility`).</p>
  </div>

  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-versatility.php?brand_id=<?php echo $brand_id; ?>">
    <input type="hidden" name="action" value="save_brand_versatility">
    <input type="hidden" name="id" value="0">
    <input type="hidden" name="brand_id" value="<?php echo $brand_id; ?>">

    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Paket Acara</h3>
      <button type="submit" class="btn btn-primary btn-sm">Simpan Paket</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Judul Paket Acara</label>
        <input type="text" name="title" class="form-input text-xs" placeholder="Intimate Wedding & Akad" required>
      </div>
      <div>
        <label class="form-label text-xs">Kapasitas</label>
        <input type="text" name="capacity_label" class="form-input text-xs" placeholder="Hingga 140 tamu" required>
      </div>
      <div>
        <label class="form-label text-xs">URL Gambar</label>
        <input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
      </div>
      <div>
        <label class="form-label text-xs">Urutan</label>
        <input type="number" name="sort_order" class="form-input text-xs" value="<?php echo count($items) + 1; ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Deskripsi Paket</label>
        <input type="text" name="description" class="form-input text-xs">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Template Pesan Inquiry</label>
        <input type="text" name="inquire_brief_template" class="form-input text-xs" placeholder="Ingin menanyakan ketersediaan acara...">
      </div>
    </div>
  </form>

  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Paket Acara (<?php echo count($items); ?>)</h3></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Paket Acara</th><th>Kapasitas</th><th>Template Brief</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($items)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada paket acara terdaftar untuk brand ini.</td></tr>
          <?php else: foreach ($items as $v): ?>
            <tr>
              <td>
                <div class="font-bold text-xs"><?php echo h($v['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($v['description']); ?></div>
              </td>
              <td><span class="badge badge-neutral"><?php echo h($v['capacity_label']); ?></span></td>
              <td class="text-xs text-[var(--muted)] max-w-xs"><?php echo h($v['inquire_brief_template']); ?></td>
              <td class="text-right">
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_versatility" data-id="<?php echo (int)$v['id']; ?>" data-reload="pages/brand-versatility.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
