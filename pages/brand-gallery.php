<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name, index_code FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$items = qAll($conn, "SELECT * FROM brand_galleries WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code'] . ' · ' . $brand['name']); ?></span>
    <h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Galeri Ruang — <?php echo h($brand['name']); ?></h2>
    <p class="text-xs text-[var(--muted)]">Kelola foto arsitektur & sudut ruang (`brand_galleries`) khusus untuk <?php echo h($brand['name']); ?>.</p>
  </div>

  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-gallery.php?brand_id=<?php echo $brand_id; ?>">
    <input type="hidden" name="action" value="save_brand_gallery">
    <input type="hidden" name="id" value="0">
    <input type="hidden" name="brand_id" value="<?php echo $brand_id; ?>">

    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Foto Galeri</h3>
      <button type="submit" class="btn btn-primary btn-sm">Simpan Foto</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Judul Foto</label>
        <input type="text" name="title" class="form-input text-xs" required>
      </div>
      <div>
        <label class="form-label text-xs">Grid Span</label>
        <select name="grid_span" class="form-select text-xs">
          <option value="wide">wide (Lebar)</option>
          <option value="narrow">narrow (Sempit)</option>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Urutan</label>
        <input type="number" name="sort_order" class="form-input text-xs" value="<?php echo count($items) + 1; ?>">
      </div>
      <div>
        <label class="form-label text-xs">URL Gambar</label>
        <input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg" required>
      </div>
      <div class="md:col-span-4">
        <label class="form-label text-xs">Caption Foto</label>
        <input type="text" name="caption" class="form-input text-xs" placeholder="Keterangan singkat suasana ruang">
      </div>
    </div>
  </form>

  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Foto Galeri (<?php echo count($items); ?>)</h3></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Urutan</th><th>Judul & Caption</th><th>Layout</th><th>URL Gambar</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($items)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada foto galeri untuk brand ini.</td></tr>
          <?php else: foreach ($items as $it): ?>
            <tr>
              <td class="font-mono font-bold"><?php echo (int)$it['sort_order']; ?></td>
              <td>
                <div class="font-bold text-xs"><?php echo h($it['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($it['caption']); ?></div>
              </td>
              <td><span class="badge badge-neutral"><?php echo h($it['grid_span']); ?></span></td>
              <td class="text-[11px] font-mono text-[var(--muted)] max-w-xs truncate"><?php echo h($it['image_url']); ?></td>
              <td class="text-right">
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_gallery" data-id="<?php echo (int)$it['id']; ?>" data-reload="pages/brand-gallery.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
