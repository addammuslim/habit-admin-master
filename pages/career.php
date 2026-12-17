<?php
require_once __DIR__ . '/../config/koneksi.php';

$careers = qAll($conn, "SELECT * FROM careers ORDER BY sort_order ASC, id ASC");
$culture = qAll($conn, "SELECT * FROM career_culture_cards ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">Career, Lowongan & Budaya Kerja</h2>
    <p class="text-xs text-[var(--muted)]">Kelola lowongan kerja aktif di seluruh kolektif Habit Group, kualifikasi pelamar, dan kartu budaya kerja.</p>
  </div>

  <!-- Form Tambah / Edit Lowongan -->
  <form id="form-career-main" class="card ajax-form" data-proses="proses/career-proses.php" data-reload="pages/career.php">
    <input type="hidden" name="action" value="save_career">
    <input type="hidden" name="id" id="career-id" value="0">

    <div class="card-header">
      <h3 id="career-form-heading" class="text-sm font-bold text-[var(--text)]">+ Tambah Lowongan Baru</h3>
      <div class="flex items-center gap-2">
        <button type="button" id="btn-reset-career-form" class="btn btn-secondary btn-sm">Reset Form</button>
        <button type="submit" class="btn btn-primary btn-sm">Simpan Lowongan</button>
      </div>
    </div>

    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Posisi / Judul</label>
        <input type="text" name="title" id="career-title" class="form-input text-xs" required>
      </div>
      <div>
        <label class="form-label text-xs">Slug URL</label>
        <input type="text" name="slug" id="career-slug" class="form-input text-xs font-mono" required>
      </div>
      <div>
        <label class="form-label text-xs">Departemen</label>
        <select name="department" id="career-department" class="form-select text-xs">
          <option value="coffee">coffee</option>
          <option value="kitchen">kitchen</option>
          <option value="hospitality">hospitality</option>
          <option value="hq">hq</option>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Tipe Kerja</label>
        <input type="text" name="employment_type" id="career-employment" class="form-input text-xs" value="Full-time">
      </div>

      <div class="md:col-span-2">
        <label class="form-label text-xs">Label Brand / Penempatan</label>
        <input type="text" name="brand_label" id="career-brand-label" class="form-input text-xs" placeholder="Someware & Habbit Coffee">
      </div>
      <div>
        <label class="form-label text-xs">Lokasi</label>
        <input type="text" name="location" id="career-location" class="form-input text-xs" value="Sukabumi">
      </div>
      <div class="flex items-end pb-2">
        <label class="inline-flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" name="is_open" id="career-is-open" value="1" checked> Lowongan Dibuka
        </label>
      </div>

      <div class="md:col-span-4">
        <label class="form-label text-xs">Ringkasan Tugas</label>
        <textarea name="summary" id="career-summary" rows="2" class="form-textarea text-xs"></textarea>
      </div>
    </div>
  </form>

  <!-- Tabel Lowongan -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar Lowongan (<?php echo count($careers); ?>)</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr><th>Posisi</th><th>Departemen & Brand</th><th>Lokasi</th><th>Status</th><th class="text-right">Aksi</th></tr>
        </thead>
        <tbody>
          <?php foreach ($careers as $c): ?>
            <tr>
              <td>
                <div class="font-bold"><?php echo h($c['title']); ?></div>
                <div class="text-[11px] font-mono text-[var(--muted)]"><?php echo h($c['employment_type']); ?></div>
              </td>
              <td>
                <span class="badge badge-neutral"><?php echo h($c['department']); ?></span>
                <div class="text-xs text-[var(--muted)] mt-0.5"><?php echo h($c['brand_label']); ?></div>
              </td>
              <td class="text-xs"><?php echo h($c['location']); ?></td>
              <td>
                <span class="badge <?php echo $c['is_open'] ? 'badge-success' : 'badge-neutral'; ?>">
                  <?php echo $c['is_open'] ? 'Dibuka' : 'Ditutup'; ?>
                </span>
              </td>
              <td class="text-right space-x-1">
                <button type="button" class="btn btn-secondary btn-sm btn-edit-career" data-id="<?php echo (int)$c['id']; ?>">Edit & Syarat</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_career" data-id="<?php echo (int)$c['id']; ?>" data-reload="pages/career.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Kartu Budaya Kerja -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Kartu Budaya Kerja (`career_culture_cards`)</h3>
    </div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/career-proses.php" data-reload="pages/career.php">
        <input type="hidden" name="action" value="save_culture_card">
        <input type="hidden" name="id" value="0">
        <input type="text" name="title" class="form-input text-xs" placeholder="Judul budaya kerja" required>
        <input type="text" name="image_url" class="form-input text-xs md:col-span-2" placeholder="URL Gambar" required>
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah Kartu</button>
      </form>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <?php foreach ($culture as $cc): ?>
          <div class="p-3 rounded-lg border border-[var(--border)] flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold truncate"><?php echo h($cc['title']); ?></div>
              <div class="text-[10px] font-mono text-[var(--muted)] truncate"><?php echo h($cc['image_url']); ?></div>
            </div>
            <button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_culture_card" data-id="<?php echo (int)$cc['id']; ?>" data-reload="pages/career.php">Hapus</button>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</div>
