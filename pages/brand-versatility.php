<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$items = qAll($conn, "SELECT * FROM brand_versatility WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
$extraJson = h(json_encode(['brand_id' => $brand_id, 'reload' => 'pages/brand-versatility.php?brand_id=' . $brand_id], JSON_UNESCAPED_UNICODE));
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Versatility & Paket Acara · <?php echo h($brand['name']); ?></h2>
      <p class="text-xs text-[var(--muted)]">Paket fleksibilitas ruang (akad intim, ulang tahun, kelas yoga, live pop-up) yang mendukung tombol Inquire Now.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_versatility" data-extra="<?php echo $extraJson; ?>">
      + Tambah Paket Acara
    </button>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr><th>Foto</th><th>Judul Paket</th><th>Kapasitas</th><th>Template Brief Inquiry</th><th class="text-right">Aksi</th></tr>
        </thead>
        <tbody>
          <?php if (empty($items)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada paket versatility untuk brand ini.</td></tr>
          <?php else: foreach ($items as $v): ?>
            <tr>
              <td><img src="<?php echo h($v['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
              <td class="max-w-xs">
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($v['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($v['description'], 100)); ?></div>
              </td>
              <td><span class="badge badge-info text-[11px]"><?php echo h($v['capacity_label']); ?></span></td>
              <td class="text-xs text-[var(--muted)] max-w-sm truncate"><?php echo h($v['inquire_brief_template']); ?></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_versatility" data-row="<?php echo h(json_encode($v, JSON_UNESCAPED_UNICODE)); ?>" data-extra="<?php echo $extraJson; ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_versatility" data-id="<?php echo (int)$v['id']; ?>" data-reload="pages/brand-versatility.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
