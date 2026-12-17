<?php
require_once __DIR__ . '/../config/koneksi.php';

$sections = qAll($conn, "SELECT * FROM home_sections ORDER BY id ASC");
$slides = qAll($conn, "SELECT cs.*, b.name AS brand_name FROM cinema_slides cs LEFT JOIN brands b ON cs.brand_id = b.id ORDER BY cs.sort_order ASC, cs.id ASC");
$brands = qAll($conn, "SELECT id, name FROM brands ORDER BY sort_order ASC");
?>
<div class="space-y-8">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">Home Sections & Cinema Hero Slider</h2>
    <p class="text-xs text-[var(--muted)]">Edit blok copy di halaman Beranda Habit Group serta kelola slide hero utama (`cinema_slides`).</p>
  </div>

  <!-- Bagian 1: Home Cinema Slides -->
  <div class="card">
    <div class="card-header">
      <div>
        <h3 class="text-sm font-bold text-[var(--text)]">Cinema Hero Slides (6 Slide Beranda)</h3>
        <p class="text-xs text-[var(--muted)]">Tambah atau ubah urutan visual slide utama pada halaman depan.</p>
      </div>
    </div>
    <div class="card-body space-y-5">
      <form class="p-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] grid grid-cols-1 md:grid-cols-6 gap-3 ajax-form" data-proses="proses/habit-settings-proses.php" data-reload="pages/home-sections.php">
        <input type="hidden" name="action" value="save_cinema_slide">
        <input type="hidden" name="id" value="0">
        <div class="md:col-span-6 text-xs font-bold text-[var(--text)]">+ Tambah Slide Baru</div>
        <div>
          <label class="form-label text-[11px]">Kode</label>
          <input type="text" name="index_code" class="form-input text-xs" placeholder="07" required>
        </div>
        <div>
          <label class="form-label text-[11px]">Brand Terkait</label>
          <select name="brand_id" class="form-select text-xs">
            <option value="">Habit Group (Umum)</option>
            <?php foreach ($brands as $b): ?>
              <option value="<?php echo (int)$b['id']; ?>"><?php echo h($b['name']); ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="md:col-span-2">
          <label class="form-label text-[11px]">Label Lokasi</label>
          <input type="text" name="location_label" class="form-input text-xs" placeholder="Nama Brand · Lokasi" required>
        </div>
        <div>
          <label class="form-label text-[11px]">Urutan</label>
          <input type="number" name="sort_order" class="form-input text-xs" value="7">
        </div>
        <div class="flex items-end">
          <label class="inline-flex items-center gap-2 text-xs pb-2">
            <input type="checkbox" name="is_active" value="1" checked> Aktif
          </label>
        </div>
        <div class="md:col-span-3">
          <label class="form-label text-[11px]">URL Gambar Slide</label>
          <input type="text" name="image_url" class="form-input text-xs" placeholder="/assets/images/artisan_coffee.jpg" required>
        </div>
        <div class="md:col-span-2">
          <label class="form-label text-[11px]">Alt Text</label>
          <input type="text" name="alt_text" class="form-input text-xs" placeholder="Deskripsi singkat slide">
        </div>
        <div class="flex items-end">
          <button type="submit" class="btn btn-primary btn-sm w-full">Tambah Slide</button>
        </div>
      </form>

      <div class="table-container border border-[var(--border)]">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Label Lokasi</th>
              <th>Brand</th>
              <th>Gambar & Alt</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($slides as $s): ?>
              <tr>
                <td class="font-mono font-bold"><?php echo h($s['index_code']); ?></td>
                <td class="font-semibold"><?php echo h($s['location_label']); ?></td>
                <td><?php echo h($s['brand_name'] ?? 'Habit Group'); ?></td>
                <td class="max-w-xs">
                  <div class="text-xs truncate font-mono text-[var(--muted)]"><?php echo h($s['image_url']); ?></div>
                  <div class="text-[11px] truncate"><?php echo h($s['alt_text']); ?></div>
                </td>
                <td>
                  <span class="badge <?php echo $s['is_active'] ? 'badge-success' : 'badge-neutral'; ?>">
                    <?php echo $s['is_active'] ? 'Aktif' : 'Nonaktif'; ?>
                  </span>
                </td>
                <td class="text-right">
                  <button type="button"
                    class="btn btn-danger btn-sm btn-delete-item"
                    data-proses="proses/habit-settings-proses.php"
                    data-action="delete_cinema_slide"
                    data-id="<?php echo (int)$s['id']; ?>"
                    data-reload="pages/home-sections.php">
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

  <!-- Bagian 2: Copy Blocks Home Sections -->
  <div class="space-y-4">
    <h3 class="text-sm font-bold text-[var(--text)]">Copy Block Section Beranda (8 Blok)</h3>
    <?php foreach ($sections as $sec): ?>
      <form class="card ajax-form" data-proses="proses/habit-settings-proses.php">
        <input type="hidden" name="action" value="save_home_section">
        <input type="hidden" name="id" value="<?php echo (int)$sec['id']; ?>">

        <div class="card-header">
          <div class="flex items-center gap-2">
            <span class="badge badge-neutral font-mono"><?php echo h($sec['section_key']); ?></span>
            <label class="inline-flex items-center gap-1.5 text-xs">
              <input type="checkbox" name="is_active" value="1" <?php echo !empty($sec['is_active']) ? 'checked' : ''; ?>>
              Aktif
            </label>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Simpan Section</button>
        </div>

        <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label class="form-label text-xs">Eyebrow</label>
            <input type="text" name="eyebrow" class="form-input text-xs" value="<?php echo h($sec['eyebrow']); ?>">
          </div>
          <div>
            <label class="form-label text-xs">Headline</label>
            <input type="text" name="headline" class="form-input text-xs" value="<?php echo h($sec['headline']); ?>" required>
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">Deskripsi</label>
            <textarea name="description" rows="2" class="form-textarea text-xs"><?php echo h($sec['description']); ?></textarea>
          </div>
          <div>
            <label class="form-label text-xs">Label Tombol (CTA)</label>
            <input type="text" name="cta_label" class="form-input text-xs" value="<?php echo h($sec['cta_label']); ?>">
          </div>
          <div>
            <label class="form-label text-xs">URL Tombol (CTA)</label>
            <input type="text" name="cta_url" class="form-input text-xs font-mono" value="<?php echo h($sec['cta_url']); ?>">
          </div>
          <div class="md:col-span-2">
            <label class="form-label text-xs">URL Gambar Section (opsional)</label>
            <input type="text" name="image_url" class="form-input text-xs" value="<?php echo h($sec['image_url']); ?>">
          </div>
        </div>
      </form>
    <?php endforeach; ?>
  </div>
</div>
