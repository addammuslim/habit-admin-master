<?php
require_once __DIR__ . '/../config/koneksi.php';

$sections = qAll($conn, "SELECT * FROM home_sections ORDER BY id ASC");
$slides   = qAll($conn, "SELECT cs.*, b.name AS brand_name FROM cinema_slides cs LEFT JOIN brands b ON cs.brand_id = b.id ORDER BY cs.sort_order ASC, cs.id ASC");
?>
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Home Sections & Cinema Hero Slider</h2>
      <p class="text-xs text-[var(--muted)]">Kelola slide hero utama halaman depan serta 8 blok copy section beranda.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="cinema_slide">
      + Tambah Slide Hero
    </button>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="hs-slides">
      Cinema Hero Slider <span class="ui-tab-count"><?php echo count($slides); ?></span>
    </button>
    <button type="button" class="ui-tab-btn" data-tab="hs-blocks">
      Copy Blocks Beranda <span class="ui-tab-count"><?php echo count($sections); ?></span>
    </button>
  </div>

  <!-- Tab 1: Cinema Slides -->
  <div class="card ui-tab-panel" data-tab-panel="hs-slides">
    <div class="card-header">
      <div>
        <h3 class="text-sm font-bold text-[var(--text)]">Daftar Cinema Hero Slides</h3>
        <p class="text-xs text-[var(--muted)]">Slide foto yang berganti pada hero utama halaman beranda.</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="cinema_slide">
        + Tambah Slide
      </button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Preview</th>
            <th>Kode</th>
            <th>Label Lokasi & Alt</th>
            <th>Brand Terkait</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($slides as $sl): ?>
            <tr>
              <td>
                <img src="<?php echo h($sl['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              </td>
              <td class="font-mono font-bold text-xs"><?php echo h($sl['index_code']); ?></td>
              <td class="max-w-xs">
                <div class="font-semibold text-xs text-[var(--text)]"><?php echo h($sl['location_label']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h($sl['alt_text']); ?></div>
              </td>
              <td class="text-xs"><?php echo h($sl['brand_name'] ?? 'Habit Group'); ?></td>
              <td>
                <span class="badge <?php echo $sl['is_active'] ? 'badge-success' : 'badge-neutral'; ?>">
                  <?php echo $sl['is_active'] ? 'Aktif' : 'Nonaktif'; ?>
                </span>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="cinema_slide" data-row="<?php echo h(json_encode($sl, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/habit-settings-proses.php" data-action="delete_cinema_slide" data-id="<?php echo (int)$sl['id']; ?>" data-reload="pages/home-sections.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Tab 2: Copy Blocks Beranda -->
  <div class="card ui-tab-panel hidden" data-tab-panel="hs-blocks">
    <div class="card-header">
      <div>
        <h3 class="text-sm font-bold text-[var(--text)]">Copy Blocks Beranda (<?php echo count($sections); ?> Blok)</h3>
        <p class="text-xs text-[var(--muted)]">Klik Edit untuk mengubah judul, deskripsi, tombol CTA, dan gambar section.</p>
      </div>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Preview</th>
            <th>Section Key</th>
            <th>Eyebrow & Headline</th>
            <th>Tombol CTA</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($sections as $sec): ?>
            <tr>
              <td>
                <?php if (!empty($sec['image_url'])): ?>
                  <img src="<?php echo h($sec['image_url']); ?>" alt="" class="w-14 h-10 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
                <?php else: ?>
                  <div class="w-14 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-center text-[10px] text-[var(--muted)]">Teks</div>
                <?php endif; ?>
              </td>
              <td><span class="badge badge-neutral font-mono text-[11px]"><?php echo h($sec['section_key']); ?></span></td>
              <td class="max-w-sm">
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($sec['eyebrow']); ?></div>
                <div class="text-xs font-bold text-[var(--text)] truncate"><?php echo h($sec['headline']); ?></div>
              </td>
              <td class="text-xs">
                <div class="font-medium"><?php echo h($sec['cta_label'] ?: '-'); ?></div>
                <div class="text-[11px] font-mono text-[var(--muted)]"><?php echo h($sec['cta_url'] ?: '-'); ?></div>
              </td>
              <td>
                <span class="badge <?php echo $sec['is_active'] ? 'badge-success' : 'badge-neutral'; ?>">
                  <?php echo $sec['is_active'] ? 'Aktif' : 'Nonaktif'; ?>
                </span>
              </td>
              <td class="text-right">
                <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="home_section" data-row="<?php echo h(json_encode($sec, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
