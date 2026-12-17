<?php
require_once __DIR__ . '/../config/koneksi.php';

$events = qAll($conn, "SELECT * FROM news_events ORDER BY event_date DESC, id DESC");
$brands = qAll($conn, "SELECT id, name FROM brands ORDER BY sort_order ASC");
?>
<div class="space-y-6">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">News & Events</h2>
    <p class="text-xs text-[var(--muted)]">Kelola agenda acara komunitas, RSVP, rilis pembukaan gerai baru, serta penempatannya di Beranda (`spotlight` / `timetable`).</p>
  </div>

  <!-- Form Tambah / Edit News & Event -->
  <form id="form-event-main" class="card ajax-form" data-proses="proses/event-proses.php" data-reload="pages/news-events.php">
    <input type="hidden" name="action" value="save_event">
    <input type="hidden" name="id" id="event-id" value="0">

    <div class="card-header">
      <h3 id="event-form-heading" class="text-sm font-bold text-[var(--text)]">+ Tambah Agenda / Berita Baru</h3>
      <div class="flex items-center gap-2">
        <button type="button" id="btn-reset-event-form" class="btn btn-secondary btn-sm">Reset Form</button>
        <button type="submit" class="btn btn-primary btn-sm">Simpan Agenda/Berita</button>
      </div>
    </div>

    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div>
        <label class="form-label text-xs">Tipe</label>
        <select name="type" id="event-type" class="form-select text-xs">
          <option value="event">Event (Agenda Acara)</option>
          <option value="news">News (Berita Resmi)</option>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Slug URL</label>
        <input type="text" name="slug" id="event-slug" class="form-input text-xs font-mono" placeholder="evt-nama-acara" required>
      </div>
      <div>
        <label class="form-label text-xs">Brand Terkait</label>
        <select name="brand_id" id="event-brand-id" class="form-select text-xs">
          <option value="">Habit Group (Umum)</option>
          <?php foreach ($brands as $b): ?>
            <option value="<?php echo (int)$b['id']; ?>"><?php echo h($b['name']); ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div>
        <label class="form-label text-xs">Slot Beranda</label>
        <select name="home_slot" id="event-home-slot" class="form-select text-xs">
          <option value="none">none</option>
          <option value="spotlight">spotlight (Sorotan Utama)</option>
          <option value="timetable">timetable (Daftar Jadwal Home)</option>
        </select>
      </div>

      <div class="md:col-span-2">
        <label class="form-label text-xs">Judul Agenda / Berita</label>
        <input type="text" name="title" id="event-title" class="form-input text-xs" required>
      </div>
      <div>
        <label class="form-label text-xs">Label Kategori</label>
        <input type="text" name="category_label" id="event-category-label" class="form-input text-xs" placeholder="Agenda Tahunan · Showcase">
      </div>
      <div>
        <label class="form-label text-xs">Teks Nama Brand</label>
        <input type="text" name="brand_name" id="event-brand-name" class="form-input text-xs" value="Habit Group">
      </div>

      <div>
        <label class="form-label text-xs">Tanggal Event</label>
        <input type="date" name="event_date" id="event-date" class="form-input text-xs" value="<?php echo date('Y-m-d'); ?>">
      </div>
      <div>
        <label class="form-label text-xs">Label Hari / Bulan</label>
        <div class="grid grid-cols-2 gap-1.5">
          <input type="text" name="day_label" id="event-day-label" class="form-input text-xs" value="<?php echo date('d'); ?>">
          <input type="text" name="month_year_label" id="event-month-label" class="form-input text-xs" value="<?php echo date('M Y'); ?>">
        </div>
      </div>
      <div>
        <label class="form-label text-xs">Jam / Waktu</label>
        <input type="text" name="time_label" id="event-time-label" class="form-input text-xs" value="09.00 – 18.00 WIB">
      </div>
      <div>
        <label class="form-label text-xs">Lokasi Singkat</label>
        <input type="text" name="location_short" id="event-location-short" class="form-input text-xs" value="Sukabumi">
      </div>

      <div class="md:col-span-2">
        <label class="form-label text-xs">Nama Venue</label>
        <input type="text" name="venue_name" id="event-venue-name" class="form-input text-xs">
      </div>
      <div>
        <label class="form-label text-xs">Status Pendaftaran</label>
        <input type="text" name="status_label" id="event-status-label" class="form-input text-xs" value="Pendaftaran Dibuka">
      </div>
      <div>
        <label class="form-label text-xs">Kapasitas</label>
        <input type="text" name="capacity_label" id="event-capacity-label" class="form-input text-xs" value="Terbuka untuk umum">
      </div>

      <div class="md:col-span-2">
        <label class="form-label text-xs">Alamat Lengkap Venue</label>
        <input type="text" name="full_address" id="event-full-address" class="form-input text-xs">
      </div>
      <div class="md:col-span-2">
        <label class="form-label text-xs">Cover Image URL</label>
        <input type="text" name="cover_image" id="event-cover" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
      </div>

      <div class="md:col-span-4">
        <label class="form-label text-xs">Ringkasan (Summary)</label>
        <textarea name="summary" id="event-summary" rows="2" class="form-textarea text-xs"></textarea>
      </div>
      <div class="md:col-span-4">
        <label class="form-label text-xs">Isi Artikel / Detail Lengkap</label>
        <textarea name="body_paragraphs" id="event-body" rows="3" class="form-textarea text-xs"></textarea>
      </div>

      <div class="md:col-span-4 flex flex-wrap gap-5 text-xs">
        <label class="inline-flex items-center gap-2">
          <input type="checkbox" name="rsvp_enabled" id="event-rsvp" value="1" checked> Aktifkan Form RSVP
        </label>
        <label class="inline-flex items-center gap-2">
          <input type="checkbox" name="is_spotlight" id="event-spotlight" value="1"> Jadikan Spotlight
        </label>
        <select name="status" id="event-status" class="form-select text-xs w-36">
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>
    </div>
  </form>

  <!-- Tabel News & Events -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Daftar News & Events (<?php echo count($events); ?>)</h3>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Tipe</th>
            <th>Judul & Brand</th>
            <th>Tanggal & Lokasi</th>
            <th>Slot Home</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($events as $e): ?>
            <tr>
              <td><span class="badge <?php echo $e['type'] === 'event' ? 'badge-info' : 'badge-warning'; ?>"><?php echo h(strtoupper($e['type'])); ?></span></td>
              <td>
                <div class="font-bold"><?php echo h($e['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($e['brand_name'] . ' · ' . $e['status_label']); ?></div>
              </td>
              <td>
                <div class="text-xs font-semibold"><?php echo h($e['full_date_label']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($e['location_short']); ?></div>
              </td>
              <td><span class="badge badge-neutral"><?php echo h($e['home_slot']); ?></span></td>
              <td class="text-right space-x-1">
                <button type="button" class="btn btn-secondary btn-sm btn-edit-event" data-id="<?php echo (int)$e['id']; ?>">Edit / Jadwal</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/event-proses.php" data-action="delete_event" data-id="<?php echo (int)$e['id']; ?>" data-reload="pages/news-events.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
