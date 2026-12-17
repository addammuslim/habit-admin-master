<?php
require_once __DIR__ . '/../config/koneksi.php';

$web = qOne($conn, "SELECT * FROM web_settings WHERE id = 1 LIMIT 1") ?: [];
$triptych_rows = qAll($conn, "SELECT * FROM intro_triptych_cards WHERE setting_id = 1 ORDER BY sort_order ASC");
$triptych = [];
foreach ($triptych_rows as $tr) {
    $triptych[$tr['position_slot']] = $tr;
}
?>
<form class="space-y-6 ajax-form" data-proses="proses/habit-settings-proses.php">
  <input type="hidden" name="action" value="save_web_settings">

  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Web Settings, HQ & Kinetic Intro</h2>
      <p class="text-xs text-[var(--muted)]">Pengaturan global identitas Habit Group, kontak markas pusat, intro triptych, dan banner pembatas.</p>
    </div>
    <button type="submit" class="btn btn-primary">Simpan Semua Pengaturan</button>
  </div>

  <!-- 1. Identitas Website & SEO -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">1. Identitas Website & SEO Global</h3>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label">Nama Situs</label>
        <input type="text" name="site_name" class="form-input" value="<?php echo h($web['site_name'] ?? ''); ?>" required>
      </div>
      <div>
        <label class="form-label">Tagline Situs</label>
        <input type="text" name="site_tagline" class="form-input" value="<?php echo h($web['site_tagline'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Meta Title</label>
        <input type="text" name="meta_title" class="form-input" value="<?php echo h($web['meta_title'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Tema Bawaan Website</label>
        <select name="default_theme" class="form-select">
          <option value="dark" <?php echo ($web['default_theme'] ?? 'dark') === 'dark' ? 'selected' : ''; ?>>Dark</option>
          <option value="light" <?php echo ($web['default_theme'] ?? 'dark') === 'light' ? 'selected' : ''; ?>>Light</option>
        </select>
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Meta Description</label>
        <textarea name="meta_description" rows="2" class="form-textarea"><?php echo h($web['meta_description'] ?? ''); ?></textarea>
      </div>
      <div class="md:col-span-2">
        <label class="form-label">OG Image URL</label>
        <input type="text" name="og_image_url" class="form-input" value="<?php echo h($web['og_image_url'] ?? ''); ?>">
      </div>
    </div>
  </div>

  <!-- 2. Habit Group HQ & Footer -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">2. Identitas HQ & Footer Global</h3>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label">HQ Eyebrow</label>
        <input type="text" name="hq_eyebrow" class="form-input" value="<?php echo h($web['hq_eyebrow'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Lokasi Singkat HQ</label>
        <input type="text" name="hq_location_short" class="form-input" value="<?php echo h($web['hq_location_short'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Email HQ</label>
        <input type="email" name="hq_email" class="form-input" value="<?php echo h($web['hq_email'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Telepon / WhatsApp HQ</label>
        <input type="text" name="hq_phone" class="form-input" value="<?php echo h($web['hq_phone'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Alamat Lengkap HQ</label>
        <textarea name="hq_address" rows="2" class="form-textarea"><?php echo h($web['hq_address'] ?? ''); ?></textarea>
      </div>
      <div>
        <label class="form-label">Footer Headline</label>
        <input type="text" name="footer_headline" class="form-input" value="<?php echo h($web['footer_headline'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Footer CTA Label</label>
        <input type="text" name="footer_cta_label" class="form-input" value="<?php echo h($web['footer_cta_label'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Copyright Footer</label>
        <input type="text" name="footer_copyright" class="form-input" value="<?php echo h($web['footer_copyright'] ?? ''); ?>">
      </div>
    </div>
  </div>

  <!-- 3. Kinetic Intro & Triptych Cards -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">3. Kinetic Intro & Kartu Triptych</h3>
      <label class="inline-flex items-center gap-2 text-xs font-semibold">
        <input type="checkbox" name="intro_enabled" value="1" <?php echo !empty($web['intro_enabled']) ? 'checked' : ''; ?>>
        Aktifkan Intro
      </label>
    </div>
    <div class="card-body space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="form-label">Intro Eyebrow</label>
          <input type="text" name="intro_eyebrow" class="form-input" value="<?php echo h($web['intro_eyebrow'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label">Word 1</label>
          <input type="text" name="intro_word_1" class="form-input" value="<?php echo h($web['intro_word_1'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label">Word 2</label>
          <input type="text" name="intro_word_2" class="form-input" value="<?php echo h($web['intro_word_2'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label">Footer Kiri Intro</label>
          <input type="text" name="intro_footer_left" class="form-input" value="<?php echo h($web['intro_footer_left'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label">Footer Kanan Intro</label>
          <input type="text" name="intro_footer_right" class="form-input" value="<?php echo h($web['intro_footer_right'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label">Durasi Intro (ms)</label>
          <input type="number" name="intro_duration_ms" class="form-input" value="<?php echo (int)($web['intro_duration_ms'] ?? 2650); ?>">
        </div>
        <div class="md:col-span-3">
          <label class="form-label">Background Image Intro</label>
          <input type="text" name="intro_bg_image" class="form-input" value="<?php echo h($web['intro_bg_image'] ?? ''); ?>">
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[var(--border)]">
        <?php foreach (['left' => 'Kartu Kiri', 'center' => 'Kartu Tengah', 'right' => 'Kartu Kanan'] as $slot => $label_slot):
          $card = $triptych[$slot] ?? ['label' => '', 'image_url' => '']; ?>
          <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-2.5">
            <div class="text-xs font-bold text-[var(--text)]"><?php echo h($label_slot); ?></div>
            <div>
              <label class="form-label text-[11px]">Label Kartu</label>
              <input type="text" name="triptych_label_<?php echo $slot; ?>" class="form-input text-xs" value="<?php echo h($card['label']); ?>">
            </div>
            <div>
              <label class="form-label text-[11px]">URL Gambar</label>
              <input type="text" name="triptych_image_<?php echo $slot; ?>" class="form-input text-xs" value="<?php echo h($card['image_url']); ?>">
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>

  <!-- 4. Coming Soon, Divider & Newsletter -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">4. Coming Soon Banner, Atmospheric Divider & Newsletter</h3>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label">Coming Soon Badge</label>
        <input type="text" name="coming_soon_badge" class="form-input" value="<?php echo h($web['coming_soon_badge'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Coming Soon CTA Label</label>
        <input type="text" name="coming_soon_cta_label" class="form-input" value="<?php echo h($web['coming_soon_cta_label'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Coming Soon Headline</label>
        <input type="text" name="coming_soon_headline" class="form-input" value="<?php echo h($web['coming_soon_headline'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Coming Soon Description</label>
        <textarea name="coming_soon_description" rows="2" class="form-textarea"><?php echo h($web['coming_soon_description'] ?? ''); ?></textarea>
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Coming Soon Image URL</label>
        <input type="text" name="coming_soon_bg_image" class="form-input" value="<?php echo h($web['coming_soon_bg_image'] ?? ''); ?>">
      </div>

      <div>
        <label class="form-label">Divider Eyebrow</label>
        <input type="text" name="divider_eyebrow" class="form-input" value="<?php echo h($web['divider_eyebrow'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Divider Image URL</label>
        <input type="text" name="divider_bg_image" class="form-input" value="<?php echo h($web['divider_bg_image'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Divider Headline</label>
        <input type="text" name="divider_headline" class="form-input" value="<?php echo h($web['divider_headline'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label">Divider Subcopy</label>
        <textarea name="divider_subcopy" rows="2" class="form-textarea"><?php echo h($web['divider_subcopy'] ?? ''); ?></textarea>
      </div>

      <div>
        <label class="form-label">Newsletter Eyebrow</label>
        <input type="text" name="newsletter_eyebrow" class="form-input" value="<?php echo h($web['newsletter_eyebrow'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label">Newsletter Headline</label>
        <input type="text" name="newsletter_headline" class="form-input" value="<?php echo h($web['newsletter_headline'] ?? ''); ?>">
      </div>
    </div>
  </div>
</form>
