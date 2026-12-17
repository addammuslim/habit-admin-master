<?php
require_once __DIR__ . '/../config/koneksi.php';

$pages = qAll($conn, "SELECT * FROM page_settings ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">Halaman Utama & Navigasi (7 Halaman)</h2>
    <p class="text-xs text-[var(--muted)]">Kelola label menu navigasi, cover sub-halaman, visibilitas di topbar/footer, dan metadata SEO tiap halaman Habit Group.</p>
  </div>

  <div class="space-y-4">
    <?php foreach ($pages as $p): ?>
      <form class="card ajax-form" data-proses="proses/habit-settings-proses.php">
        <input type="hidden" name="action" value="save_page_setting">
        <input type="hidden" name="id" value="<?php echo (int)$p['id']; ?>">

        <div class="card-header">
          <div class="flex items-center gap-2.5">
            <span class="badge badge-primary font-mono"><?php echo h($p['menu_index']); ?></span>
            <div>
              <h3 class="text-sm font-bold text-[var(--text)]"><?php echo h($p['nav_label']); ?></h3>
              <div class="text-[11px] font-mono text-[var(--muted)]">key: <?php echo h($p['page_key'] . ' · path: ' . $p['url_path']); ?></div>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Simpan Halaman</button>
        </div>

        <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
          <div>
            <label class="form-label text-xs">No. Urut Index</label>
            <input type="text" name="menu_index" class="form-input text-xs" value="<?php echo h($p['menu_index']); ?>">
          </div>
          <div>
            <label class="form-label text-xs">Label Navigasi</label>
            <input type="text" name="nav_label" class="form-input text-xs" value="<?php echo h($p['nav_label']); ?>">
          </div>
          <div>
            <label class="form-label text-xs">URL Path</label>
            <input type="text" name="url_path" class="form-input text-xs font-mono" value="<?php echo h($p['url_path']); ?>">
          </div>
          <div>
            <label class="form-label text-xs">Urutan (Sort)</label>
            <input type="number" name="sort_order" class="form-input text-xs" value="<?php echo (int)$p['sort_order']; ?>">
          </div>

          <div class="md:col-span-2">
            <label class="form-label text-xs">Cover Eyebrow</label>
            <input type="text" name="cover_eyebrow" class="form-input text-xs" value="<?php echo h($p['cover_eyebrow']); ?>">
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">Cover Title</label>
            <input type="text" name="cover_title" class="form-input text-xs" value="<?php echo h($p['cover_title']); ?>">
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">Cover Subtitle</label>
            <input type="text" name="cover_subtitle" class="form-input text-xs" value="<?php echo h($p['cover_subtitle']); ?>">
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">URL Gambar Cover</label>
            <input type="text" name="cover_image" class="form-input text-xs" value="<?php echo h($p['cover_image']); ?>">
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">SEO Title</label>
            <input type="text" name="seo_title" class="form-input text-xs" value="<?php echo h($p['seo_title']); ?>">
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">SEO Description</label>
            <input type="text" name="seo_description" class="form-input text-xs" value="<?php echo h($p['seo_description']); ?>">
          </div>

          <div class="md:col-span-4 flex flex-wrap gap-5 pt-2 text-xs">
            <label class="inline-flex items-center gap-2">
              <input type="checkbox" name="show_in_topbar" value="1" <?php echo !empty($p['show_in_topbar']) ? 'checked' : ''; ?>>
              Tampil di Topbar
            </label>
            <label class="inline-flex items-center gap-2">
              <input type="checkbox" name="show_in_menu" value="1" <?php echo !empty($p['show_in_menu']) ? 'checked' : ''; ?>>
              Tampil di Menu Drawer
            </label>
            <label class="inline-flex items-center gap-2">
              <input type="checkbox" name="show_in_footer" value="1" <?php echo !empty($p['show_in_footer']) ? 'checked' : ''; ?>>
              Tampil di Footer
            </label>
          </div>
        </div>
      </form>
    <?php endforeach; ?>
  </div>
</div>
