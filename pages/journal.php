<?php
require_once __DIR__ . '/../config/koneksi.php';

$journals = qAll($conn, "SELECT * FROM journals ORDER BY published_date DESC, id DESC");
?>
<div class="space-y-6">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">Habit Journal (Artikel & Editorial)</h2>
    <p class="text-xs text-[var(--muted)]">Kelola artikel Ruang & Arsitektur atau Dapur & Rasa, tentukan penempatan di beranda (`lead` / `pair`), serta sub-bagian & poin ringkas.</p>
  </div>

  <!-- Form Tulis / Edit Journal -->
  <form id="form-journal-main" class="card ajax-form" data-proses="proses/journal-proses.php" data-reload="pages/journal.php">
    <input type="hidden" name="action" value="save_journal">
    <input type="hidden" name="id" id="journal-id" value="0">

    <div class="card-header">
      <h3 id="journal-form-heading" class="text-sm font-bold text-[var(--text)]">+ Tulis Artikel Journal Baru</h3>
      <div class="flex items-center gap-2">
        <button type="button" id="btn-reset-journal-form" class="btn btn-secondary btn-sm">Reset Form</button>
        <button type="submit" class="btn btn-primary btn-sm">Simpan Artikel</button>
      </div>
    </div>

    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Kode Index</label>
        <input type="text" name="index_code" id="journal-index-code" class="form-input text-xs" value="07" required>
      </div>
      <div>
        <label class="form-label text-xs">Slug URL</label>
        <input type="text" name="slug" id="journal-slug" class="form-input text-xs font-mono" placeholder="judul-artikel-baru" required>
      </div>
      <div>
        <label class="form-label text-xs">Kategori</label>
        <select name="category" id="journal-category" class="form-select text-xs">
          <option value="ruang">ruang (Ruang & Arsitektur)</option>
          <option value="rasa">rasa (Dapur & Rasa)</option>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Slot Beranda</label>
        <select name="home_slot" id="journal-home-slot" class="form-select text-xs">
          <option value="none">none (Hanya di /journal)</option>
          <option value="lead">lead (Artikel Utama Home)</option>
          <option value="pair">pair (2 Artikel Pendamping Home)</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <label class="form-label text-xs">Judul Artikel</label>
        <input type="text" name="title" id="journal-title" class="form-input text-xs" placeholder="Judul lengkap artikel" required>
      </div>
      <div>
        <label class="form-label text-xs">Brand Tag</label>
        <input type="text" name="brand_tag" id="journal-brand-tag" class="form-input text-xs" placeholder="Someware Coffee · Riset Ruang">
      </div>
      <div>
        <label class="form-label text-xs">Status Publikasi</label>
        <select name="status" id="journal-status" class="form-select text-xs">
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <label class="form-label text-xs">Subjudul</label>
        <input type="text" name="subtitle" id="journal-subtitle" class="form-input text-xs">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Kutipan Ringkas (Excerpt)</label>
        <input type="text" name="excerpt" id="journal-excerpt" class="form-input text-xs">
      </div>

      <div>
        <label class="form-label text-xs">Lokasi</label>
        <input type="text" name="location_label" id="journal-location" class="form-input text-xs" value="Sukabumi">
      </div>
      <div>
        <label class="form-label text-xs">Tanggal Terbit</label>
        <input type="date" name="published_date" id="journal-date" class="form-input text-xs" value="<?php echo date('Y-m-d'); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Label Tanggal</label>
        <input type="text" name="published_date_label" id="journal-date-label" class="form-input text-xs" value="<?php echo date('d M Y'); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Waktu Baca</label>
        <input type="text" name="read_time" id="journal-read-time" class="form-input text-xs" value="4 mnt baca">
      </div>

      <div>
        <label class="form-label text-xs">Nama Penulis</label>
        <input type="text" name="author_name" id="journal-author-name" class="form-input text-xs" value="Nadia Kusuma">
      </div>
      <div>
        <label class="form-label text-xs">Peran Penulis</label>
        <input type="text" name="author_role" id="journal-author-role" class="form-input text-xs" value="Creative Director, Habit Group">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">URL Cover Image</label>
        <input type="text" name="cover_image" id="journal-cover" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
      </div>

      <div class="md:col-span-4">
        <label class="form-label text-xs">Paragraf Pembuka</label>
        <textarea name="opening_paragraphs" id="journal-opening" rows="3" class="form-textarea text-xs" placeholder="Pisahkan antar paragraf dengan baris kosong..."></textarea>
      </div>
      <div class="md:col-span-3">
        <label class="form-label text-xs">Pull Quote (Opsional)</label>
        <input type="text" name="pull_quote" id="journal-quote" class="form-input text-xs">
      </div>
      <div>
        <label class="form-label text-xs">Sumber Quote</label>
        <input type="text" name="pull_quote_cite" id="journal-quote-cite" class="form-input text-xs">
      </div>
    </div>
  </form>

  <!-- Tabel Daftar Artikel -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar Artikel Journal (<?php echo count($journals); ?>)</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Judul & Brand Tag</th>
            <th>Kategori</th>
            <th>Slot Home</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($journals as $j): ?>
            <tr>
              <td class="font-mono font-bold"><?php echo h($j['index_code']); ?></td>
              <td>
                <div class="font-bold text-[var(--text)]"><?php echo h($j['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($j['brand_tag'] . ' · ' . $j['published_date_label']); ?></div>
              </td>
              <td><span class="badge badge-neutral"><?php echo h($j['category_label']); ?></span></td>
              <td><span class="badge <?php echo $j['home_slot'] !== 'none' ? 'badge-primary' : 'badge-neutral'; ?>"><?php echo h($j['home_slot']); ?></span></td>
              <td><span class="badge <?php echo $j['status'] === 'published' ? 'badge-success' : 'badge-warning'; ?>"><?php echo h($j['status']); ?></span></td>
              <td class="text-right space-x-1">
                <button type="button" class="btn btn-secondary btn-sm btn-edit-journal" data-id="<?php echo (int)$j['id']; ?>">Edit / Detail</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/journal-proses.php" data-action="delete_journal" data-id="<?php echo (int)$j['id']; ?>" data-reload="pages/journal.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
