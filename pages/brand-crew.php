<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT id, name FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
$crew = qAll($conn, "SELECT * FROM brand_crew WHERE brand_id = $brand_id ORDER BY sort_order ASC, id ASC");
$extraJson = h(json_encode(['brand_id' => $brand_id, 'reload' => 'pages/brand-crew.php?brand_id=' . $brand_id], JSON_UNESCAPED_UNICODE));
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Tim & Crew · <?php echo h($brand['name']); ?></h2>
      <p class="text-xs text-[var(--muted)]">Barista, chef, event lead, dan tim hospitality yang menjalankan operasional harian brand.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_crew" data-extra="<?php echo $extraJson; ?>">
      + Tambah Anggota Crew
    </button>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr><th>Foto</th><th>Inisial</th><th>Nama & Jabatan</th><th>Catatan Peran</th><th class="text-right">Aksi</th></tr>
        </thead>
        <tbody>
          <?php if (empty($crew)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada anggota crew untuk brand ini.</td></tr>
          <?php else: foreach ($crew as $c): ?>
            <tr>
              <td><img src="<?php echo h($c['photo_url'] ?: '/assets/images/admin_avatar.jpg'); ?>" alt="" class="w-10 h-10 rounded-full object-cover border border-[var(--border)]" onerror="this.src='/assets/images/admin_avatar.jpg'"></td>
              <td><span class="badge badge-primary font-mono"><?php echo h($c['initials']); ?></span></td>
              <td>
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($c['name']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($c['role']); ?></div>
              </td>
              <td class="text-xs text-[var(--muted)] max-w-md"><?php echo h(plainSnippet($c['note'], 100)); ?></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_crew" data-row="<?php echo h(json_encode($c, JSON_UNESCAPED_UNICODE)); ?>" data-extra="<?php echo $extraJson; ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_crew" data-id="<?php echo (int)$c['id']; ?>" data-reload="pages/brand-crew.php?brand_id=<?php echo $brand_id; ?>">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
