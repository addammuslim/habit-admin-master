<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$items = qAll($conn, "SELECT * FROM brand_galleries WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
$extraJson = h(json_encode(['brand_id' => $brand_id, 'reload' => 'pages/brand-gallery.php?brand_id=' . $brand_id], JSON_UNESCAPED_UNICODE));
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Galeri Ruang · <?php echo h($brand['name']); ?></h2>
      <p class="text-xs text-[var(--muted)]">Foto arsitektur, sudut ruang, dan suasana yang tampil pada halaman detail brand.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_gallery" data-extra="<?php echo $extraJson; ?>">
      + Tambah Foto Galeri
    </button>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <?php if (empty($items)): ?>
      <div class="card p-8 text-center text-xs text-[var(--muted)] md:col-span-3">Belum ada foto galeri untuk brand ini.</div>
    <?php else: foreach ($items as $g): ?>
      <div class="card flex flex-col">
        <img src="<?php echo h($g['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="<?php echo h($g['title']); ?>" class="w-full h-40 object-cover border-b border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="badge badge-neutral text-[10px] font-mono"><?php echo h($g['grid_span']); ?></span>
              <span class="text-[11px] text-[var(--muted)]">Urutan #<?php echo (int)$g['sort_order']; ?></span>
            </div>
            <h4 class="text-xs font-bold text-[var(--text)] mt-1.5"><?php echo h($g['title']); ?></h4>
            <p class="text-[11px] text-[var(--muted)] mt-1"><?php echo h(plainSnippet($g['caption'], 100)); ?></p>
          </div>
          <div class="flex items-center justify-end gap-1.5 pt-2 border-t border-[var(--border)]">
            <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_gallery" data-row="<?php echo h(json_encode($g, JSON_UNESCAPED_UNICODE)); ?>" data-extra="<?php echo $extraJson; ?>">Edit</button>
            <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_gallery" data-id="<?php echo (int)$g['id']; ?>" data-reload="pages/brand-gallery.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
          </div>
        </div>
      </div>
    <?php endforeach; endif; ?>
  </div>
</div>
