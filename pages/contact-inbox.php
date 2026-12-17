<?php
require_once __DIR__ . '/../config/koneksi.php';

$topics   = qAll($conn, "SELECT * FROM contact_topics ORDER BY sort_order ASC, id ASC");
$messages = qAll($conn, "SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC");
$rsvps    = qAll($conn, "SELECT * FROM event_rsvps ORDER BY created_at DESC, id DESC");
$apps     = qAll($conn, "SELECT * FROM career_applications ORDER BY created_at DESC, id DESC");
$subs     = qAll($conn, "SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC, id DESC");
?>
<div class="space-y-6">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">Contact Topics, Pesan Masuk, RSVP, Lamaran & Newsletter</h2>
    <p class="text-xs text-[var(--muted)]">Kelola topik formulir kontak dan seluruh data masuk dari pengunjung website Habit Group.</p>
  </div>

  <!-- 1. Topik Kontak -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">1. Topik Kontak (`contact_topics`)</h3>
    </div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/inbox-proses.php" data-reload="pages/contact-inbox.php">
        <input type="hidden" name="action" value="save_topic">
        <input type="hidden" name="id" value="0">
        <input type="hidden" name="is_active" value="1">
        <input type="text" name="topic_key" class="form-input text-xs font-mono" placeholder="event-privat" required>
        <input type="text" name="label" class="form-input text-xs" placeholder="Label Topik" required>
        <input type="text" name="template_text" class="form-input text-xs md:col-span-2" placeholder="Template pesan otomatis">
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah Topik</button>
      </form>
      <div class="space-y-2">
        <?php foreach ($topics as $t): ?>
          <div class="p-3 rounded-lg border border-[var(--border)] flex items-center justify-between gap-3">
            <div>
              <span class="badge badge-neutral font-mono"><?php echo h($t['topic_key']); ?></span>
              <span class="text-xs font-bold ml-1.5"><?php echo h($t['label']); ?></span>
              <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo h($t['template_text']); ?></div>
            </div>
            <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_topic" data-id="<?php echo (int)$t['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>

  <!-- 2. Pesan Kontak -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">2. Pesan Kontak Masuk (<?php echo count($messages); ?>)</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr><th>Pengirim</th><th>Tujuan & Topik</th><th>Pesan</th><th>Status</th><th class="text-right">Aksi</th></tr>
        </thead>
        <tbody>
          <?php if (empty($messages)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada pesan kontak masuk.</td></tr>
          <?php else: foreach ($messages as $m): ?>
            <tr>
              <td>
                <div class="font-bold text-xs"><?php echo h($m['sender_name']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($m['sender_email']); ?></div>
              </td>
              <td class="text-xs"><?php echo h($m['target_brand']); ?><div class="text-[11px] text-[var(--muted)]"><?php echo h($m['topic_key']); ?></div></td>
              <td class="text-xs max-w-md"><?php echo h($m['message_body']); ?></td>
              <td>
                <select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_message_status" data-id="<?php echo (int)$m['id']; ?>">
                  <option value="unread" <?php echo $m['status'] === 'unread' ? 'selected' : ''; ?>>Unread</option>
                  <option value="replied" <?php echo $m['status'] === 'replied' ? 'selected' : ''; ?>>Replied</option>
                  <option value="archived" <?php echo $m['status'] === 'archived' ? 'selected' : ''; ?>>Archived</option>
                </select>
              </td>
              <td class="text-right">
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_message" data-id="<?php echo (int)$m['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. RSVP Acara & Lamaran Kerja -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">3. Event RSVP (<?php echo count($rsvps); ?>)</h3>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead><tr><th>Tamu</th><th>Acara</th><th>Status</th><th class="text-right">Hapus</th></tr></thead>
          <tbody>
            <?php if (empty($rsvps)): ?>
              <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada RSVP acara.</td></tr>
            <?php else: foreach ($rsvps as $r): ?>
              <tr>
                <td><div class="font-bold text-xs"><?php echo h($r['guest_name']); ?> (<?php echo (int)$r['guest_count']; ?>)</div><div class="text-[11px] text-[var(--muted)]"><?php echo h($r['guest_email']); ?></div></td>
                <td class="text-xs"><?php echo h($r['event_title_snapshot']); ?></td>
                <td>
                  <select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_rsvp_status" data-id="<?php echo (int)$r['id']; ?>">
                    <option value="confirmed" <?php echo $r['status'] === 'confirmed' ? 'selected' : ''; ?>>Confirmed</option>
                    <option value="checked_in" <?php echo $r['status'] === 'checked_in' ? 'selected' : ''; ?>>Checked In</option>
                    <option value="cancelled" <?php echo $r['status'] === 'cancelled' ? 'selected' : ''; ?>>Cancelled</option>
                  </select>
                </td>
                <td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_rsvp" data-id="<?php echo (int)$r['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button></td>
              </tr>
            <?php endforeach; endif; ?>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">4. Lamaran Karier (<?php echo count($apps); ?>)</h3>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead><tr><th>Pelamar</th><th>Posisi</th><th>Status</th><th class="text-right">Hapus</th></tr></thead>
          <tbody>
            <?php if (empty($apps)): ?>
              <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada lamaran masuk.</td></tr>
            <?php else: foreach ($apps as $a): ?>
              <tr>
                <td><div class="font-bold text-xs"><?php echo h($a['applicant_name']); ?></div><div class="text-[11px] text-[var(--muted)]"><?php echo h($a['applicant_email']); ?></div></td>
                <td class="text-xs"><?php echo h($a['job_title_snapshot']); ?></td>
                <td>
                  <select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_application_status" data-id="<?php echo (int)$a['id']; ?>">
                    <option value="submitted" <?php echo $a['status'] === 'submitted' ? 'selected' : ''; ?>>Submitted</option>
                    <option value="reviewing" <?php echo $a['status'] === 'reviewing' ? 'selected' : ''; ?>>Reviewing</option>
                    <option value="interview" <?php echo $a['status'] === 'interview' ? 'selected' : ''; ?>>Interview</option>
                    <option value="accepted" <?php echo $a['status'] === 'accepted' ? 'selected' : ''; ?>>Accepted</option>
                    <option value="rejected" <?php echo $a['status'] === 'rejected' ? 'selected' : ''; ?>>Rejected</option>
                  </select>
                </td>
                <td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_application" data-id="<?php echo (int)$a['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button></td>
              </tr>
            <?php endforeach; endif; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- 5. Newsletter Subscribers -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">5. Newsletter Subscribers (<?php echo count($subs); ?>)</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Email</th><th>Status</th><th>Tanggal Daftar</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($subs)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada subscriber newsletter.</td></tr>
          <?php else: foreach ($subs as $s): ?>
            <tr>
              <td class="font-semibold text-xs"><?php echo h($s['email']); ?></td>
              <td><span class="badge <?php echo $s['status'] === 'active' ? 'badge-success' : 'badge-neutral'; ?>"><?php echo h($s['status']); ?></span></td>
              <td class="text-xs text-[var(--muted)]"><?php echo h($s['subscribed_at']); ?></td>
              <td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_subscriber" data-id="<?php echo (int)$s['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button></td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
