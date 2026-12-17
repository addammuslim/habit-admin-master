<?php
require_once __DIR__ . '/../config/koneksi.php';

$brands = qAll($conn, "SELECT id, slug, index_code, name, category_label, is_active FROM brands ORDER BY sort_order ASC, id ASC");
$unread_row = qOne($conn, "SELECT COUNT(*) AS total FROM contact_messages WHERE status = 'unread'");
$unread_count = (int)($unread_row['total'] ?? 0);
?>
<aside id="app-sidebar" class="app-sidebar w-[var(--sidebar-width)] bg-[var(--surface)] border-r border-[var(--border)] flex flex-col h-screen sticky top-0 select-none">
  <div class="h-[var(--topbar-height)] px-4 flex items-center justify-between border-b border-[var(--border)] shrink-0">
    <a href="#dashboard" class="flex items-center gap-3 min-w-0 nav-link-btn" data-page="pages/dashboard.php" data-title="Overview Habit Group">
      <div id="sidebar-brand-badge" class="w-9 h-9 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
        HG
      </div>
      <div class="min-w-0">
        <div id="sidebar-context-title" class="font-bold text-sm text-[var(--text)] truncate">Habit Group</div>
        <div id="sidebar-context-subtitle" class="text-[11px] text-[var(--muted)] truncate">Kolektif · Pusat CMS</div>
      </div>
    </a>
    <button type="button" id="mobile-sidebar-close" class="lg:hidden btn btn-ghost btn-icon btn-sm" title="Tutup Menu">
      <span>✕</span>
    </button>
  </div>

  <!-- Select Box Scope Brand di Atas Sidebar -->
  <div class="px-3.5 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)] shrink-0">
    <label for="sidebar-brand-select" class="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1.5">
      Ruang Kelola (Scope)
    </label>
    <select id="sidebar-brand-select" class="form-select text-xs font-semibold py-2">
      <option value="">Habit Group (Utama / Pusat)</option>
      <optgroup label="Kelola Brand Khusus">
        <?php foreach ($brands as $b): ?>
          <option value="<?php echo (int)$b['id']; ?>" data-name="<?php echo h($b['name']); ?>" data-slug="<?php echo h($b['slug']); ?>" data-code="<?php echo h($b['index_code']); ?>">
            <?php echo h($b['index_code'] . ' · ' . $b['name']); ?>
          </option>
        <?php endforeach; ?>
      </optgroup>
    </select>
    <p id="sidebar-scope-hint" class="text-[10px] text-[var(--muted)] mt-1.5 leading-tight">
      Pilih brand untuk mengganti menu ke pengaturan brand tersebut.
    </p>
  </div>

  <nav class="flex-1 overflow-y-auto p-3 space-y-5">
    <!-- MODE 1: MENU UTAMA HABIT GROUP -->
    <div id="nav-group-habit" class="space-y-4">
      <div>
        <div class="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
          Utama · Habit Group
        </div>
        <div class="space-y-1">
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors bg-[var(--primary-light)] text-[var(--primary)]" data-page="pages/dashboard.php" data-title="Overview Habit Group">
            <span class="w-4 text-center font-mono text-[11px]">01</span>
            <span class="truncate">Overview & Ringkasan</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/web-settings.php" data-title="Web Settings & Intro">
            <span class="w-4 text-center font-mono text-[11px]">02</span>
            <span class="truncate">Web Settings & Intro</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/page-settings.php" data-title="Halaman & Navigasi">
            <span class="w-4 text-center font-mono text-[11px]">03</span>
            <span class="truncate">Halaman & Navigasi</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/home-sections.php" data-title="Home Sections & Cinema Slider">
            <span class="w-4 text-center font-mono text-[11px]">04</span>
            <span class="truncate">Home Sections & Slider</span>
          </button>
        </div>
      </div>

      <div>
        <div class="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
          Konten & Kolektif
        </div>
        <div class="space-y-1">
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/brands.php" data-title="Portofolio Brand Habit Group">
            <span class="w-4 text-center font-mono text-[11px]">05</span>
            <span class="truncate flex-1">Our Brands</span>
            <span class="badge badge-neutral text-[10px]" id="sidebar-brand-count"><?php echo count($brands); ?></span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/about-cms.php" data-title="About & Peta Ekspansi">
            <span class="w-4 text-center font-mono text-[11px]">06</span>
            <span class="truncate">About & Peta Ekspansi</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/journal.php" data-title="Habit Journal">
            <span class="w-4 text-center font-mono text-[11px]">07</span>
            <span class="truncate">Habit Journal</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/news-events.php" data-title="News & Events">
            <span class="w-4 text-center font-mono text-[11px]">08</span>
            <span class="truncate">News & Events</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/career.php" data-title="Career & Budaya Kerja">
            <span class="w-4 text-center font-mono text-[11px]">09</span>
            <span class="truncate">Career & Lowongan</span>
          </button>

          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/contact-inbox.php" data-title="Contact, RSVP & Inbox">
            <span class="w-4 text-center font-mono text-[11px]">10</span>
            <span class="truncate flex-1">Contact & Inbox</span>
            <?php if ($unread_count > 0): ?>
              <span class="badge badge-warning text-[10px]"><?php echo $unread_count; ?></span>
            <?php endif; ?>
          </button>
        </div>
      </div>
    </div>

    <!-- MODE 2: MENU KHUSUS BRAND TERPILIH -->
    <div id="nav-group-brand" class="hidden space-y-4">
      <button type="button" id="btn-back-habit-group" class="w-full btn btn-secondary btn-sm justify-start text-xs">
        <span>← Kembali ke Habit Group</span>
      </button>

      <div class="p-3 rounded-lg bg-[var(--primary-light)] border border-[var(--border)]">
        <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Brand Aktif</div>
        <div id="active-brand-sidebar-name" class="text-xs font-bold text-[var(--text)] mt-0.5 truncate">-</div>
        <div id="active-brand-sidebar-slug" class="text-[11px] font-mono text-[var(--muted)] truncate">-</div>
      </div>

      <div>
        <div class="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
          Pengaturan Brand
        </div>
        <div class="space-y-1">
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-profile.php" data-title="Profil & Narasi Brand">
            <span class="w-4 text-center font-mono text-[11px]">01</span>
            <span class="truncate">Profil, Lokasi & Narasi</span>
          </button>

          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-gallery.php" data-title="Galeri Ruang Brand">
            <span class="w-4 text-center font-mono text-[11px]">02</span>
            <span class="truncate">Galeri Ruang</span>
          </button>

          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-crew.php" data-title="Tim & Crew Brand">
            <span class="w-4 text-center font-mono text-[11px]">03</span>
            <span class="truncate">Tim & Crew</span>
          </button>

          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-experiences.php" data-title="Pengalaman & Atmosfer Brand">
            <span class="w-4 text-center font-mono text-[11px]">04</span>
            <span class="truncate">Pengalaman & Atmosfer</span>
          </button>

          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-products.php" data-title="Menu, Produk & Layanan">
            <span class="w-4 text-center font-mono text-[11px]">05</span>
            <span class="truncate">Menu, Produk & Layanan</span>
          </button>

          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-versatility.php" data-title="Versatility & Paket Acara">
            <span class="w-4 text-center font-mono text-[11px]">06</span>
            <span class="truncate">Versatility & Paket Acara</span>
          </button>
        </div>
      </div>
    </div>
  </nav>

  <div class="p-3 border-t border-[var(--border)] text-[11px] text-[var(--muted)] shrink-0">
    <div class="flex items-center justify-between">
      <span>DB: <strong class="text-[var(--text)]">habit_group_db</strong></span>
      <span class="badge badge-neutral text-[10px]">MySQLi</span>
    </div>
  </div>
</aside>
