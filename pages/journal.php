<?php
require_once __DIR__ . '/../config/koneksi.php';

$journals = qAll($conn, "SELECT j.*, COALESCE(u.full_name, j.author_name) AS publisher_name, COALESCE(b.name, j.brand_tag) AS rel_brand_name FROM journals j LEFT JOIN admin_users u ON j.author_user_id = u.id LEFT JOIN brands b ON j.brand_id = b.id ORDER BY j.published_date DESC, j.id DESC");
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">Habit Journal (<?php echo count($journals); ?>)</h2>
      <p class="text-xs text-[var(--muted)]">Kelola artikel Ruang & Arsitektur atau Dapur & Rasa, cover gambar, slot beranda, serta sub-bagian & poin ringkas.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="journal">
      + Tulis Artikel Baru
    </button>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Cover</th>
            <th>Kode</th>
            <th>Judul & Penerbit</th>
            <th>Kategori</th>
            <th>Slot Home</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($journals)): ?>
            <tr><td colspan="7" class="text-center text-xs text-[var(--muted)] py-6">Belum ada artikel journal.</td></tr>
          <?php else: foreach ($journals as $j): ?>
            <tr>
              <td>
                <img src="<?php echo h($j['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              </td>
              <td class="font-mono font-bold text-xs"><?php echo h($j['index_code']); ?></td>
              <td class="max-w-xs">
                <div class="font-bold text-xs text-[var(--text)] truncate"><?php echo h($j['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(($j['rel_brand_name'] ?: $j['brand_tag']) . ' · ' . ($j['publisher_name'] ?: $j['author_name']) . ' · ' . $j['published_date_label'] . ' · ' . $j['read_time']); ?></div>
                <?php if (!empty($j['excerpt']) || !empty($j['opening_paragraphs'])): ?>
                  <div class="text-[11px] text-[var(--muted)] truncate mt-0.5"><?php echo h(plainSnippet($j['excerpt'] ?: $j['opening_paragraphs'], 95)); ?></div>
                <?php endif; ?>
              </td>
              <td><span class="badge badge-neutral text-[11px]"><?php echo h($j['category_label']); ?></span></td>
              <td><span class="badge <?php echo $j['home_slot'] !== 'none' ? 'badge-primary' : 'badge-neutral'; ?> text-[11px]"><?php echo h(strtoupper($j['home_slot'])); ?></span></td>
              <td><span class="badge <?php echo $j['status'] === 'published' ? 'badge-success' : 'badge-warning'; ?> text-[11px]"><?php echo h(ucfirst($j['status'])); ?></span></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="journal" data-row="<?php echo h(json_encode($j, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-secondary btn-sm btn-edit-journal" data-id="<?php echo (int)$j['id']; ?>">Sub-Bagian</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/journal-proses.php" data-action="delete_journal" data-id="<?php echo (int)$j['id']; ?>" data-reload="pages/journal.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
