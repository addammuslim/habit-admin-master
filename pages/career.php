<?php
require_once __DIR__ . '/../config/koneksi.php';

$careers = qAll($conn, "SELECT * FROM careers ORDER BY sort_order ASC, id ASC");
$culture = qAll($conn, "SELECT * FROM career_culture_cards ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Career, Lowongan & Budaya Kerja</h2>
      <p class="text-xs text-[var(--muted)]">Kelola posisi lowongan aktif, syarat kualifikasi tiap posisi, serta kartu budaya kerja Habit Group.</p>
    </div>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="cr-jobs">Lowongan Kerja <span class="ui-tab-count"><?php echo count($careers); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="cr-culture">Kartu Budaya Kerja <span class="ui-tab-count"><?php echo count($culture); ?></span></button>
  </div>

  <!-- Tab 1: Lowongan -->
  <div class="card ui-tab-panel" data-tab-panel="cr-jobs">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar Lowongan Kerja</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="career">+ Tambah Lowongan</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Posisi & Lokasi</th>
            <th>Departemen</th>
            <th>Penempatan Brand</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($careers)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada lowongan kerja.</td></tr>
          <?php else: foreach ($careers as $c): ?>
            <tr>
              <td>
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($c['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($c['employment_type'] . ' · ' . $c['location']); ?></div>
              </td>
              <td><span class="badge badge-neutral text-[11px]"><?php echo h($c['department']); ?></span></td>
              <td class="text-xs"><?php echo h($c['brand_label']); ?></td>
              <td>
                <span class="badge <?php echo $c['is_open'] ? 'badge-success' : 'badge-neutral'; ?>">
                  <?php echo $c['is_open'] ? 'Dibuka' : 'Ditutup'; ?>
                </span>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="career" data-row="<?php echo h(json_encode($c, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-secondary btn-sm btn-edit-career" data-id="<?php echo (int)$c['id']; ?>">Syarat</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_career" data-id="<?php echo (int)$c['id']; ?>" data-reload="pages/career.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Tab 2: Budaya Kerja -->
  <div class="card ui-tab-panel hidden" data-tab-panel="cr-culture">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Kartu Budaya Kerja</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="culture_card">+ Tambah Kartu Budaya</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <?php if (empty($culture)): ?>
        <div class="md:col-span-3 text-center text-xs text-[var(--muted)] py-6">Belum ada kartu budaya kerja.</div>
      <?php else: foreach ($culture as $cc): ?>
        <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] overflow-hidden flex flex-col">
          <img src="<?php echo h($cc['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-full h-36 object-cover border-b border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
          <div class="p-3.5 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-[var(--text)] truncate"><?php echo h($cc['title']); ?></div>
              <div class="text-[11px] text-[var(--muted)]">Urutan #<?php echo (int)$cc['sort_order']; ?></div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="culture_card" data-row="<?php echo h(json_encode($cc, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
              <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_culture_card" data-id="<?php echo (int)$cc['id']; ?>" data-reload="pages/career.php">Hapus</button>
            </div>
          </div>
        </div>
      <?php endforeach; endif; ?>
    </div>
  </div>
</div>
