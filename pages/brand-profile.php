<?php
require_once __DIR__ . '/../config/koneksi.php';

$brand_id = (int)($_GET['brand_id'] ?? 1);
$brand = qOne($conn, "SELECT * FROM brands WHERE id = $brand_id LIMIT 1");
if (!$brand) {
    echo '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
    exit;
}
?>
<form class="space-y-5 ajax-form" data-proses="proses/brand-proses.php" data-refresh-brands="1" data-tab-scope="1">
  <input type="hidden" name="action" value="save_brand_profile">
  <input type="hidden" name="id" value="<?php echo (int)$brand['id']; ?>">

  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div class="flex items-center gap-3.5 min-w-0">
      <img src="<?php echo h($brand['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'">
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <span class="badge badge-primary font-mono">#<?php echo h($brand['index_code']); ?></span>
          <span class="badge badge-neutral">Pengaturan Brand Khusus</span>
        </div>
        <h2 class="text-lg font-extrabold text-[var(--text)] mt-0.5 truncate"><?php echo h($brand['name']); ?></h2>
        <p class="text-xs text-[var(--muted)] truncate"><?php echo h($brand['category_label'] . ' · ' . $brand['location']); ?></p>
      </div>
    </div>
    <button type="submit" class="btn btn-primary shrink-0">Simpan Profil Brand</button>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="bp-identity">1. Identitas & Cover</button>
    <button type="button" class="ui-tab-btn" data-tab="bp-location">2. Lokasi & Kontak</button>
    <button type="button" class="ui-tab-btn" data-tab="bp-story">3. Narasi, Tim & Gambar</button>
  </div>

  <!-- Tab 1: Identitas & Cover -->
  <div class="card ui-tab-panel" data-tab-panel="bp-identity">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Identitas Dasar, Kategori & Cover</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="form-label text-xs">Nama Brand</label>
        <input type="text" name="name" class="form-input text-xs" value="<?php echo h($brand['name']); ?>" required>
      </div>
      <div>
        <label class="form-label text-xs">Kategori</label>
        <select name="category" class="form-select text-xs">
          <option value="kopi-roti" <?php echo $brand['category'] === 'kopi-roti' ? 'selected' : ''; ?>>Kopi & Roti (kopi-roti)</option>
          <option value="kuliner" <?php echo $brand['category'] === 'kuliner' ? 'selected' : ''; ?>>Kuliner (kuliner)</option>
          <option value="ruang-vila" <?php echo $brand['category'] === 'ruang-vila' ? 'selected' : ''; ?>>Ruang & Vila (ruang-vila)</option>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Label Kategori <span class="text-[var(--muted)] font-normal">(opsional)</span></label>
        <input type="text" name="category_label" class="form-input text-xs" placeholder="Otomatis jika dikosongkan" value="<?php echo h($brand['category_label']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Tagline</label>
        <input type="text" name="tagline" class="form-input text-xs" value="<?php echo h($brand['tagline']); ?>">
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('short_desc', $brand['short_desc'] ?? '', 'Deskripsi Singkat', '110px'); ?>
      </div>
      <div class="md:col-span-2">
        <?php echo renderImageInput('cover_image', $brand['cover_image'] ?? '', 'Cover Image Brand'); ?>
      </div>
      <div class="md:col-span-2 flex flex-wrap gap-6 pt-2 text-xs">
        <label class="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="is_featured_home" value="1" <?php echo !empty($brand['is_featured_home']) ? 'checked' : ''; ?>>
          <span>Tampilkan di Beranda</span>
        </label>
        <label class="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="is_active" value="1" <?php echo !empty($brand['is_active']) ? 'checked' : ''; ?>>
          <span>Status Brand Aktif</span>
        </label>
      </div>
    </div>
  </div>

  <!-- Tab 2: Lokasi & Kontak -->
  <div class="card ui-tab-panel hidden" data-tab-panel="bp-location">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Lokasi, Operasional & Kontak Brand</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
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
      <div>
        <label class="form-label text-xs">Koordinat (Lat, Lng)</label>
        <input type="text" name="coordinates_lat_lng" class="form-input text-xs font-mono" value="<?php echo h($brand['coordinates_lat_lng']); ?>">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Alamat Lengkap</label>
        <input type="text" name="full_address" class="form-input text-xs" value="<?php echo h($brand['full_address']); ?>">
      </div>
      <div>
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
      <div class="md:col-span-2">
        <label class="form-label text-xs">Instagram Handle</label>
        <input type="text" name="instagram_handle" class="form-input text-xs" value="<?php echo h($brand['instagram_handle']); ?>">
      </div>
    </div>
  </div>

  <!-- Tab 3: Narasi, Tim & Gambar -->
  <div class="card ui-tab-panel hidden" data-tab-panel="bp-story">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Narasi Sejarah, About & Gambar Showcase</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="md:col-span-2">
        <label class="form-label text-xs">Headline Sejarah</label>
        <input type="text" name="history_headline" class="form-input text-xs" value="<?php echo h($brand['history_headline']); ?>">
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('history_text', $brand['history_text'] ?? '', 'Cerita Sejarah', '130px'); ?>
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">About Highlight</label>
        <input type="text" name="about_highlight" class="form-input text-xs" value="<?php echo h($brand['about_highlight']); ?>">
      </div>
      <div class="md:col-span-2">
        <?php echo renderRichEditor('about_description', $brand['about_description'] ?? '', 'About Description', '110px'); ?>
      </div>
      <div>
        <?php echo renderImageInput('about_image', $brand['about_image'] ?? '', 'About Showcase Image'); ?>
      </div>
      <div>
        <?php echo renderImageInput('crew_showcase_image', $brand['crew_showcase_image'] ?? '', 'Crew Showcase Image'); ?>
      </div>
      <div>
        <label class="form-label text-xs">Atmosphere Tags (pisahkan dengan |)</label>
        <input type="text" name="atmosphere_tags" class="form-input text-xs" value="<?php echo h($brand['atmosphere_tags']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Crew Quote</label>
        <input type="text" name="crew_quote" class="form-input text-xs" value="<?php echo h($brand['crew_quote']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Judul Section Produk</label>
        <input type="text" name="product_section_title" class="form-input text-xs" value="<?php echo h($brand['product_section_title']); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Headline Versatility / Acara</label>
        <input type="text" name="versatility_headline" class="form-input text-xs" value="<?php echo h($brand['versatility_headline']); ?>">
      </div>
    </div>
  </div>
</form>
