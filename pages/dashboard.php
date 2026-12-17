<?php
require_once __DIR__ . '/../config/koneksi.php';

$web = qOne($conn, "SELECT site_name, site_tagline, hq_location_short, intro_enabled FROM web_settings WHERE id = 1 LIMIT 1");
$brands = qAll($conn, "SELECT id, index_code, slug, name, category_label, location, hours, cover_image, is_active FROM brands ORDER BY sort_order ASC, id ASC");
$journals = qAll($conn, "SELECT id, index_code, title, category_label, brand_tag, published_date_label, cover_image, home_slot, status FROM journals ORDER BY published_date DESC LIMIT 5");
$events = qAll($conn, "SELECT id, type, title, brand_name, full_date_label, location_short, cover_image, home_slot, status FROM news_events ORDER BY event_date DESC LIMIT 5");
$careers = qOne($conn, "SELECT COUNT(*) AS total FROM careers WHERE is_open = 1");
$rsvps = qOne($conn, "SELECT COUNT(*) AS total FROM event_rsvps");
$msgs = qOne($conn, "SELECT COUNT(*) AS total FROM contact_messages WHERE status = 'unread'");
$apps = qOne($conn, "SELECT COUNT(*) AS total FROM career_applications");
$pages_cnt = qOne($conn, "SELECT COUNT(*) AS total FROM page_settings");
$slides_cnt = qOne($conn, "SELECT COUNT(*) AS total FROM cinema_slides");
$stories_cnt = qOne($conn, "SELECT COUNT(*) AS total FROM about_stories");
$cities_cnt = qOne($conn, "SELECT COUNT(*) AS total FROM expansion_cities");
?>
<div class="space-y-6">
  <!-- Hero Ringkasan Habit Group -->
  <div class="card p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
    <div class="space-y-1.5">
      <div class="flex flex-wrap items-center gap-2">
        <span class="badge badge-primary">Pusat Utama · Habit Group</span>
        <span class="badge <?php echo !empty($web['intro_enabled']) ? 'badge-success' : 'badge-neutral'; ?>">
          Intro Website: <?php echo !empty($web['intro_enabled']) ? 'Aktif' : 'Nonaktif'; ?>
        </span>
        <a href="https://habit-group-tbk.vercel.app/" target="_blank" rel="noopener noreferrer" class="badge badge-info">habit-group-tbk.vercel.app ↗</a>
      </div>
      <h2 class="text-xl md:text-2xl font-extrabold text-[var(--text)]">
        <?php echo h($web['site_name'] ?? 'Habit Group'); ?> — <?php echo h($web['site_tagline'] ?? ''); ?>
      </h2>
      <p class="text-xs md:text-sm text-[var(--muted)]">
        Markas Pusat: <?php echo h($web['hq_location_short'] ?? 'Sukabumi · Jawa Barat'); ?>. Kelola konten website atau pilih brand di sidebar kiri atas.
      </p>
    </div>
    <div class="flex flex-wrap gap-2 shrink-0">
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/web-settings.php" data-title="Web Settings & Intro">Web Settings</button>
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/home-sections.php" data-title="Home Sections & Cinema Slider">Home Slider</button>
      <button type="button" class="btn btn-primary btn-sm nav-link-btn" data-page="pages/journal.php" data-title="Habit Journal">+ Kelola Journal</button>
      <button type="button" class="btn btn-primary btn-sm nav-link-btn" data-page="pages/news-events.php" data-title="News & Events">+ Kelola Event</button>
    </div>
  </div>

  <!-- 4 Kartu Metrik Ringkasan -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="card p-4">
      <div class="flex items-center justify-between">
        <span class="text-xs text-[var(--muted)] font-medium">Total Brand</span>
        <span class="badge badge-primary font-mono text-[10px]">Brands</span>
      </div>
      <div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums"><?php echo count($brands); ?></div>
      <div class="text-[11px] text-[var(--muted)] mt-1">Kolektif gaya hidup & kuliner</div>
    </div>
    <div class="card p-4">
      <div class="flex items-center justify-between">
        <span class="text-xs text-[var(--muted)] font-medium">Journal & Event</span>
        <span class="badge badge-info font-mono text-[10px]">Konten</span>
      </div>
      <div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums"><?php echo count($journals) . ' / ' . count($events); ?></div>
      <div class="text-[11px] text-[var(--muted)] mt-1">Artikel editorial / agenda aktif</div>
    </div>
    <div class="card p-4">
      <div class="flex items-center justify-between">
        <span class="text-xs text-[var(--muted)] font-medium">Karier & Pelamar</span>
        <span class="badge badge-success font-mono text-[10px]">Career</span>
      </div>
      <div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums"><?php echo (int)($careers['total'] ?? 0) . ' / ' . (int)($apps['total'] ?? 0); ?></div>
      <div class="text-[11px] text-[var(--muted)] mt-1">Lowongan dibuka / CV masuk</div>
    </div>
    <div class="card p-4">
      <div class="flex items-center justify-between">
        <span class="text-xs text-[var(--muted)] font-medium">Pesan & RSVP</span>
        <span class="badge badge-warning font-mono text-[10px]">Inbox</span>
      </div>
      <div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums"><?php echo (int)($msgs['total'] ?? 0) . ' / ' . (int)($rsvps['total'] ?? 0); ?></div>
      <div class="text-[11px] text-[var(--muted)] mt-1">Pesan belum dibaca / RSVP tamu</div>
    </div>
  </div>

  <!-- Akses Cepat Modul CMS -->
  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/page-settings.php" data-title="Halaman & Navigasi">
      <div class="text-xs font-bold text-[var(--text)]">Page Covers & Menu</div>
      <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo (int)($pages_cnt['total'] ?? 0); ?> halaman utama</div>
    </button>
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/home-sections.php" data-title="Home Sections & Cinema Slider">
      <div class="text-xs font-bold text-[var(--text)]">Home & Cinema Slider</div>
      <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo (int)($slides_cnt['total'] ?? 0); ?> slide hero</div>
    </button>
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/about-cms.php" data-title="About & Peta Ekspansi">
      <div class="text-xs font-bold text-[var(--text)]">About & Peta Ekspansi</div>
      <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo (int)($stories_cnt['total'] ?? 0); ?> cerita · <?php echo (int)($cities_cnt['total'] ?? 0); ?> kota</div>
    </button>
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/contact-inbox.php" data-title="Contact, RSVP & Inbox">
      <div class="text-xs font-bold text-[var(--text)]">Contact, RSVP & Inbox</div>
      <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo (int)($msgs['total'] ?? 0); ?> pesan baru</div>
    </button>
  </div>

  <!-- Portofolio Our Brands -->
  <div class="card">
    <div class="card-header">
      <div>
        <h3 class="text-sm font-bold text-[var(--text)]">Portofolio Our Brands</h3>
        <p class="text-xs text-[var(--muted)]">Pilih brand untuk mengubah menu sidebar menjadi pengaturan khusus brand tersebut.</p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/brands.php" data-title="Portofolio Brand Habit Group">
        Semua Brand
      </button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <?php foreach ($brands as $b): ?>
        <div class="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] flex flex-col justify-between gap-3">
          <div class="flex items-start gap-3">
            <img src="<?php echo h($b['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="<?php echo h($b['name']); ?>" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'">
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1.5">
                <span class="font-mono text-[11px] font-bold text-[var(--muted)]">#<?php echo h($b['index_code']); ?></span>
                <span class="badge <?php echo $b['is_active'] ? 'badge-success' : 'badge-neutral'; ?> text-[10px]">
                  <?php echo $b['is_active'] ? 'Aktif' : 'Nonaktif'; ?>
                </span>
              </div>
              <h4 class="text-sm font-bold text-[var(--text)] truncate mt-0.5"><?php echo h($b['name']); ?></h4>
              <p class="text-[11px] text-[var(--muted)] truncate"><?php echo h($b['category_label']); ?></p>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
            <span class="text-[11px] text-[var(--muted)] truncate"><?php echo h($b['location']); ?></span>
            <button type="button" class="btn btn-primary btn-sm switch-brand-btn shrink-0" data-brand-id="<?php echo (int)$b['id']; ?>">
              Kelola →
            </button>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- 2 Kolom: Jurnal & Agenda Terbaru -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">Habit Journal Terbaru</h3>
        <button type="button" class="btn btn-ghost btn-sm nav-link-btn" data-page="pages/journal.php" data-title="Habit Journal">Lihat Semua</button>
      </div>
      <div class="divide-y divide-[var(--border)]">
        <?php foreach ($journals as $j): ?>
          <div class="px-5 py-3 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <img src="<?php echo h($j['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-12 h-9 rounded-md object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              <div class="min-w-0">
                <div class="text-xs font-bold text-[var(--text)] truncate"><?php echo h($j['index_code'] . ' · ' . $j['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h($j['brand_tag'] . ' · ' . $j['published_date_label']); ?></div>
              </div>
            </div>
            <span class="badge <?php echo $j['home_slot'] !== 'none' ? 'badge-primary' : 'badge-neutral'; ?> shrink-0">
              <?php echo h(strtoupper($j['home_slot'])); ?>
            </span>
          </div>
        <?php endforeach; ?>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">News & Events Terjadwal</h3>
        <button type="button" class="btn btn-ghost btn-sm nav-link-btn" data-page="pages/news-events.php" data-title="News & Events">Lihat Semua</button>
      </div>
      <div class="divide-y divide-[var(--border)]">
        <?php foreach ($events as $e): ?>
          <div class="px-5 py-3 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <img src="<?php echo h($e['cover_image'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-12 h-9 rounded-md object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'">
              <div class="min-w-0">
                <div class="text-xs font-bold text-[var(--text)] truncate"><?php echo h($e['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h($e['brand_name'] . ' · ' . $e['full_date_label']); ?></div>
              </div>
            </div>
            <span class="badge <?php echo $e['type'] === 'event' ? 'badge-info' : 'badge-warning'; ?> shrink-0">
              <?php echo h(ucfirst($e['type'])); ?>
            </span>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</div>
