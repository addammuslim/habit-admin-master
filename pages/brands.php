<?php
require_once __DIR__ . '/../config/koneksi.php';

$brands = qAll($conn, "SELECT * FROM brands ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Portofolio Our Brands</h2>
      <p class="text-xs text-[var(--muted)]">Daftar seluruh brand di bawah Habit Group. Klik "Kelola Brand Ini" untuk mengubah menu sidebar ke pengaturan spesifik brand.</p>
    </div>
  </div>

  <!-- Form Tambah Brand Baru -->
  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brands.php" data-refresh-brands="1">
    <input type="hidden" name="action" value="create_brand">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Brand Baru ke Kolektif</h3>
      <button type="submit" class="btn btn-primary btn-sm">Tambah Brand</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Kode Index</label>
        <input type="text" name="index_code" class="form-input text-xs" placeholder="07" required>
      </div>
      <div>
        <label class="form-label text-xs">Nama Brand</label>
        <input type="text" name="name" class="form-input text-xs" placeholder="Nama brand baru" required>
      </div>
      <div>
        <label class="form-label text-xs">Slug URL</label>
        <input type="text" name="slug" class="form-input text-xs font-mono" placeholder="nama-brand-baru" required>
      </div>
      <div>
        <label class="form-label text-xs">Kategori</label>
        <select name="category" class="form-select text-xs">
          <option value="kopi-roti">kopi-roti</option>
          <option value="kuliner">kuliner</option>
          <option value="ruang-vila">ruang-vila</option>
        </select>
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Label Kategori</label>
        <input type="text" name="category_label" class="form-input text-xs" placeholder="Specialty Coffee · Creative Space">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Tagline</label>
        <input type="text" name="tagline" class="form-input text-xs" placeholder="Tagline singkat brand">
      </div>
      <div>
        <label class="form-label text-xs">Lokasi</label>
        <input type="text" name="location" class="form-input text-xs" value="Sukabumi">
      </div>
      <div>
        <label class="form-label text-xs">Jam Operasional</label>
        <input type="text" name="hours" class="form-input text-xs" value="08.00 — 22.00 WIB">
      </div>
      <div>
        <label class="form-label text-xs">Tahun Berdiri</label>
        <input type="text" name="established_year" class="form-input text-xs" value="2026">
      </div>
      <div>
        <label class="form-label text-xs">Cover Image URL</label>
        <input type="text" name="cover_image" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
      </div>
      <div class="md:col-span-4">
        <label class="form-label text-xs">Deskripsi Singkat</label>
        <input type="text" name="short_desc" class="form-input text-xs" placeholder="Deskripsi ringkas untuk daftar brand">
      </div>
    </div>
  </form>

  <!-- Tabel Semua Brand -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar Brand Aktif (<?php echo count($brands); ?>)</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama Brand</th>
            <th>Kategori</th>
            <th>Lokasi & Jam</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($brands as $b): ?>
            <tr>
              <td class="font-mono font-bold"><?php echo h($b['index_code']); ?></td>
              <td>
                <div class="font-bold text-[var(--text)]"><?php echo h($b['name']); ?></div>
                <div class="text-[11px] font-mono text-[var(--muted)]"><?php echo h($b['slug']); ?></div>
              </td>
              <td>
                <span class="badge badge-neutral"><?php echo h($b['category']); ?></span>
                <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo h($b['category_label']); ?></div>
              </td>
              <td>
                <div class="text-xs"><?php echo h($b['location']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($b['hours']); ?></div>
              </td>
              <td>
                <span class="badge <?php echo $b['is_active'] ? 'badge-success' : 'badge-neutral'; ?>">
                  <?php echo $b['is_active'] ? 'Aktif' : 'Nonaktif'; ?>
                </span>
              </td>
              <td class="text-right space-x-1.5">
                <button type="button" class="btn btn-primary btn-sm switch-brand-btn" data-brand-id="<?php echo (int)$b['id']; ?>">
                  Kelola Brand Ini
                </button>
                <button type="button"
                  class="btn btn-danger btn-sm btn-delete-item"
                  data-proses="proses/brand-proses.php"
                  data-action="delete_brand"
                  data-id="<?php echo (int)$b['id']; ?>"
                  data-reload="pages/brands.php"
                  data-refresh-brands="1">
                  Hapus
                </button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
