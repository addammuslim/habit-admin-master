<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT * FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
?>
<form class="space-y-6 ajax-form" data-proses="proses/brand-proses.php" data-refresh-brands="1">
  <input type="hidden" name="action" value="save_brand_profile">
  <input type="hidden" name="id" value="<?php echo (int)$brand['id']; ?>">

  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <div class="flex items-center gap-2">
        <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code']); ?></span>
        <span class="badge badge-neutral">Pengaturan Brand Khusus</span>
      </div>
      <h2 class="text-lg font-extrabold text-[var(--text)] mt-1"><?php echo h($brand['name']); ?></h2>
      <p class="text-xs text-[var(--muted)]"><?php echo h($brand['category_label'] . ' · ' . $brand['location']); ?></p>
    </div>
    <button type="submit" class="btn btn-primary">Simpan Profil Brand</button>
  </div>

  <!-- 1. Identitas Dasar -->
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Identitas Dasar & Kategori</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-4">
      <div>
        <label class="form-label text-xs">Kode Index</label>
        <input type="text" name="index_code" class="form-input text-xs" value="<?php echo h($brand['index_code']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Nama Brand</label>
        <input type="text" name="name" class="form-input text-xs" value="<?php echo h($brand['name']); ?>" required>
      </div>
      <div>
        <label class="form-label text-xs">Slug URL</label>
        <input type="text" name="slug" class="form-input text-xs font-mono" value="<?php echo h($brand['slug']); ?>" required>
      </div>
      <div>
        <label class="form-label text-xs">Logo Variant</label>
        <input type="text" name="logo_variant" class="form-input text-xs font-mono" value="<?php echo h($brand['logo_variant']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Kategori</label>
        <select name="category" class="form-select text-xs">
          <option value="kopi-roti" <?php echo $brand['category'] === 'kopi-roti' ? 'selected' : ''; ?>>kopi-roti</option>
          <option value="kuliner" <?php echo $brand['category'] === 'kuliner' ? 'selected' : ''; ?>>kuliner</option>
          <option value="ruang-vila" <?php echo $brand['category'] === 'ruang-vila' ? 'selected' : ''; ?>>ruang-vila</option>
        </select>
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Label Kategori</label>
        <input type="text" name="category_label" class="form-input text-xs" value="<?php echo h($brand['category_label']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Urutan Tampil</label>
        <input type="number" name="sort_order" class="form-input text-xs" value="<?php echo (int)$brand['sort_order']; ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Tagline</label>
        <input type="text" name="tagline" class="form-input text-xs" value="<?php echo h($brand['tagline']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Cover Image URL</label>
        <input type="text" name="cover_image" class="form-input text-xs" value="<?php echo h($brand['cover_image']); ?>">
      </div>
      <div class="md:col-span-4">
        <label class="form-label text-xs">Deskripsi Singkat</label>
        <textarea name="short_desc" rows="2" class="form-textarea text-xs"><?php echo h($brand['short_desc']); ?></textarea>
      </div>
    </div>
  </div>

  <!-- 2. Lokasi, Operasional & Kontak -->
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Lokasi, Operasional & Kontak Brand</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label class="form-label text-xs">Lokasi Singkat</label>
        <input type="text" name="location" class="form-input text-xs" value="<?php echo h($brand['location']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Jam Operasional</label>
        <input type="text" name="hours" class="form-input text-xs" value="<?php echo h($brand['hours']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Tahun Berdiri</label>
        <input type="text" name="established_year" class="form-input text-xs" value="<?php echo h($brand['established_year']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Alamat Lengkap</label>
        <input type="text" name="full_address" class="form-input text-xs" value="<?php echo h($brand['full_address']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Koordinat (Lat, Lng)</label>
        <input type="text" name="coordinates_lat_lng" class="form-input text-xs font-mono" value="<?php echo h($brand['coordinates_lat_lng']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Penanda Wilayah (Landmarks)</label>
        <input type="text" name="district_landmarks" class="form-input text-xs" value="<?php echo h($brand['district_landmarks']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Google Maps URL</label>
        <input type="text" name="maps_url" class="form-input text-xs" value="<?php echo h($brand['maps_url']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Telepon / WhatsApp</label>
        <input type="text" name="phone" class="form-input text-xs" value="<?php echo h($brand['phone']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Email Brand</label>
        <input type="email" name="email" class="form-input text-xs" value="<?php echo h($brand['email']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Instagram Handle</label>
        <input type="text" name="instagram_handle" class="form-input text-xs" value="<?php echo h($brand['instagram_handle']); ?>">
      </div>
    </div>
  </div>

  <!-- 3. Sejarah & About Brand -->
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">3. Narasi Sejarah, About & Section Headers</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="md:col-span-2">
        <label class="form-label text-xs">Headline Sejarah</label>
        <input type="text" name="history_headline" class="form-input text-xs" value="<?php echo h($brand['history_headline']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Cerita Sejarah</label>
        <textarea name="history_text" rows="3" class="form-textarea text-xs"><?php echo h($brand['history_text']); ?></textarea>
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">About Highlight</label>
        <input type="text" name="about_highlight" class="form-input text-xs" value="<?php echo h($brand['about_highlight']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">About Description</label>
        <textarea name="about_description" rows="2" class="form-textarea text-xs"><?php echo h($brand['about_description']); ?></textarea>
      </div>
      <div>
        <label class="form-label text-xs">About Image URL</label>
        <input type="text" name="about_image" class="form-input text-xs" value="<?php echo h($brand['about_image']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Atmosphere Tags (pisahkan dengan |)</label>
        <input type="text" name="atmosphere_tags" class="form-input text-xs" value="<?php echo h($brand['atmosphere_tags']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Crew Quote</label>
        <input type="text" name="crew_quote" class="form-input text-xs" value="<?php echo h($brand['crew_quote']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Crew Showcase Image URL</label>
        <input type="text" name="crew_showcase_image" class="form-input text-xs" value="<?php echo h($brand['crew_showcase_image']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Judul Section Produk</label>
        <input type="text" name="product_section_title" class="form-input text-xs" value="<?php echo h($brand['product_section_title']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Headline Versatility / Acara</label>
        <input type="text" name="versatility_headline" class="form-input text-xs" value="<?php echo h($brand['versatility_headline']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Next Brand Slug</label>
        <input type="text" name="next_brand_slug" class="form-input text-xs font-mono" value="<?php echo h($brand['next_brand_slug']); ?>">
      </div>
      <div class="md:col-span-2 flex flex-wrap gap-6 pt-2 text-xs">
        <label class="inline-flex items-center gap-2">
          <input type="checkbox" name="is_featured_home" value="1" <?php echo !empty($brand['is_featured_home']) ? 'checked' : ''; ?>>
          Tampilkan di Beranda
        </label>
        <label class="inline-flex items-center gap-2">
          <input type="checkbox" name="is_active" value="1" <?php echo !empty($brand['is_active']) ? 'checked' : ''; ?>>
          Status Brand Aktif
        </label>
      </div>
    </div>
  </div>
</form>
