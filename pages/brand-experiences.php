<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name, index_code FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$experiences = qAll($conn, "SELECT * FROM brand_experiences WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
$specs       = qAll($conn, "SELECT * FROM brand_atmosphere_specs WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code'] . ' · ' . $brand['name']); ?></span>
    <h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Pengalaman & Spesifikasi Atmosfer — <?php echo h($brand['name']); ?></h2>
    <p class="text-xs text-[var(--muted)]">Kelola poin pengalaman tamu (`brand_experiences`) serta detail kapasitas & pencahayaan (`brand_atmosphere_specs`).</p>
  </div>

  <!-- 1. Pengalaman Brand -->
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Pengalaman Tamu (`brand_experiences`)</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-5 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-experiences.php?brand_id=<?php echo $brand_id; ?>">
        <input type="hidden" name="action" value="save_brand_experience">
        <input type="hidden" name="id" value="0">
        <input type="hidden" name="brand_id" value="<?php echo $brand_id; ?>">
        <input type="text" name="index_code" class="form-input text-xs" value="0<?php echo count($experiences) + 1; ?>" required>
        <input type="text" name="title" class="form-input text-xs md:col-span-2" placeholder="Judul pengalaman" required>
        <input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah</button>
        <input type="text" name="detail" class="form-input text-xs md:col-span-5" placeholder="Penjelasan singkat pengalaman...">
      </form>

      <div class="space-y-2">
        <?php if (empty($experiences)): ?>
          <div class="text-center text-xs text-[var(--muted)] py-4">Belum ada data pengalaman.</div>
        <?php else: foreach ($experiences as $ex): ?>
          <div class="p-3.5 rounded-lg border border-[var(--border)] flex items-start justify-between gap-3">
            <div>
              <span class="badge badge-primary font-mono"><?php echo h($ex['index_code']); ?></span>
              <span class="text-xs font-bold ml-1.5"><?php echo h($ex['title']); ?></span>
              <div class="text-xs text-[var(--muted)] mt-1"><?php echo h($ex['detail']); ?></div>
            </div>
            <button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_experience" data-id="<?php echo (int)$ex['id']; ?>" data-reload="pages/brand-experiences.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
          </div>
        <?php endforeach; endif; ?>
      </div>
    </div>
  </div>

  <!-- 2. Spesifikasi Atmosfer -->
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Spesifikasi Atmosfer (`brand_atmosphere_specs`)</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-experiences.php?brand_id=<?php echo $brand_id; ?>">
        <input type="hidden" name="action" value="save_brand_spec">
        <input type="hidden" name="id" value="0">
        <input type="hidden" name="brand_id" value="<?php echo $brand_id; ?>">
        <input type="text" name="spec_label" class="form-input text-xs" placeholder="Kapasitas / Pencahayaan" required>
        <input type="text" name="spec_value" class="form-input text-xs md:col-span-2" placeholder="85 duduk · 150 berdiri" required>
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah Spek</button>
      </form>

      <div class="table-container border border-[var(--border)]">
        <table class="data-table">
          <thead><tr><th>Label Spesifikasi</th><th>Nilai</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            <?php if (empty($specs)): ?>
              <tr><td colspan="3" class="text-center text-xs text-[var(--muted)] py-5">Belum ada spesifikasi atmosfer.</td></tr>
            <?php else: foreach ($specs as $sp): ?>
              <tr>
                <td class="font-bold text-xs"><?php echo h($sp['spec_label']); ?></td>
                <td class="text-xs"><?php echo h($sp['spec_value']); ?></td>
                <td class="text-right">
                  <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_spec" data-id="<?php echo (int)$sp['id']; ?>" data-reload="pages/brand-experiences.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
                </td>
              </tr>
            <?php endforeach; endif; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
