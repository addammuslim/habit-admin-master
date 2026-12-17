<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name, index_code FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$crew = qAll($conn, "SELECT * FROM brand_crew WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code'] . ' · ' . $brand['name']); ?></span>
    <h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Tim & Crew — <?php echo h($brand['name']); ?></h2>
    <p class="text-xs text-[var(--muted)]">Kelola data barista, koki, atau hospitality lead (`brand_crew`) khusus untuk <?php echo h($brand['name']); ?>.</p>
  </div>

  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-crew.php?brand_id=<?php echo $brand_id; ?>">
    <input type="hidden" name="action" value="save_brand_crew">
    <input type="hidden" name="id" value="0">
    <input type="hidden" name="brand_id" value="<?php echo $brand_id; ?>">

    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Anggota Crew</h3>
      <button type="submit" class="btn btn-primary btn-sm">Simpan Crew</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Inisial</label>
        <input type="text" name="initials" class="form-input text-xs uppercase" placeholder="AK" maxlength="5" required>
      </div>
      <div>
        <label class="form-label text-xs">Nama Crew</label>
        <input type="text" name="name" class="form-input text-xs" required>
      </div>
      <div>
        <label class="form-label text-xs">Peran / Jabatan</label>
        <input type="text" name="role" class="form-input text-xs" placeholder="Head Barista" required>
      </div>
      <div>
        <label class="form-label text-xs">Urutan</label>
        <input type="number" name="sort_order" class="form-input text-xs" value="<?php echo count($crew) + 1; ?>">
      </div>
      <div class="md:col-span-3">
        <label class="form-label text-xs">Catatan / Deskripsi Peran</label>
        <input type="text" name="note" class="form-input text-xs" placeholder="Fokus menjaga konsistensi rasa dan hospitality">
      </div>
      <div>
        <label class="form-label text-xs">URL Foto (Opsional)</label>
        <input type="text" name="photo_url" class="form-input text-xs" value="/assets/images/admin_avatar.jpg">
      </div>
    </div>
  </form>

  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Crew (<?php echo count($crew); ?>)</h3></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Inisial</th><th>Nama & Jabatan</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($crew)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada crew terdaftar untuk brand ini.</td></tr>
          <?php else: foreach ($crew as $c): ?>
            <tr>
              <td><span class="badge badge-primary font-mono"><?php echo h($c['initials']); ?></span></td>
              <td>
                <div class="font-bold text-xs"><?php echo h($c['name']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($c['role']); ?></div>
              </td>
              <td class="text-xs text-[var(--text-secondary)]"><?php echo h($c['note']); ?></td>
              <td class="text-right">
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_crew" data-id="<?php echo (int)$c['id']; ?>" data-reload="pages/brand-crew.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
