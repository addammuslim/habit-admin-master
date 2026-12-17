<?php
require_once __DIR__ . '/../config/koneksi.php';

$events = qAll($conn, "SELECT ne.*, COALESCE(u.full_name, 'Super Admin Habit Group') AS creator_name, COALESCE(b.name, ne.brand_name) AS rel_brand_name FROM news_events ne LEFT JOIN admin_users u ON ne.created_by_user_id = u.id LEFT JOIN brands b ON ne.brand_id = b.id ORDER BY ne.event_date DESC, ne.id DESC");
?>
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-lg font-extrabold text-[var(--text)]">News & Events (<?php echo count($events); ?>)</h2>
      <p class="text-xs text-[var(--muted)]">Kelola agenda acara komunitas, RSVP tamu, berita pembukaan gerai baru, serta penempatannya di Beranda.</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="event">
      + Tambah News / Event
    </button>
  </div>

  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Cover</th>
            <th>Tipe</th>
            <th>Judul & Brand</th>
            <th>Tanggal & Venue</th>
            <th>Slot Home</th>
            <th>RSVP</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($events)): ?>
            <tr><td colspan="7" class="text-center text-xs text-[var(--muted)] py-6">Belum ada agenda atau berita.</td></tr>
          <?php else: foreach ($events as $e): ?>
            <tr>
              <td>
                <img src="<?php echo h($e['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              </td>
              <td><span class="badge <?php echo $e['type'] === 'event' ? 'badge-info' : 'badge-warning'; ?>"><?php echo h(ucfirst($e['type'])); ?></span></td>
              <td class="max-w-xs">
                <div class="font-bold text-xs text-[var(--text)] truncate"><?php echo h($e['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(($e['rel_brand_name'] ?: $e['brand_name']) . ' · ' . $e['category_label'] . ' · ' . $e['creator_name']); ?></div>
                <?php if (!empty($e['summary']) || !empty($e['description'])): ?>
                  <div class="text-[11px] text-[var(--muted)] truncate mt-0.5"><?php echo h(plainSnippet($e['summary'] ?: $e['description'], 95)); ?></div>
                <?php endif; ?>
              </td>
              <td>
                <div class="text-xs font-medium"><?php echo h($e['full_date_label']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h($e['venue_name'] ?: $e['location_short']); ?></div>
              </td>
              <td><span class="badge <?php echo $e['home_slot'] !== 'none' ? 'badge-primary' : 'badge-neutral'; ?> text-[11px]"><?php echo h(strtoupper($e['home_slot'])); ?></span></td>
              <td>
                <span class="badge <?php echo $e['rsvp_enabled'] ? 'badge-success' : 'badge-neutral'; ?> text-[11px]">
                  <?php echo $e['rsvp_enabled'] ? 'RSVP Aktif' : 'Non-RSVP'; ?>
                </span>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="event" data-row="<?php echo h(json_encode($e, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-secondary btn-sm btn-edit-event" data-id="<?php echo (int)$e['id']; ?>">Sorotan</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/event-proses.php" data-action="delete_event" data-id="<?php echo (int)$e['id']; ?>" data-reload="pages/news-events.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
