<?php
require_once __DIR__ . '/../config/koneksi.php';

$topics   = qAll($conn, "SELECT * FROM contact_topics ORDER BY sort_order ASC, id ASC");
$messages = qAll($conn, "SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC");
$rsvps    = qAll($conn, "SELECT * FROM event_rsvps ORDER BY created_at DESC, id DESC");
$apps     = qAll($conn, "SELECT * FROM career_applications ORDER BY created_at DESC, id DESC");
$subs     = qAll($conn, "SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC, id DESC");
?>
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5">
    <h2 class="text-lg font-extrabold text-[var(--text)]">Contact, RSVP, Lamaran & Newsletter</h2>
    <p class="text-xs text-[var(--muted)] mt-0.5">Kelola pesan pengunjung, pendaftaran acara, lamaran kerja masuk, topik formulir, dan subscriber newsletter.</p>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="in-messages">Pesan Masuk <span class="ui-tab-count"><?php echo count($messages); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="in-rsvps">Event RSVP <span class="ui-tab-count"><?php echo count($rsvps); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="in-apps">Lamaran Kerja <span class="ui-tab-count"><?php echo count($apps); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="in-topics">Topik & Newsletter <span class="ui-tab-count"><?php echo count($topics) + count($subs); ?></span></button>
  </div>

  <!-- Tab 1: Pesan Kontak -->
  <div class="card ui-tab-panel" data-tab-panel="in-messages">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Pesan Kontak Masuk</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr><th>Pengirim</th><th>Tujuan & Topik</th><th>Ringkasan Pesan</th><th>Status</th><th class="text-right">Aksi</th></tr>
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
              <td class="text-xs max-w-xs truncate"><?php echo h($m['message_body']); ?></td>
              <td>
                <select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_message_status" data-id="<?php echo (int)$m['id']; ?>">
                  <option value="unread" <?php echo $m['status'] === 'unread' ? 'selected' : ''; ?>>Unread</option>
                  <option value="replied" <?php echo $m['status'] === 'replied' ? 'selected' : ''; ?>>Replied</option>
                  <option value="archived" <?php echo $m['status'] === 'archived' ? 'selected' : ''; ?>>Archived</option>
                </select>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-inbox-detail" data-kind="message" data-row="<?php echo h(json_encode($m, JSON_UNESCAPED_UNICODE)); ?>">Detail</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_message" data-id="<?php echo (int)$m['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Tab 2: Event RSVP -->
  <div class="card ui-tab-panel hidden" data-tab-panel="in-rsvps">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar RSVP Acara</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Tamu</th><th>Acara</th><th>Jumlah & Catatan</th><th>Status</th><th class="text-right">Hapus</th></tr></thead>
        <tbody>
          <?php if (empty($rsvps)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada RSVP acara.</td></tr>
          <?php else: foreach ($rsvps as $r): ?>
            <tr>
              <td><div class="font-bold text-xs"><?php echo h($r['guest_name']); ?></div><div class="text-[11px] text-[var(--muted)]"><?php echo h($r['guest_email']); ?></div></td>
              <td class="text-xs font-medium"><?php echo h($r['event_title_snapshot']); ?></td>
              <td class="text-xs"><?php echo (int)$r['guest_count']; ?> orang <span class="text-[var(--muted)]"><?php echo !empty($r['note']) ? '· ' . h($r['note']) : ''; ?></span></td>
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

  <!-- Tab 3: Lamaran Karier -->
  <div class="card ui-tab-panel hidden" data-tab-panel="in-apps">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Lamaran Kerja Masuk</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Pelamar</th><th>Posisi Dilamar</th><th>Domisili</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($apps)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada lamaran masuk.</td></tr>
          <?php else: foreach ($apps as $a): ?>
            <tr>
              <td><div class="font-bold text-xs"><?php echo h($a['applicant_name']); ?></div><div class="text-[11px] text-[var(--muted)]"><?php echo h($a['applicant_email']); ?></div></td>
              <td class="text-xs font-medium"><?php echo h($a['job_title_snapshot']); ?></td>
              <td class="text-xs text-[var(--muted)]"><?php echo h($a['domicile'] ?: '-'); ?></td>
              <td>
                <select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_application_status" data-id="<?php echo (int)$a['id']; ?>">
                  <option value="submitted" <?php echo $a['status'] === 'submitted' ? 'selected' : ''; ?>>Submitted</option>
                  <option value="reviewing" <?php echo $a['status'] === 'reviewing' ? 'selected' : ''; ?>>Reviewing</option>
                  <option value="interview" <?php echo $a['status'] === 'interview' ? 'selected' : ''; ?>>Interview</option>
                  <option value="accepted" <?php echo $a['status'] === 'accepted' ? 'selected' : ''; ?>>Accepted</option>
                  <option value="rejected" <?php echo $a['status'] === 'rejected' ? 'selected' : ''; ?>>Rejected</option>
                </select>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-inbox-detail" data-kind="application" data-row="<?php echo h(json_encode($a, JSON_UNESCAPED_UNICODE)); ?>">Detail</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_application" data-id="<?php echo (int)$a['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Tab 4: Topik Kontak & Newsletter -->
  <div class="space-y-6 ui-tab-panel hidden" data-tab-panel="in-topics">
    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">Topik Formulir Kontak</h3>
        <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="topic">+ Tambah Topik</button>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead><tr><th>Kode Topik</th><th>Label & Template</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            <?php if (empty($topics)): ?>
              <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada topik kontak.</td></tr>
            <?php else: foreach ($topics as $t): ?>
              <tr>
                <td><span class="badge badge-neutral font-mono text-[11px]"><?php echo h($t['topic_key']); ?></span></td>
                <td class="max-w-md">
                  <div class="font-bold text-xs text-[var(--text)]"><?php echo h($t['label']); ?></div>
                  <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($t['template_text'], 100)); ?></div>
                </td>
                <td><span class="badge <?php echo $t['is_active'] ? 'badge-success' : 'badge-neutral'; ?>"><?php echo $t['is_active'] ? 'Aktif' : 'Nonaktif'; ?></span></td>
                <td class="text-right space-x-1.5 whitespace-nowrap">
                  <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="topic" data-row="<?php echo h(json_encode($t, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_topic" data-id="<?php echo (int)$t['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button>
                </td>
              </tr>
            <?php endforeach; endif; ?>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">Newsletter Subscribers (<?php echo count($subs); ?>)</h3>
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
                <td>
                  <select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_subscriber_status" data-id="<?php echo (int)$s['id']; ?>">
                    <option value="active" <?php echo $s['status'] === 'active' ? 'selected' : ''; ?>>Active</option>
                    <option value="unsubscribed" <?php echo $s['status'] === 'unsubscribed' ? 'selected' : ''; ?>>Unsubscribed</option>
                  </select>
                </td>
                <td class="text-xs text-[var(--muted)]"><?php echo h($s['subscribed_at']); ?></td>
                <td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_subscriber" data-id="<?php echo (int)$s['id']; ?>" data-reload="pages/contact-inbox.php">Hapus</button></td>
              </tr>
            <?php endforeach; endif; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
