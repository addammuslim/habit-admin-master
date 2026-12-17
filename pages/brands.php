<?php
require_once __DIR__ . '/../config/koneksi.php';

$brands = qAll($conn, "SELECT * FROM brands ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Portofolio Our Brands (<?php echo count($brands); ?>)</h2>
      <p class="text-xs text-[var(--muted)]">Klik "Edit & Kelola" untuk membuka ruang kerja khusus brand (profil, galeri, crew, menu, dan paket acara).</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_create">
      + Tambah Brand Baru
    </button>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Cover</th>
            <th>Kode</th>
            <th>Nama Brand & Slug</th>
            <th>Kategori</th>
            <th>Lokasi & Jam</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($brands as $b): ?>
            <tr>
              <td>
                <img src="<?php echo h($b['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              </td>
              <td class="font-mono font-bold text-xs"><?php echo h($b['index_code']); ?></td>
              <td>
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($b['name']); ?></div>
                <div class="text-[11px] font-mono text-[var(--muted)]">/brand/<?php echo h($b['slug']); ?></div>
              </td>
              <td>
                <span class="badge badge-neutral text-[10px]"><?php echo h($b['category']); ?></span>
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
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-primary btn-sm switch-brand-btn" data-brand-id="<?php echo (int)$b['id']; ?>">Edit & Kelola</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand" data-id="<?php echo (int)$b['id']; ?>" data-reload="pages/brands.php" data-refresh-brands="1">Hapus</button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
