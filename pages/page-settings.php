<?php
require_once __DIR__ . '/../config/koneksi.php';

$pages = qAll($conn, "SELECT * FROM page_settings ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Halaman Utama & Navigasi (<?php echo count($pages); ?>)</h2>
      <p class="text-xs text-[var(--muted)]">Klik tombol Edit pada baris halaman untuk memperbarui cover gambar, label navigasi, visibilitas menu, dan SEO.</p>
    </div>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Cover</th>
            <th>Index & Menu</th>
            <th>Cover Headline</th>
            <th>Visibilitas</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($pages as $p): ?>
            <tr>
              <td>
                <img src="<?php echo h($p['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              </td>
              <td>
                <div class="flex items-center gap-2">
                  <span class="badge badge-primary font-mono"><?php echo h($p['menu_index']); ?></span>
                  <span class="font-bold text-xs text-[var(--text)]"><?php echo h($p['nav_label']); ?></span>
                </div>
                <div class="text-[11px] font-mono text-[var(--muted)] mt-0.5"><?php echo h($p['url_path']); ?></div>
              </td>
              <td class="max-w-xs">
                <div class="text-xs font-semibold text-[var(--text)] truncate"><?php echo h($p['cover_title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($p['cover_subtitle'], 100)); ?></div>
              </td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <?php if ($p['show_in_topbar']): ?><span class="badge badge-success text-[10px]">Topbar</span><?php endif; ?>
                  <?php if ($p['show_in_menu']): ?><span class="badge badge-info text-[10px]">Drawer</span><?php endif; ?>
                  <?php if ($p['show_in_footer']): ?><span class="badge badge-neutral text-[10px]">Footer</span><?php endif; ?>
                </div>
              </td>
              <td class="text-right">
                <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="page_setting" data-row="<?php echo h(json_encode($p, JSON_UNESCAPED_UNICODE)); ?>">
                  Edit Halaman
                </button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
