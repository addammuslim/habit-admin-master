<?php
require_once __DIR__ . '/../config/koneksi.php';

$web = qOne($conn, "SELECT * FROM web_settings WHERE id = 1 LIMIT 1") ?: [];
$triptych_rows = qAll($conn, "SELECT * FROM intro_triptych_cards WHERE setting_id = 1 ORDER BY sort_order ASC");
$triptych = [];
foreach ($triptych_rows as $tr) {
    $triptych[$tr['position_slot']] = $tr;
}
?>
<form class="space-y-5 ajax-form" data-proses="proses/habit-settings-proses.php" data-tab-scope="1">
  <input type="hidden" name="action" value="save_web_settings">

  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Web Settings, HQ & Kinetic Intro</h2>
      <p class="text-xs text-[var(--muted)]">Pilih tab di bawah untuk mengatur identitas website, kontak HQ, animasi intro triptych, dan banner global.</p>
    </div>
    <button type="submit" class="btn btn-primary">Simpan Pengaturan</button>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="ws-identity">1. Identitas & SEO</button>
    <button type="button" class="ui-tab-btn" data-tab="ws-hq">2. HQ & Footer</button>
    <button type="button" class="ui-tab-btn" data-tab="ws-intro">3. Kinetic Intro & Triptych</button>
    <button type="button" class="ui-tab-btn" data-tab="ws-banners">4. Banner & Newsletter</button>
  </div>

  <!-- Tab 1: Identitas & SEO -->
  <div class="card ui-tab-panel" data-tab-panel="ws-identity">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Identitas Website & SEO Global</h3>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label text-xs">Nama Situs</label>
        <input type="text" name="site_name" class="form-input text-xs" value="<?php echo h($web['site_name'] ?? ''); ?>" required>
      </div>
      <div>
        <label class="form-label text-xs">Tagline Situs</label>
        <input type="text" name="site_tagline" class="form-input text-xs" value="<?php echo h($web['site_tagline'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Meta Title</label>
        <input type="text" name="meta_title" class="form-input text-xs" value="<?php echo h($web['meta_title'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Tema Bawaan Website</label>
        <select name="default_theme" class="form-select text-xs">
          <option value="dark" <?php echo ($web['default_theme'] ?? 'dark') === 'dark' ? 'selected' : ''; ?>>Dark</option>
          <option value="light" <?php echo ($web['default_theme'] ?? 'dark') === 'light' ? 'selected' : ''; ?>>Light</option>
        </select>
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('meta_description', $web['meta_description'] ?? '', 'Meta Description', '90px'); ?>
      </div>
      <div class="md:col-span-2">
        <?php echo renderImageInput('og_image_url', $web['og_image_url'] ?? '', 'OG Image Share Preview'); ?>
      </div>
    </div>
  </div>

  <!-- Tab 2: HQ & Footer -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ws-hq">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Markas Pusat (HQ) & Footer Global</h3>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label text-xs">HQ Eyebrow</label>
        <input type="text" name="hq_eyebrow" class="form-input text-xs" value="<?php echo h($web['hq_eyebrow'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Lokasi Singkat HQ</label>
        <input type="text" name="hq_location_short" class="form-input text-xs" value="<?php echo h($web['hq_location_short'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Email HQ</label>
        <input type="email" name="hq_email" class="form-input text-xs" value="<?php echo h($web['hq_email'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Telepon / WhatsApp HQ</label>
        <input type="text" name="hq_phone" class="form-input text-xs" value="<?php echo h($web['hq_phone'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('hq_address', $web['hq_address'] ?? '', 'Alamat Lengkap HQ', '90px'); ?>
      </div>
      <div>
        <label class="form-label text-xs">Footer Headline</label>
        <input type="text" name="footer_headline" class="form-input text-xs" value="<?php echo h($web['footer_headline'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Footer CTA Label</label>
        <input type="text" name="footer_cta_label" class="form-input text-xs" value="<?php echo h($web['footer_cta_label'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Copyright Footer</label>
        <input type="text" name="footer_copyright" class="form-input text-xs" value="<?php echo h($web['footer_copyright'] ?? ''); ?>">
      </div>
    </div>
  </div>

  <!-- Tab 3: Kinetic Intro & Triptych Cards -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ws-intro">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Kinetic Intro & Kartu Triptych</h3>
      <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
        <input type="checkbox" name="intro_enabled" value="1" <?php echo !empty($web['intro_enabled']) ? 'checked' : ''; ?>>
        <span>Aktifkan Intro</span>
      </label>
    </div>
    <div class="card-body space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="form-label text-xs">Intro Eyebrow</label>
          <input type="text" name="intro_eyebrow" class="form-input text-xs" value="<?php echo h($web['intro_eyebrow'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label text-xs">Word 1</label>
          <input type="text" name="intro_word_1" class="form-input text-xs" value="<?php echo h($web['intro_word_1'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label text-xs">Word 2</label>
          <input type="text" name="intro_word_2" class="form-input text-xs" value="<?php echo h($web['intro_word_2'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label text-xs">Footer Kiri Intro</label>
          <input type="text" name="intro_footer_left" class="form-input text-xs" value="<?php echo h($web['intro_footer_left'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label text-xs">Footer Kanan Intro</label>
          <input type="text" name="intro_footer_right" class="form-input text-xs" value="<?php echo h($web['intro_footer_right'] ?? ''); ?>">
        </div>
        <div>
          <label class="form-label text-xs">Durasi Intro (ms)</label>
          <input type="number" name="intro_duration_ms" class="form-input text-xs" value="<?php echo (int)($web['intro_duration_ms'] ?? 2650); ?>">
        </div>
        <div class="md:col-span-3">
          <?php echo renderImageInput('intro_bg_image', $web['intro_bg_image'] ?? '', 'Background Image Intro'); ?>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[var(--border)]">
        <?php foreach (['left' => 'Kartu Kiri', 'center' => 'Kartu Tengah', 'right' => 'Kartu Kanan'] as $slot => $label_slot):
          $card = $triptych[$slot] ?? ['label' => '', 'image_url' => '']; ?>
          <div class="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] space-y-3">
            <div class="text-xs font-bold text-[var(--text)]"><?php echo h($label_slot); ?></div>
            <div>
              <label class="form-label text-xs">Label Kartu</label>
              <input type="text" name="triptych_label_<?php echo $slot; ?>" class="form-input text-xs" value="<?php echo h($card['label']); ?>">
            </div>
            <?php echo renderImageInput('triptych_image_' . $slot, $card['image_url'], 'Gambar Kartu'); ?>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>

  <!-- Tab 4: Coming Soon, Divider & Newsletter -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ws-banners">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Coming Soon Banner, Atmospheric Divider & Newsletter</h3>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label text-xs">Coming Soon Badge</label>
        <input type="text" name="coming_soon_badge" class="form-input text-xs" value="<?php echo h($web['coming_soon_badge'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Coming Soon CTA Label</label>
        <input type="text" name="coming_soon_cta_label" class="form-input text-xs" value="<?php echo h($web['coming_soon_cta_label'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Coming Soon Headline</label>
        <input type="text" name="coming_soon_headline" class="form-input text-xs" value="<?php echo h($web['coming_soon_headline'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('coming_soon_description', $web['coming_soon_description'] ?? '', 'Coming Soon Description', '100px'); ?>
      </div>
      <div class="md:col-span-2">
        <?php echo renderImageInput('coming_soon_bg_image', $web['coming_soon_bg_image'] ?? '', 'Background Coming Soon Banner'); ?>
      </div>
      <div>
        <label class="form-label text-xs">Divider Eyebrow</label>
        <input type="text" name="divider_eyebrow" class="form-input text-xs" value="<?php echo h($web['divider_eyebrow'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Divider Headline</label>
        <input type="text" name="divider_headline" class="form-input text-xs" value="<?php echo h($web['divider_headline'] ?? ''); ?>">
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('divider_subcopy', $web['divider_subcopy'] ?? '', 'Divider Subcopy', '100px'); ?>
      </div>
      <div class="md:col-span-2">
        <?php echo renderImageInput('divider_bg_image', $web['divider_bg_image'] ?? '', 'Background Atmospheric Divider'); ?>
      </div>
      <div>
        <label class="form-label text-xs">Newsletter Eyebrow</label>
        <input type="text" name="newsletter_eyebrow" class="form-input text-xs" value="<?php echo h($web['newsletter_eyebrow'] ?? ''); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Newsletter Headline</label>
        <input type="text" name="newsletter_headline" class="form-input text-xs" value="<?php echo h($web['newsletter_headline'] ?? ''); ?>">
      </div>
    </div>
  </div>
</form>
