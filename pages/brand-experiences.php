<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$exps  = qAll($conn, "SELECT * FROM brand_experiences WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
$specs = qAll($conn, "SELECT * FROM brand_atmosphere_specs WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
$extraJson = h(json_encode(['brand_id' => $brand_id, 'reload' => 'pages/brand-experiences.php?brand_id=' . $brand_id], JSON_UNESCAPED_UNICODE));
?>
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5">
    <h2 class="text-lg font-extrabold text-[var(--text)]">Pengalaman & Atmosfer · <?php echo h($brand['name']); ?></h2>
    <p class="text-xs text-[var(--muted)] mt-0.5">Kelola poin pengalaman tamu dan spesifikasi teknis ruang/atmosfer brand.</p>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="be-exp">Pengalaman Tamu <span class="ui-tab-count"><?php echo count($exps); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="be-spec">Spesifikasi Atmosfer <span class="ui-tab-count"><?php echo count($specs); ?></span></button>
  </div>

  <!-- Tab 1: Pengalaman Tamu -->
  <div class="card ui-tab-panel" data-tab-panel="be-exp">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar Pengalaman Tamu</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_experience" data-extra="<?php echo $extraJson; ?>">+ Tambah Pengalaman</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Foto</th><th>Kode</th><th>Judul & Deskripsi</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($exps)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada item pengalaman.</td></tr>
          <?php else: foreach ($exps as $ex): ?>
            <tr>
              <td><img src="<?php echo h($ex['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
              <td class="font-mono font-bold text-xs"><?php echo h($ex['index_code']); ?></td>
              <td class="max-w-md">
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($ex['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($ex['detail'], 100)); ?></div>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_experience" data-row="<?php echo h(json_encode($ex, JSON_UNESCAPED_UNICODE)); ?>" data-extra="<?php echo $extraJson; ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_experience" data-id="<?php echo (int)$ex['id']; ?>" data-reload="pages/brand-experiences.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Tab 2: Spesifikasi Atmosfer -->
  <div class="card ui-tab-panel hidden" data-tab-panel="be-spec">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Spesifikasi Atmosfer & Ruang</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_spec" data-extra="<?php echo $extraJson; ?>">+ Tambah Spesifikasi</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Label Spesifikasi</th><th>Nilai / Detail</th><th>Urutan</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($specs)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada spesifikasi atmosfer.</td></tr>
          <?php else: foreach ($specs as $sp): ?>
            <tr>
              <td class="font-bold text-xs text-[var(--text)]"><?php echo h($sp['spec_label']); ?></td>
              <td class="text-xs text-[var(--muted)]"><?php echo h($sp['spec_value']); ?></td>
              <td class="font-mono text-xs">#<?php echo (int)$sp['sort_order']; ?></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_spec" data-row="<?php echo h(json_encode($sp, JSON_UNESCAPED_UNICODE)); ?>" data-extra="<?php echo $extraJson; ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_spec" data-id="<?php echo (int)$sp['id']; ?>" data-reload="pages/brand-experiences.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
