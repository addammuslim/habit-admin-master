import { habitDb } from './habitDb.js';

function h(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sel(a, b) {
  return String(a) === String(b) ? 'selected' : '';
}

function chk(val) {
  return Number(val) === 1 || val === true ? 'checked' : '';
}

export function renderSidebar() {
  const brands = [...habitDb.brands].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  const unread = habitDb.contact_messages.filter((m) => m.status === 'unread').length;

  return `
<aside id="app-sidebar" class="app-sidebar w-[var(--sidebar-width)] bg-[var(--surface)] border-r border-[var(--border)] flex flex-col h-screen sticky top-0 select-none">
  <div class="h-[var(--topbar-height)] px-4 flex items-center justify-between border-b border-[var(--border)] shrink-0">
    <a href="#dashboard" class="flex items-center gap-3 min-w-0 nav-link-btn" data-page="pages/dashboard.php" data-title="Overview Habit Group">
      <div id="sidebar-brand-badge" class="w-9 h-9 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">HG</div>
      <div class="min-w-0">
        <div id="sidebar-context-title" class="font-bold text-sm text-[var(--text)] truncate">Habit Group</div>
        <div id="sidebar-context-subtitle" class="text-[11px] text-[var(--muted)] truncate">Kolektif · Pusat CMS</div>
      </div>
    </a>
    <button type="button" id="mobile-sidebar-close" class="lg:hidden btn btn-ghost btn-icon btn-sm" title="Tutup Menu"><span>✕</span></button>
  </div>

  <div class="px-3.5 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)] shrink-0">
    <label for="sidebar-brand-select" class="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1.5">Ruang Kelola (Scope)</label>
    <select id="sidebar-brand-select" class="form-select text-xs font-semibold py-2">
      <option value="">Habit Group (Utama / Pusat)</option>
      <optgroup label="Kelola Brand Khusus">
        ${brands.map((b) => `<option value="${b.id}" data-name="${h(b.name)}" data-slug="${h(b.slug)}" data-code="${h(b.index_code)}">${h(b.index_code)} · ${h(b.name)}</option>`).join('')}
      </optgroup>
    </select>
    <p id="sidebar-scope-hint" class="text-[10px] text-[var(--muted)] mt-1.5 leading-tight">Pilih brand untuk mengganti menu ke pengaturan brand tersebut.</p>
  </div>

  <nav class="flex-1 overflow-y-auto p-3 space-y-5">
    <div id="nav-group-habit" class="space-y-4">
      <div>
        <div class="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Utama · Habit Group</div>
        <div class="space-y-1">
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors bg-[var(--primary-light)] text-[var(--primary)]" data-page="pages/dashboard.php" data-title="Overview Habit Group"><span class="w-4 text-center font-mono text-[11px]">01</span><span class="truncate">Overview & Ringkasan</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/web-settings.php" data-title="Web Settings & Intro"><span class="w-4 text-center font-mono text-[11px]">02</span><span class="truncate">Web Settings & Intro</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/page-settings.php" data-title="Halaman & Navigasi"><span class="w-4 text-center font-mono text-[11px]">03</span><span class="truncate">Halaman & Navigasi</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/home-sections.php" data-title="Home Sections & Cinema Slider"><span class="w-4 text-center font-mono text-[11px]">04</span><span class="truncate">Home Sections & Slider</span></button>
        </div>
      </div>
      <div>
        <div class="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Konten & Kolektif</div>
        <div class="space-y-1">
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/brands.php" data-title="Portofolio Brand Habit Group"><span class="w-4 text-center font-mono text-[11px]">05</span><span class="truncate flex-1">Our Brands</span><span class="badge badge-neutral text-[10px]" id="sidebar-brand-count">${brands.length}</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/about-cms.php" data-title="About & Peta Ekspansi"><span class="w-4 text-center font-mono text-[11px]">06</span><span class="truncate">About & Peta Ekspansi</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/journal.php" data-title="Habit Journal"><span class="w-4 text-center font-mono text-[11px]">07</span><span class="truncate">Habit Journal</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/news-events.php" data-title="News & Events"><span class="w-4 text-center font-mono text-[11px]">08</span><span class="truncate">News & Events</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/career.php" data-title="Career & Budaya Kerja"><span class="w-4 text-center font-mono text-[11px]">09</span><span class="truncate">Career & Lowongan</span></button>
          <button type="button" class="nav-link-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-page="pages/contact-inbox.php" data-title="Contact, RSVP & Inbox"><span class="w-4 text-center font-mono text-[11px]">10</span><span class="truncate flex-1">Contact & Inbox</span>${unread > 0 ? `<span class="badge badge-warning text-[10px]">${unread}</span>` : ''}</button>
        </div>
      </div>
    </div>

    <div id="nav-group-brand" class="hidden space-y-4">
      <button type="button" id="btn-back-habit-group" class="w-full btn btn-secondary btn-sm justify-start text-xs"><span>← Kembali ke Habit Group</span></button>
      <div class="p-3 rounded-lg bg-[var(--primary-light)] border border-[var(--border)]">
        <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Brand Aktif</div>
        <div id="active-brand-sidebar-name" class="text-xs font-bold text-[var(--text)] mt-0.5 truncate">-</div>
        <div id="active-brand-sidebar-slug" class="text-[11px] font-mono text-[var(--muted)] truncate">-</div>
      </div>
      <div>
        <div class="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Pengaturan Brand</div>
        <div class="space-y-1">
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-profile.php" data-title="Profil & Narasi Brand"><span class="w-4 text-center font-mono text-[11px]">01</span><span class="truncate">Profil, Lokasi & Narasi</span></button>
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-gallery.php" data-title="Galeri Ruang Brand"><span class="w-4 text-center font-mono text-[11px]">02</span><span class="truncate">Galeri Ruang</span></button>
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-crew.php" data-title="Tim & Crew Brand"><span class="w-4 text-center font-mono text-[11px]">03</span><span class="truncate">Tim & Crew</span></button>
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-experiences.php" data-title="Pengalaman & Atmosfer Brand"><span class="w-4 text-center font-mono text-[11px]">04</span><span class="truncate">Pengalaman & Atmosfer</span></button>
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-products.php" data-title="Menu, Produk & Layanan"><span class="w-4 text-center font-mono text-[11px]">05</span><span class="truncate">Menu, Produk & Layanan</span></button>
          <button type="button" class="nav-link-btn brand-menu-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors" data-brand-page="pages/brand-versatility.php" data-title="Versatility & Paket Acara"><span class="w-4 text-center font-mono text-[11px]">06</span><span class="truncate">Versatility & Paket Acara</span></button>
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
</aside>`;
}

export function renderTopbar() {
  const w = habitDb.web_settings;
  return `
<header class="h-[var(--topbar-height)] bg-[var(--surface)] border-b border-[var(--border)] px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
  <div class="flex items-center gap-3 min-w-0">
    <button type="button" id="mobile-sidebar-open" class="lg:hidden btn btn-secondary btn-icon btn-sm" title="Buka Menu"><span>☰</span></button>
    <div class="min-w-0">
      <div class="flex items-center gap-2">
        <h1 id="topbar-page-title" class="text-sm md:text-base font-bold text-[var(--text)] truncate">Overview Habit Group</h1>
        <span id="topbar-scope-badge" class="badge badge-primary text-[10px]">Habit Group</span>
      </div>
      <p id="topbar-page-subtitle" class="text-[11px] text-[var(--muted)] truncate hidden sm:block">${h(w.site_name)} · ${h(w.hq_location_short)}</p>
    </div>
  </div>
  <div class="flex items-center gap-2 shrink-0">
    <button type="button" id="btn-open-search" class="btn btn-secondary btn-sm hidden sm:inline-flex">
      <span>Cari Menu / Brand</span>
      <kbd class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-hover)] border border-[var(--border)]">Ctrl+K</kbd>
    </button>
    <button type="button" id="btn-toggle-theme" class="btn btn-secondary btn-icon btn-sm" title="Ubah Tema Terang/Gelap"><span id="theme-icon-label">◐</span></button>
    <div class="flex items-center gap-2.5 pl-2 border-l border-[var(--border)]">
      <img src="assets/images/admin_avatar.jpg" alt="Admin" class="w-8 h-8 rounded-full object-cover border border-[var(--border)]">
      <div class="hidden md:block leading-tight">
        <div class="text-xs font-semibold text-[var(--text)]">Panel Admin</div>
        <div class="text-[10px] text-[var(--muted)]">PHP Native + jQuery</div>
      </div>
    </div>
  </div>
</header>`;
}

export function renderFooter() {
  return `
<footer class="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 text-xs text-[var(--muted)] flex flex-col sm:flex-row items-center justify-between gap-2">
  <span>${h(habitDb.web_settings.footer_copyright)} — Content Management System</span>
  <span class="font-mono text-[11px]">PHP Native · MySQLi · jQuery</span>
</footer>`;
}

export function renderModal() {
  return `
<div id="global-modal" class="modal-backdrop hidden">
  <div id="global-modal-dialog" class="modal-dialog modal-md">
    <div class="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
      <h3 id="global-modal-title" class="text-sm font-bold text-[var(--text)]">Detail</h3>
      <button type="button" id="global-modal-close" class="btn btn-ghost btn-icon btn-sm">✕</button>
    </div>
    <div id="global-modal-body" class="p-5 overflow-y-auto space-y-4"></div>
  </div>
</div>`;
}

export function renderSearchModal() {
  const brands = [...habitDb.brands].sort((a, b) => a.sort_order - b.sort_order);
  return `
<div id="search-modal" class="modal-backdrop hidden">
  <div class="modal-dialog modal-sm">
    <div class="p-3.5 border-b border-[var(--border)] flex items-center gap-2">
      <input type="text" id="quick-search-input" class="form-input text-sm" placeholder="Ketik nama menu atau brand...">
      <button type="button" id="search-modal-close" class="btn btn-ghost btn-sm">Esc</button>
    </div>
    <div id="quick-search-results" class="p-3 max-h-80 overflow-y-auto space-y-1.5 text-xs">
      <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 py-1">Menu Habit Group</div>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/web-settings.php" data-title="Web Settings & Intro"><span>Web Settings & Intro</span><span class="text-[var(--muted)]">Habit Group</span></button>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/brands.php" data-title="Our Brands"><span>Portofolio Brands</span><span class="text-[var(--muted)]">Habit Group</span></button>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/journal.php" data-title="Habit Journal"><span>Habit Journal</span><span class="text-[var(--muted)]">Artikel</span></button>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/news-events.php" data-title="News & Events"><span>News & Events</span><span class="text-[var(--muted)]">Agenda</span></button>
      <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 pt-2 pb-1">Pindah ke Brand</div>
      ${brands.map((b) => `<button type="button" class="quick-brand-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-brand-id="${b.id}"><span>${h(b.index_code)} · ${h(b.name)}</span><span class="text-[10px] text-[var(--muted)]">${h(b.category_label)}</span></button>`).join('')}
    </div>
  </div>
</div>`;
}

export function renderIndexShell() {
  const w = habitDb.web_settings;
  return `<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${h(w.meta_title)} — CMS</title>
  <meta name="description" content="${h(w.meta_description)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/tailwind.css">
  <link rel="stylesheet" href="assets/css/datatables.min.css">
  <link rel="stylesheet" href="assets/css/admin.css">
  <style>
    :root { --primary: #18181b; --primary-hover: #09090b; --primary-light: rgba(24, 24, 27, 0.08); --primary-rgb: 24, 24, 27; --secondary: #b45309; --secondary-light: rgba(180, 83, 9, 0.10); }
    [data-theme="dark"] { --primary: #d97706; --primary-hover: #b45309; --primary-light: rgba(217, 119, 6, 0.18); --primary-rgb: 217, 119, 6; }
  </style>
</head>
<body class="min-h-screen antialiased">
  <div id="toast-container" aria-live="polite"></div>
  <div id="sidebar-backdrop" class="sidebar-backdrop fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"></div>
  <div class="flex min-h-screen">
    <div id="sidebar-slot" class="shrink-0">${renderSidebar()}</div>
    <div class="flex-1 flex flex-col min-w-0">
      <div id="topbar-slot">${renderTopbar()}</div>
      <main class="flex-1 p-4 md:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
        <div id="app-content" class="space-y-6">
          <div class="card p-10 text-center text-sm text-[var(--muted)]">Memuat panel utama Habit Group...</div>
        </div>
      </main>
      <div id="footer-slot">${renderFooter()}</div>
    </div>
  </div>
  ${renderModal()}
  ${renderSearchModal()}
  <script src="assets/vendor/jquery-3.7.1.min.js"></script>
  <script src="assets/vendor/dataTables.min.js"></script>
  <script src="assets/js/habit-admin.js"></script>
</body>
</html>`;
}

export function renderPage(pageName, query = {}) {
  const brandId = Number(query.brand_id || 1);
  const w = habitDb.web_settings;
  const brands = [...habitDb.brands].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);

  switch (pageName) {
    case 'dashboard.php': {
      const journals = habitDb.journals.slice(0, 5);
      const events = habitDb.news_events.slice(0, 5);
      const openCareers = habitDb.careers.filter((c) => c.is_open).length;
      const unread = habitDb.contact_messages.filter((m) => m.status === 'unread').length;
      return `
<div class="space-y-6">
  <div class="card p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
    <div class="space-y-1.5">
      <div class="inline-flex items-center gap-2">
        <span class="badge badge-primary">Pusat Utama · Habit Group</span>
        <span class="badge ${w.intro_enabled ? 'badge-success' : 'badge-neutral'}">Intro Website: ${w.intro_enabled ? 'Aktif' : 'Nonaktif'}</span>
      </div>
      <h2 class="text-xl md:text-2xl font-extrabold text-[var(--text)]">${h(w.site_name)} — ${h(w.site_tagline)}</h2>
      <p class="text-xs md:text-sm text-[var(--muted)]">Markas Pusat: ${h(w.hq_location_short)}. Kelola konten kolektif di halaman ini atau pilih brand di dropdown sidebar kiri atas.</p>
    </div>
    <div class="flex flex-wrap gap-2 shrink-0">
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/web-settings.php" data-title="Web Settings & Intro">Pengaturan Web</button>
      <button type="button" class="btn btn-primary btn-sm nav-link-btn" data-page="pages/journal.php" data-title="Habit Journal">+ Kelola Journal</button>
      <button type="button" class="btn btn-primary btn-sm nav-link-btn" data-page="pages/news-events.php" data-title="News & Events">+ Kelola Event</button>
    </div>
  </div>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="card p-4"><div class="text-xs text-[var(--muted)] font-medium">Total Brand Kolektif</div><div class="text-2xl font-extrabold text-[var(--text)] mt-1 tabular-nums">${brands.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Pilih di sidebar untuk atur per brand</div></div>
    <div class="card p-4"><div class="text-xs text-[var(--muted)] font-medium">Jurnal & Agenda</div><div class="text-2xl font-extrabold text-[var(--text)] mt-1 tabular-nums">${habitDb.journals.length} / ${habitDb.news_events.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Artikel Journal / Event terbaru</div></div>
    <div class="card p-4"><div class="text-xs text-[var(--muted)] font-medium">Lowongan & Pelamar</div><div class="text-2xl font-extrabold text-[var(--text)] mt-1 tabular-nums">${openCareers} / ${habitDb.career_applications.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Posisi dibuka / CV masuk</div></div>
    <div class="card p-4"><div class="text-xs text-[var(--muted)] font-medium">Pesan Baru & RSVP</div><div class="text-2xl font-extrabold text-[var(--text)] mt-1 tabular-nums">${unread} / ${habitDb.event_rsvps.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Pesan belum dibaca / RSVP</div></div>
  </div>
  <div class="card">
    <div class="card-header">
      <div><h3 class="text-sm font-bold text-[var(--text)]">Portofolio Our Brands</h3><p class="text-xs text-[var(--muted)]">Klik "Kelola Brand" untuk langsung mengubah menu sidebar ke pengaturan khusus brand tersebut.</p></div>
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/brands.php" data-title="Portofolio Brand Habit Group">Semua Brand</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      ${brands.map((b) => `
      <div class="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between gap-2"><span class="font-mono text-xs font-bold text-[var(--muted)]">#${h(b.index_code)}</span><span class="badge ${b.is_active ? 'badge-success' : 'badge-neutral'}">${b.is_active ? 'Aktif' : 'Nonaktif'}</span></div>
          <h4 class="text-sm font-bold text-[var(--text)] mt-1.5">${h(b.name)}</h4>
          <p class="text-xs text-[var(--muted)] mt-0.5">${h(b.category_label)}</p>
          <p class="text-[11px] text-[var(--text-secondary)] mt-2">${h(b.location)} · ${h(b.hours)}</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm w-full switch-brand-btn" data-brand-id="${b.id}">Kelola Brand Ini →</button>
      </div>`).join('')}
    </div>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Habit Journal Terbaru</h3><button type="button" class="btn btn-ghost btn-sm nav-link-btn" data-page="pages/journal.php" data-title="Habit Journal">Lihat Semua</button></div>
      <div class="divide-y divide-[var(--border)]">
        ${journals.map((j) => `<div class="px-5 py-3.5 flex items-start justify-between gap-3"><div class="min-w-0"><div class="text-xs font-bold text-[var(--text)] truncate">${h(j.index_code)} · ${h(j.title)}</div><div class="text-[11px] text-[var(--muted)] mt-0.5">${h(j.brand_tag)} · ${h(j.published_date_label)}</div></div><span class="badge ${j.home_slot !== 'none' ? 'badge-primary' : 'badge-neutral'} shrink-0">${h(String(j.home_slot).toUpperCase())}</span></div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">News & Events Terjadwal</h3><button type="button" class="btn btn-ghost btn-sm nav-link-btn" data-page="pages/news-events.php" data-title="News & Events">Lihat Semua</button></div>
      <div class="divide-y divide-[var(--border)]">
        ${events.map((e) => `<div class="px-5 py-3.5 flex items-start justify-between gap-3"><div class="min-w-0"><div class="text-xs font-bold text-[var(--text)] truncate">${h(e.title)}</div><div class="text-[11px] text-[var(--muted)] mt-0.5">${h(e.brand_name)} · ${h(e.full_date_label)}</div></div><span class="badge ${e.type === 'event' ? 'badge-info' : 'badge-warning'} shrink-0">${h(e.type)}</span></div>`).join('')}
      </div>
    </div>
  </div>
</div>`;
    }

    case 'web-settings.php': {
      const trip = {};
      for (const t of habitDb.intro_triptych_cards) trip[t.position_slot] = t;
      return `
<form class="space-y-6 ajax-form" data-proses="proses/habit-settings-proses.php">
  <input type="hidden" name="action" value="save_web_settings">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Web Settings, HQ & Kinetic Intro</h2><p class="text-xs text-[var(--muted)]">Pengaturan global identitas Habit Group, kontak markas pusat, intro triptych, dan banner pembatas.</p></div>
    <button type="submit" class="btn btn-primary">Simpan Semua Pengaturan</button>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Identitas Website & SEO Global</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label">Nama Situs</label><input type="text" name="site_name" class="form-input" value="${h(w.site_name)}" required></div>
      <div><label class="form-label">Tagline Situs</label><input type="text" name="site_tagline" class="form-input" value="${h(w.site_tagline)}"></div>
      <div><label class="form-label">Meta Title</label><input type="text" name="meta_title" class="form-input" value="${h(w.meta_title)}"></div>
      <div><label class="form-label">Tema Bawaan Website</label><select name="default_theme" class="form-select"><option value="dark" ${sel(w.default_theme, 'dark')}>Dark</option><option value="light" ${sel(w.default_theme, 'light')}>Light</option></select></div>
      <div class="md:col-span-2"><label class="form-label">Meta Description</label><textarea name="meta_description" rows="2" class="form-textarea">${h(w.meta_description)}</textarea></div>
      <div class="md:col-span-2"><label class="form-label">OG Image URL</label><input type="text" name="og_image_url" class="form-input" value="${h(w.og_image_url)}"></div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Identitas HQ & Footer Global</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label">HQ Eyebrow</label><input type="text" name="hq_eyebrow" class="form-input" value="${h(w.hq_eyebrow)}"></div>
      <div><label class="form-label">Lokasi Singkat HQ</label><input type="text" name="hq_location_short" class="form-input" value="${h(w.hq_location_short)}"></div>
      <div><label class="form-label">Email HQ</label><input type="email" name="hq_email" class="form-input" value="${h(w.hq_email)}"></div>
      <div><label class="form-label">Telepon / WhatsApp HQ</label><input type="text" name="hq_phone" class="form-input" value="${h(w.hq_phone)}"></div>
      <div class="md:col-span-2"><label class="form-label">Alamat Lengkap HQ</label><textarea name="hq_address" rows="2" class="form-textarea">${h(w.hq_address)}</textarea></div>
      <div><label class="form-label">Footer Headline</label><input type="text" name="footer_headline" class="form-input" value="${h(w.footer_headline)}"></div>
      <div><label class="form-label">Footer CTA Label</label><input type="text" name="footer_cta_label" class="form-input" value="${h(w.footer_cta_label)}"></div>
      <div><label class="form-label">Copyright Footer</label><input type="text" name="footer_copyright" class="form-input" value="${h(w.footer_copyright)}"></div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">3. Kinetic Intro & Kartu Triptych</h3><label class="inline-flex items-center gap-2 text-xs font-semibold"><input type="checkbox" name="intro_enabled" value="1" ${chk(w.intro_enabled)}> Aktifkan Intro</label></div>
    <div class="card-body space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div><label class="form-label">Intro Eyebrow</label><input type="text" name="intro_eyebrow" class="form-input" value="${h(w.intro_eyebrow)}"></div>
        <div><label class="form-label">Word 1</label><input type="text" name="intro_word_1" class="form-input" value="${h(w.intro_word_1)}"></div>
        <div><label class="form-label">Word 2</label><input type="text" name="intro_word_2" class="form-input" value="${h(w.intro_word_2)}"></div>
        <div><label class="form-label">Footer Kiri Intro</label><input type="text" name="intro_footer_left" class="form-input" value="${h(w.intro_footer_left)}"></div>
        <div><label class="form-label">Footer Kanan Intro</label><input type="text" name="intro_footer_right" class="form-input" value="${h(w.intro_footer_right)}"></div>
        <div><label class="form-label">Durasi Intro (ms)</label><input type="number" name="intro_duration_ms" class="form-input" value="${Number(w.intro_duration_ms)}"></div>
        <div class="md:col-span-3"><label class="form-label">Background Image Intro</label><input type="text" name="intro_bg_image" class="form-input" value="${h(w.intro_bg_image)}"></div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[var(--border)]">
        ${[['left', 'Kartu Kiri'], ['center', 'Kartu Tengah'], ['right', 'Kartu Kanan']].map(([slot, lbl]) => `
        <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-2.5">
          <div class="text-xs font-bold text-[var(--text)]">${lbl}</div>
          <div><label class="form-label text-[11px]">Label Kartu</label><input type="text" name="triptych_label_${slot}" class="form-input text-xs" value="${h(trip[slot]?.label)}"></div>
          <div><label class="form-label text-[11px]">URL Gambar</label><input type="text" name="triptych_image_${slot}" class="form-input text-xs" value="${h(trip[slot]?.image_url)}"></div>
        </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">4. Coming Soon Banner, Atmospheric Divider & Newsletter</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label">Coming Soon Badge</label><input type="text" name="coming_soon_badge" class="form-input" value="${h(w.coming_soon_badge)}"></div>
      <div><label class="form-label">Coming Soon CTA Label</label><input type="text" name="coming_soon_cta_label" class="form-input" value="${h(w.coming_soon_cta_label)}"></div>
      <div class="md:col-span-2"><label class="form-label">Coming Soon Headline</label><input type="text" name="coming_soon_headline" class="form-input" value="${h(w.coming_soon_headline)}"></div>
      <div class="md:col-span-2"><label class="form-label">Coming Soon Description</label><textarea name="coming_soon_description" rows="2" class="form-textarea">${h(w.coming_soon_description)}</textarea></div>
      <div class="md:col-span-2"><label class="form-label">Coming Soon Image URL</label><input type="text" name="coming_soon_bg_image" class="form-input" value="${h(w.coming_soon_bg_image)}"></div>
      <div><label class="form-label">Divider Eyebrow</label><input type="text" name="divider_eyebrow" class="form-input" value="${h(w.divider_eyebrow)}"></div>
      <div><label class="form-label">Divider Image URL</label><input type="text" name="divider_bg_image" class="form-input" value="${h(w.divider_bg_image)}"></div>
      <div class="md:col-span-2"><label class="form-label">Divider Headline</label><input type="text" name="divider_headline" class="form-input" value="${h(w.divider_headline)}"></div>
      <div class="md:col-span-2"><label class="form-label">Divider Subcopy</label><textarea name="divider_subcopy" rows="2" class="form-textarea">${h(w.divider_subcopy)}</textarea></div>
      <div><label class="form-label">Newsletter Eyebrow</label><input type="text" name="newsletter_eyebrow" class="form-input" value="${h(w.newsletter_eyebrow)}"></div>
      <div><label class="form-label">Newsletter Headline</label><input type="text" name="newsletter_headline" class="form-input" value="${h(w.newsletter_headline)}"></div>
    </div>
  </div>
</form>`;
    }

    case 'page-settings.php': {
      const pages = [...habitDb.page_settings].sort((a, b) => a.sort_order - b.sort_order);
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">Halaman Utama & Navigasi (7 Halaman)</h2><p class="text-xs text-[var(--muted)]">Kelola label menu navigasi, cover sub-halaman, visibilitas di topbar/footer, dan metadata SEO tiap halaman Habit Group.</p></div>
  <div class="space-y-4">
    ${pages.map((p) => `
    <form class="card ajax-form" data-proses="proses/habit-settings-proses.php">
      <input type="hidden" name="action" value="save_page_setting"><input type="hidden" name="id" value="${p.id}">
      <div class="card-header">
        <div class="flex items-center gap-2.5"><span class="badge badge-primary font-mono">${h(p.menu_index)}</span><div><h3 class="text-sm font-bold text-[var(--text)]">${h(p.nav_label)}</h3><div class="text-[11px] font-mono text-[var(--muted)]">key: ${h(p.page_key)} · path: ${h(p.url_path)}</div></div></div>
        <button type="submit" class="btn btn-primary btn-sm">Simpan Halaman</button>
      </div>
      <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
        <div><label class="form-label text-xs">No. Urut Index</label><input type="text" name="menu_index" class="form-input text-xs" value="${h(p.menu_index)}"></div>
        <div><label class="form-label text-xs">Label Navigasi</label><input type="text" name="nav_label" class="form-input text-xs" value="${h(p.nav_label)}"></div>
        <div><label class="form-label text-xs">URL Path</label><input type="text" name="url_path" class="form-input text-xs font-mono" value="${h(p.url_path)}"></div>
        <div><label class="form-label text-xs">Urutan (Sort)</label><input type="number" name="sort_order" class="form-input text-xs" value="${p.sort_order}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">Cover Eyebrow</label><input type="text" name="cover_eyebrow" class="form-input text-xs" value="${h(p.cover_eyebrow)}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">Cover Title</label><input type="text" name="cover_title" class="form-input text-xs" value="${h(p.cover_title)}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">Cover Subtitle</label><input type="text" name="cover_subtitle" class="form-input text-xs" value="${h(p.cover_subtitle)}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">URL Gambar Cover</label><input type="text" name="cover_image" class="form-input text-xs" value="${h(p.cover_image)}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">SEO Title</label><input type="text" name="seo_title" class="form-input text-xs" value="${h(p.seo_title)}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">SEO Description</label><input type="text" name="seo_description" class="form-input text-xs" value="${h(p.seo_description)}"></div>
        <div class="md:col-span-4 flex flex-wrap gap-5 pt-2 text-xs">
          <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_in_topbar" value="1" ${chk(p.show_in_topbar)}> Tampil di Topbar</label>
          <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_in_menu" value="1" ${chk(p.show_in_menu)}> Tampil di Menu Drawer</label>
          <label class="inline-flex items-center gap-2"><input type="checkbox" name="show_in_footer" value="1" ${chk(p.show_in_footer)}> Tampil di Footer</label>
        </div>
      </div>
    </form>`).join('')}
  </div>
</div>`;
    }

    case 'home-sections.php': {
      const slides = [...habitDb.cinema_slides].sort((a, b) => a.sort_order - b.sort_order);
      return `
<div class="space-y-8">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">Home Sections & Cinema Hero Slider</h2><p class="text-xs text-[var(--muted)]">Edit blok copy di halaman Beranda Habit Group serta kelola slide hero utama.</p></div>
  <div class="card">
    <div class="card-header"><div><h3 class="text-sm font-bold text-[var(--text)]">Cinema Hero Slides (Beranda)</h3></div></div>
    <div class="card-body space-y-5">
      <form class="p-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] grid grid-cols-1 md:grid-cols-6 gap-3 ajax-form" data-proses="proses/habit-settings-proses.php" data-reload="pages/home-sections.php">
        <input type="hidden" name="action" value="save_cinema_slide"><input type="hidden" name="id" value="0">
        <div class="md:col-span-6 text-xs font-bold text-[var(--text)]">+ Tambah Slide Baru</div>
        <div><label class="form-label text-[11px]">Kode</label><input type="text" name="index_code" class="form-input text-xs" placeholder="07" required></div>
        <div><label class="form-label text-[11px]">Brand Terkait</label><select name="brand_id" class="form-select text-xs"><option value="">Habit Group (Umum)</option>${brands.map((b) => `<option value="${b.id}">${h(b.name)}</option>`).join('')}</select></div>
        <div class="md:col-span-2"><label class="form-label text-[11px]">Label Lokasi</label><input type="text" name="location_label" class="form-input text-xs" placeholder="Nama Brand · Lokasi" required></div>
        <div><label class="form-label text-[11px]">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="7"></div>
        <div class="flex items-end"><label class="inline-flex items-center gap-2 text-xs pb-2"><input type="checkbox" name="is_active" value="1" checked> Aktif</label></div>
        <div class="md:col-span-3"><label class="form-label text-[11px]">URL Gambar Slide</label><input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg" required></div>
        <div class="md:col-span-2"><label class="form-label text-[11px]">Alt Text</label><input type="text" name="alt_text" class="form-input text-xs" placeholder="Deskripsi slide"></div>
        <div class="flex items-end"><button type="submit" class="btn btn-primary btn-sm w-full">Tambah Slide</button></div>
      </form>
      <div class="table-container border border-[var(--border)]">
        <table class="data-table">
          <thead><tr><th>Kode</th><th>Label Lokasi</th><th>Brand</th><th>Gambar & Alt</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            ${slides.map((s) => {
              const b = brands.find((x) => Number(x.id) === Number(s.brand_id));
              return `<tr><td class="font-mono font-bold">${h(s.index_code)}</td><td class="font-semibold">${h(s.location_label)}</td><td>${h(b ? b.name : 'Habit Group')}</td><td class="max-w-xs"><div class="text-xs truncate font-mono text-[var(--muted)]">${h(s.image_url)}</div><div class="text-[11px] truncate">${h(s.alt_text)}</div></td><td><span class="badge ${s.is_active ? 'badge-success' : 'badge-neutral'}">${s.is_active ? 'Aktif' : 'Nonaktif'}</span></td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/habit-settings-proses.php" data-action="delete_cinema_slide" data-id="${s.id}" data-reload="pages/home-sections.php">Hapus</button></td></tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="space-y-4">
    <h3 class="text-sm font-bold text-[var(--text)]">Copy Block Section Beranda (8 Blok)</h3>
    ${habitDb.home_sections.map((sec) => `
    <form class="card ajax-form" data-proses="proses/habit-settings-proses.php">
      <input type="hidden" name="action" value="save_home_section"><input type="hidden" name="id" value="${sec.id}">
      <div class="card-header"><div class="flex items-center gap-2"><span class="badge badge-neutral font-mono">${h(sec.section_key)}</span><label class="inline-flex items-center gap-1.5 text-xs"><input type="checkbox" name="is_active" value="1" ${chk(sec.is_active)}> Aktif</label></div><button type="submit" class="btn btn-primary btn-sm">Simpan Section</button></div>
      <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div><label class="form-label text-xs">Eyebrow</label><input type="text" name="eyebrow" class="form-input text-xs" value="${h(sec.eyebrow)}"></div>
        <div><label class="form-label text-xs">Headline</label><input type="text" name="headline" class="form-input text-xs" value="${h(sec.headline)}" required></div>
        <div class="md:col-span-2"><label class="form-label text-xs">Deskripsi</label><textarea name="description" rows="2" class="form-textarea text-xs">${h(sec.description)}</textarea></div>
        <div><label class="form-label text-xs">Label Tombol (CTA)</label><input type="text" name="cta_label" class="form-input text-xs" value="${h(sec.cta_label)}"></div>
        <div><label class="form-label text-xs">URL Tombol (CTA)</label><input type="text" name="cta_url" class="form-input text-xs font-mono" value="${h(sec.cta_url)}"></div>
        <div class="md:col-span-2"><label class="form-label text-xs">URL Gambar Section</label><input type="text" name="image_url" class="form-input text-xs" value="${h(sec.image_url)}"></div>
      </div>
    </form>`).join('')}
  </div>
</div>`;
    }

    case 'brands.php':
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">Portofolio Our Brands</h2><p class="text-xs text-[var(--muted)]">Daftar seluruh brand di bawah Habit Group. Klik "Kelola Brand Ini" untuk mengubah menu sidebar ke pengaturan spesifik brand.</p></div>
  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brands.php" data-refresh-brands="1">
    <input type="hidden" name="action" value="create_brand">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Brand Baru ke Kolektif</h3><button type="submit" class="btn btn-primary btn-sm">Tambah Brand</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Kode Index</label><input type="text" name="index_code" class="form-input text-xs" placeholder="07" required></div>
      <div><label class="form-label text-xs">Nama Brand</label><input type="text" name="name" class="form-input text-xs" placeholder="Nama brand baru" required></div>
      <div><label class="form-label text-xs">Slug URL</label><input type="text" name="slug" class="form-input text-xs font-mono" placeholder="nama-brand-baru" required></div>
      <div><label class="form-label text-xs">Kategori</label><select name="category" class="form-select text-xs"><option value="kopi-roti">kopi-roti</option><option value="kuliner">kuliner</option><option value="ruang-vila">ruang-vila</option></select></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Label Kategori</label><input type="text" name="category_label" class="form-input text-xs" placeholder="Specialty Coffee · Creative Space"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Tagline</label><input type="text" name="tagline" class="form-input text-xs" placeholder="Tagline singkat brand"></div>
      <div><label class="form-label text-xs">Lokasi</label><input type="text" name="location" class="form-input text-xs" value="Sukabumi"></div>
      <div><label class="form-label text-xs">Jam Operasional</label><input type="text" name="hours" class="form-input text-xs" value="08.00 — 22.00 WIB"></div>
      <div><label class="form-label text-xs">Tahun Berdiri</label><input type="text" name="established_year" class="form-input text-xs" value="2026"></div>
      <div><label class="form-label text-xs">Cover Image URL</label><input type="text" name="cover_image" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg"></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Deskripsi Singkat</label><input type="text" name="short_desc" class="form-input text-xs" placeholder="Deskripsi ringkas"></div>
    </div>
  </form>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Brand Aktif (${brands.length})</h3></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Kode</th><th>Nama Brand</th><th>Kategori</th><th>Lokasi & Jam</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          ${brands.map((b) => `<tr><td class="font-mono font-bold">${h(b.index_code)}</td><td><div class="font-bold text-[var(--text)]">${h(b.name)}</div><div class="text-[11px] font-mono text-[var(--muted)]">${h(b.slug)}</div></td><td><span class="badge badge-neutral">${h(b.category)}</span><div class="text-[11px] text-[var(--muted)] mt-0.5">${h(b.category_label)}</div></td><td><div class="text-xs">${h(b.location)}</div><div class="text-[11px] text-[var(--muted)]">${h(b.hours)}</div></td><td><span class="badge ${b.is_active ? 'badge-success' : 'badge-neutral'}">${b.is_active ? 'Aktif' : 'Nonaktif'}</span></td><td class="text-right space-x-1.5"><button type="button" class="btn btn-primary btn-sm switch-brand-btn" data-brand-id="${b.id}">Kelola Brand Ini</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand" data-id="${b.id}" data-reload="pages/brands.php" data-refresh-brands="1">Hapus</button></td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>`;

    case 'about-cms.php':
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">About Us, Tim, Milestone & Peta Ekspansi</h2><p class="text-xs text-[var(--muted)]">Kelola metrik grup, cerita perjalanan, visi & misi, tim kepemimpinan, galeri About, serta kota target ekspansi Indonesia.</p></div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Metrik Habit Group (group_metrics)</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-6 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
        <input type="hidden" name="action" value="save_metric"><input type="hidden" name="id" value="0"><input type="hidden" name="show_on_home" value="1"><input type="hidden" name="show_on_about" value="1">
        <div><label class="form-label text-[11px]">Angka / Nilai</label><input type="text" name="metric_value" class="form-input text-xs" placeholder="7+" required></div>
        <div><label class="form-label text-[11px]">Label Utama</label><input type="text" name="metric_label" class="form-input text-xs" placeholder="Destinasi Aktif" required></div>
        <div class="md:col-span-2"><label class="form-label text-[11px]">Sublabel</label><input type="text" name="metric_sublabel" class="form-input text-xs" placeholder="Keterangan singkat"></div>
        <div><label class="form-label text-[11px]">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="5"></div>
        <div class="flex items-end"><button type="submit" class="btn btn-primary btn-sm w-full">+ Tambah</button></div>
      </form>
      <div class="table-container border border-[var(--border)]"><table class="data-table"><thead><tr><th>Nilai</th><th>Label</th><th>Sublabel</th><th class="text-right">Aksi</th></tr></thead><tbody>
        ${habitDb.group_metrics.map((m) => `<tr><td class="font-extrabold text-[var(--primary)]">${h(m.metric_value)}</td><td class="font-semibold">${h(m.metric_label)}</td><td class="text-xs text-[var(--muted)]">${h(m.metric_sublabel)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_metric" data-id="${m.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Peta Ekspansi Kota Indonesia (expansion_cities)</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-6 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
        <input type="hidden" name="action" value="save_expansion_city"><input type="hidden" name="id" value="0">
        <div><label class="form-label text-[11px]">Kode Kota</label><input type="text" name="city_key" class="form-input text-xs font-mono" placeholder="semarang" required></div>
        <div><label class="form-label text-[11px]">Nama Kota</label><input type="text" name="city_name" class="form-input text-xs" placeholder="Semarang" required></div>
        <div><label class="form-label text-[11px]">Wilayah</label><input type="text" name="region_label" class="form-input text-xs" placeholder="Jawa Tengah"></div>
        <div><label class="form-label text-[11px]">Status</label><select name="status" class="form-select text-xs"><option value="target">Target Ekspansi</option><option value="active">Wilayah Aktif</option></select></div>
        <div><label class="form-label text-[11px]">Badge Target</label><input type="text" name="target_badge" class="form-input text-xs" placeholder="Target 2028"></div>
        <div><label class="form-label text-[11px]">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="9"></div>
        <div class="md:col-span-2"><label class="form-label text-[11px]">Label Status</label><input type="text" name="status_label" class="form-input text-xs" value="Kisi Target Ekspansi"></div>
        <div class="md:col-span-3"><label class="form-label text-[11px]">Ringkasan Rencana</label><input type="text" name="summary" class="form-input text-xs" placeholder="Rencana brand di kota ini"></div>
        <div class="flex items-end"><button type="submit" class="btn btn-primary btn-sm w-full">+ Tambah Kota</button></div>
      </form>
      <div class="table-container border border-[var(--border)]"><table class="data-table"><thead><tr><th>Kota</th><th>Status</th><th>Badge</th><th>Ringkasan</th><th class="text-right">Aksi</th></tr></thead><tbody>
        ${habitDb.expansion_cities.map((c) => `<tr><td><div class="font-bold">${h(c.city_name)}</div><div class="text-[11px] text-[var(--muted)]">${h(c.region_label)}</div></td><td><span class="badge ${c.status === 'active' ? 'badge-success' : 'badge-neutral'}">${h(c.status_label)}</span></td><td class="text-xs font-semibold">${h(c.target_badge)}</td><td class="text-xs text-[var(--muted)] max-w-md">${h(c.summary)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_expansion_city" data-id="${c.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">3. Cerita About & 5. Milestone</h3></div>
      <div class="card-body space-y-3">
        ${habitDb.about_stories.map((st) => `<div class="p-3 rounded-lg border border-[var(--border)] flex justify-between gap-2"><div><div class="text-[11px] font-mono text-[var(--muted)]">${h(st.tab_label)}</div><div class="text-xs font-bold">${h(st.headline)}</div></div><button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_story" data-id="${st.id}" data-reload="pages/about-cms.php">Hapus</button></div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">4. Tim Kepemimpinan</h3></div>
      <div class="card-body space-y-3">
        <form class="space-y-2 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
          <input type="hidden" name="action" value="save_team_member"><input type="hidden" name="id" value="0"><input type="hidden" name="is_active" value="1">
          <div class="grid grid-cols-2 gap-2"><input type="text" name="name" class="form-input text-xs" placeholder="Nama Lengkap" required><input type="text" name="role" class="form-input text-xs" placeholder="Jabatan" required></div>
          <div class="flex gap-2"><input type="text" name="photo_url" class="form-input text-xs flex-1" value="/assets/images/admin_avatar.jpg"><button type="submit" class="btn btn-primary btn-sm">Tambah Tim</button></div>
        </form>
        ${habitDb.team_members.map((tm) => `<div class="p-3 rounded-lg border border-[var(--border)] flex items-center justify-between"><div><div class="text-xs font-bold">${h(tm.name)}</div><div class="text-[11px] text-[var(--muted)]">${h(tm.role)}</div></div><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_team_member" data-id="${tm.id}" data-reload="pages/about-cms.php">Hapus</button></div>`).join('')}
      </div>
    </div>
  </div>
</div>`;

    case 'journal.php': {
      const today = new Date().toISOString().slice(0, 10);
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">Habit Journal (Artikel & Editorial)</h2><p class="text-xs text-[var(--muted)]">Kelola artikel Ruang & Arsitektur atau Dapur & Rasa, slot beranda, serta sub-bagian & poin ringkas.</p></div>
  <form id="form-journal-main" class="card ajax-form" data-proses="proses/journal-proses.php" data-reload="pages/journal.php">
    <input type="hidden" name="action" value="save_journal"><input type="hidden" name="id" id="journal-id" value="0">
    <div class="card-header"><h3 id="journal-form-heading" class="text-sm font-bold text-[var(--text)]">+ Tulis Artikel Journal Baru</h3><div class="flex items-center gap-2"><button type="button" id="btn-reset-journal-form" class="btn btn-secondary btn-sm">Reset Form</button><button type="submit" class="btn btn-primary btn-sm">Simpan Artikel</button></div></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Kode Index</label><input type="text" name="index_code" id="journal-index-code" class="form-input text-xs" value="07" required></div>
      <div><label class="form-label text-xs">Slug URL</label><input type="text" name="slug" id="journal-slug" class="form-input text-xs font-mono" placeholder="judul-artikel-baru" required></div>
      <div><label class="form-label text-xs">Kategori</label><select name="category" id="journal-category" class="form-select text-xs"><option value="ruang">ruang (Ruang & Arsitektur)</option><option value="rasa">rasa (Dapur & Rasa)</option></select></div>
      <div><label class="form-label text-xs">Slot Beranda</label><select name="home_slot" id="journal-home-slot" class="form-select text-xs"><option value="none">none</option><option value="lead">lead (Artikel Utama)</option><option value="pair">pair (Pendamping)</option></select></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Judul Artikel</label><input type="text" name="title" id="journal-title" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Brand Tag</label><input type="text" name="brand_tag" id="journal-brand-tag" class="form-input text-xs" value="Habit Group"></div>
      <div><label class="form-label text-xs">Status Publikasi</label><select name="status" id="journal-status" class="form-select text-xs"><option value="published">Published</option><option value="draft">Draft</option></select></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Subjudul</label><input type="text" name="subtitle" id="journal-subtitle" class="form-input text-xs"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Excerpt</label><input type="text" name="excerpt" id="journal-excerpt" class="form-input text-xs"></div>
      <div><label class="form-label text-xs">Lokasi</label><input type="text" name="location_label" id="journal-location" class="form-input text-xs" value="Sukabumi"></div>
      <div><label class="form-label text-xs">Tanggal Terbit</label><input type="date" name="published_date" id="journal-date" class="form-input text-xs" value="${today}"></div>
      <div><label class="form-label text-xs">Label Tanggal</label><input type="text" name="published_date_label" id="journal-date-label" class="form-input text-xs" value="${today}"></div>
      <div><label class="form-label text-xs">Waktu Baca</label><input type="text" name="read_time" id="journal-read-time" class="form-input text-xs" value="4 mnt baca"></div>
      <div><label class="form-label text-xs">Nama Penulis</label><input type="text" name="author_name" id="journal-author-name" class="form-input text-xs" value="Nadia Kusuma"></div>
      <div><label class="form-label text-xs">Peran Penulis</label><input type="text" name="author_role" id="journal-author-role" class="form-input text-xs" value="Creative Director"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">URL Cover Image</label><input type="text" name="cover_image" id="journal-cover" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg"></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Paragraf Pembuka</label><textarea name="opening_paragraphs" id="journal-opening" rows="3" class="form-textarea text-xs"></textarea></div>
      <div class="md:col-span-3"><label class="form-label text-xs">Pull Quote</label><input type="text" name="pull_quote" id="journal-quote" class="form-input text-xs"></div>
      <div><label class="form-label text-xs">Sumber Quote</label><input type="text" name="pull_quote_cite" id="journal-quote-cite" class="form-input text-xs"></div>
    </div>
  </form>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Artikel Journal (${habitDb.journals.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Kode</th><th>Judul & Brand Tag</th><th>Kategori</th><th>Slot Home</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.journals.map((j) => `<tr><td class="font-mono font-bold">${h(j.index_code)}</td><td><div class="font-bold text-[var(--text)]">${h(j.title)}</div><div class="text-[11px] text-[var(--muted)]">${h(j.brand_tag)} · ${h(j.published_date_label)}</div></td><td><span class="badge badge-neutral">${h(j.category_label)}</span></td><td><span class="badge ${j.home_slot !== 'none' ? 'badge-primary' : 'badge-neutral'}">${h(j.home_slot)}</span></td><td><span class="badge ${j.status === 'published' ? 'badge-success' : 'badge-warning'}">${h(j.status)}</span></td><td class="text-right space-x-1"><button type="button" class="btn btn-secondary btn-sm btn-edit-journal" data-id="${j.id}">Edit / Detail</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/journal-proses.php" data-action="delete_journal" data-id="${j.id}" data-reload="pages/journal.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'news-events.php': {
      const today = new Date().toISOString().slice(0, 10);
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">News & Events</h2><p class="text-xs text-[var(--muted)]">Kelola agenda acara komunitas, RSVP, rilis pembukaan gerai baru, serta penempatannya di Beranda.</p></div>
  <form id="form-event-main" class="card ajax-form" data-proses="proses/event-proses.php" data-reload="pages/news-events.php">
    <input type="hidden" name="action" value="save_event"><input type="hidden" name="id" id="event-id" value="0">
    <div class="card-header"><h3 id="event-form-heading" class="text-sm font-bold text-[var(--text)]">+ Tambah Agenda / Berita Baru</h3><div class="flex items-center gap-2"><button type="button" id="btn-reset-event-form" class="btn btn-secondary btn-sm">Reset Form</button><button type="submit" class="btn btn-primary btn-sm">Simpan Agenda/Berita</button></div></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Tipe</label><select name="type" id="event-type" class="form-select text-xs"><option value="event">Event</option><option value="news">News</option></select></div>
      <div><label class="form-label text-xs">Slug URL</label><input type="text" name="slug" id="event-slug" class="form-input text-xs font-mono" required></div>
      <div><label class="form-label text-xs">Brand Terkait</label><select name="brand_id" id="event-brand-id" class="form-select text-xs"><option value="">Habit Group (Umum)</option>${brands.map((b) => `<option value="${b.id}">${h(b.name)}</option>`).join('')}</select></div>
      <div><label class="form-label text-xs">Slot Beranda</label><select name="home_slot" id="event-home-slot" class="form-select text-xs"><option value="none">none</option><option value="spotlight">spotlight</option><option value="timetable">timetable</option></select></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Judul Agenda / Berita</label><input type="text" name="title" id="event-title" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Label Kategori</label><input type="text" name="category_label" id="event-category-label" class="form-input text-xs"></div>
      <div><label class="form-label text-xs">Nama Brand</label><input type="text" name="brand_name" id="event-brand-name" class="form-input text-xs" value="Habit Group"></div>
      <div><label class="form-label text-xs">Tanggal Event</label><input type="date" name="event_date" id="event-date" class="form-input text-xs" value="${today}"></div>
      <div><label class="form-label text-xs">Hari & Bulan</label><div class="grid grid-cols-2 gap-1.5"><input type="text" name="day_label" id="event-day-label" class="form-input text-xs" value="20"><input type="text" name="month_year_label" id="event-month-label" class="form-input text-xs" value="Des 2026"></div></div>
      <div><label class="form-label text-xs">Jam</label><input type="text" name="time_label" id="event-time-label" class="form-input text-xs" value="09.00 – 18.00 WIB"></div>
      <div><label class="form-label text-xs">Lokasi Singkat</label><input type="text" name="location_short" id="event-location-short" class="form-input text-xs" value="Sukabumi"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Nama Venue</label><input type="text" name="venue_name" id="event-venue-name" class="form-input text-xs"></div>
      <div><label class="form-label text-xs">Status Pendaftaran</label><input type="text" name="status_label" id="event-status-label" class="form-input text-xs" value="Pendaftaran Dibuka"></div>
      <div><label class="form-label text-xs">Kapasitas</label><input type="text" name="capacity_label" id="event-capacity-label" class="form-input text-xs" value="Terbuka untuk umum"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Alamat Lengkap</label><input type="text" name="full_address" id="event-full-address" class="form-input text-xs"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Cover Image URL</label><input type="text" name="cover_image" id="event-cover" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg"></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Ringkasan</label><textarea name="summary" id="event-summary" rows="2" class="form-textarea text-xs"></textarea></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Detail Lengkap</label><textarea name="body_paragraphs" id="event-body" rows="3" class="form-textarea text-xs"></textarea></div>
      <div class="md:col-span-4 flex flex-wrap gap-5 text-xs"><label class="inline-flex items-center gap-2"><input type="checkbox" name="rsvp_enabled" id="event-rsvp" value="1" checked> Aktifkan Form RSVP</label><label class="inline-flex items-center gap-2"><input type="checkbox" name="is_spotlight" id="event-spotlight" value="1"> Spotlight</label><select name="status" id="event-status" class="form-select text-xs w-36"><option value="published">Published</option><option value="draft">Draft</option></select></div>
    </div>
  </form>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar News & Events (${habitDb.news_events.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Tipe</th><th>Judul & Brand</th><th>Tanggal & Lokasi</th><th>Slot Home</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.news_events.map((e) => `<tr><td><span class="badge ${e.type === 'event' ? 'badge-info' : 'badge-warning'}">${h(e.type.toUpperCase())}</span></td><td><div class="font-bold">${h(e.title)}</div><div class="text-[11px] text-[var(--muted)]">${h(e.brand_name)} · ${h(e.status_label)}</div></td><td><div class="text-xs font-semibold">${h(e.full_date_label)}</div><div class="text-[11px] text-[var(--muted)]">${h(e.location_short)}</div></td><td><span class="badge badge-neutral">${h(e.home_slot)}</span></td><td class="text-right space-x-1"><button type="button" class="btn btn-secondary btn-sm btn-edit-event" data-id="${e.id}">Edit / Jadwal</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/event-proses.php" data-action="delete_event" data-id="${e.id}" data-reload="pages/news-events.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'career.php':
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">Career, Lowongan & Budaya Kerja</h2><p class="text-xs text-[var(--muted)]">Kelola lowongan kerja aktif di seluruh kolektif Habit Group, kualifikasi pelamar, dan kartu budaya kerja.</p></div>
  <form id="form-career-main" class="card ajax-form" data-proses="proses/career-proses.php" data-reload="pages/career.php">
    <input type="hidden" name="action" value="save_career"><input type="hidden" name="id" id="career-id" value="0">
    <div class="card-header"><h3 id="career-form-heading" class="text-sm font-bold text-[var(--text)]">+ Tambah Lowongan Baru</h3><div class="flex items-center gap-2"><button type="button" id="btn-reset-career-form" class="btn btn-secondary btn-sm">Reset Form</button><button type="submit" class="btn btn-primary btn-sm">Simpan Lowongan</button></div></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Posisi / Judul</label><input type="text" name="title" id="career-title" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Slug URL</label><input type="text" name="slug" id="career-slug" class="form-input text-xs font-mono" required></div>
      <div><label class="form-label text-xs">Departemen</label><select name="department" id="career-department" class="form-select text-xs"><option value="coffee">coffee</option><option value="kitchen">kitchen</option><option value="hospitality">hospitality</option><option value="hq">hq</option></select></div>
      <div><label class="form-label text-xs">Tipe Kerja</label><input type="text" name="employment_type" id="career-employment" class="form-input text-xs" value="Full-time"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Label Brand</label><input type="text" name="brand_label" id="career-brand-label" class="form-input text-xs" value="Habit Group"></div>
      <div><label class="form-label text-xs">Lokasi</label><input type="text" name="location" id="career-location" class="form-input text-xs" value="Sukabumi"></div>
      <div class="flex items-end pb-2"><label class="inline-flex items-center gap-2 text-xs font-semibold"><input type="checkbox" name="is_open" id="career-is-open" value="1" checked> Lowongan Dibuka</label></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Ringkasan Tugas</label><textarea name="summary" id="career-summary" rows="2" class="form-textarea text-xs"></textarea></div>
    </div>
  </form>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Lowongan (${habitDb.careers.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Posisi</th><th>Departemen & Brand</th><th>Lokasi</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.careers.map((c) => `<tr><td><div class="font-bold">${h(c.title)}</div><div class="text-[11px] font-mono text-[var(--muted)]">${h(c.employment_type)}</div></td><td><span class="badge badge-neutral">${h(c.department)}</span><div class="text-xs text-[var(--muted)] mt-0.5">${h(c.brand_label)}</div></td><td class="text-xs">${h(c.location)}</td><td><span class="badge ${c.is_open ? 'badge-success' : 'badge-neutral'}">${c.is_open ? 'Dibuka' : 'Ditutup'}</span></td><td class="text-right space-x-1"><button type="button" class="btn btn-secondary btn-sm btn-edit-career" data-id="${c.id}">Edit & Syarat</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_career" data-id="${c.id}" data-reload="pages/career.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;

    case 'contact-inbox.php':
      return `
<div class="space-y-6">
  <div><h2 class="text-lg font-extrabold text-[var(--text)]">Contact Topics, Pesan Masuk, RSVP, Lamaran & Newsletter</h2><p class="text-xs text-[var(--muted)]">Kelola topik formulir kontak dan seluruh data masuk dari pengunjung website Habit Group.</p></div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Topik Kontak (${habitDb.contact_topics.length})</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/inbox-proses.php" data-reload="pages/contact-inbox.php">
        <input type="hidden" name="action" value="save_topic"><input type="hidden" name="id" value="0"><input type="hidden" name="is_active" value="1">
        <input type="text" name="topic_key" class="form-input text-xs font-mono" placeholder="event-privat" required>
        <input type="text" name="label" class="form-input text-xs" placeholder="Label Topik" required>
        <input type="text" name="template_text" class="form-input text-xs md:col-span-2" placeholder="Template pesan otomatis">
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah Topik</button>
      </form>
      <div class="space-y-2">
        ${habitDb.contact_topics.map((t) => `<div class="p-3 rounded-lg border border-[var(--border)] flex items-center justify-between gap-3"><div><span class="badge badge-neutral font-mono">${h(t.topic_key)}</span><span class="text-xs font-bold ml-1.5">${h(t.label)}</span><div class="text-[11px] text-[var(--muted)] mt-0.5">${h(t.template_text)}</div></div><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_topic" data-id="${t.id}" data-reload="pages/contact-inbox.php">Hapus</button></div>`).join('')}
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Pesan Kontak Masuk (${habitDb.contact_messages.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Pengirim</th><th>Tujuan & Topik</th><th>Pesan</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.contact_messages.map((m) => `<tr><td><div class="font-bold text-xs">${h(m.sender_name)}</div><div class="text-[11px] text-[var(--muted)]">${h(m.sender_email)}</div></td><td class="text-xs">${h(m.target_brand)}<div class="text-[11px] text-[var(--muted)]">${h(m.topic_key)}</div></td><td class="text-xs max-w-md">${h(m.message_body)}</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_message_status" data-id="${m.id}"><option value="unread" ${sel(m.status, 'unread')}>Unread</option><option value="replied" ${sel(m.status, 'replied')}>Replied</option><option value="archived" ${sel(m.status, 'archived')}>Archived</option></select></td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_message" data-id="${m.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">3. Event RSVP (${habitDb.event_rsvps.length})</h3></div>
      <div class="table-container"><table class="data-table"><thead><tr><th>Tamu</th><th>Acara</th><th>Status</th><th class="text-right">Hapus</th></tr></thead><tbody>
        ${habitDb.event_rsvps.map((r) => `<tr><td><div class="font-bold text-xs">${h(r.guest_name)} (${r.guest_count})</div><div class="text-[11px] text-[var(--muted)]">${h(r.guest_email)}</div></td><td class="text-xs">${h(r.event_title_snapshot)}</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_rsvp_status" data-id="${r.id}"><option value="confirmed" ${sel(r.status, 'confirmed')}>Confirmed</option><option value="checked_in" ${sel(r.status, 'checked_in')}>Checked In</option><option value="cancelled" ${sel(r.status, 'cancelled')}>Cancelled</option></select></td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_rsvp" data-id="${r.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">4. Lamaran Karier (${habitDb.career_applications.length})</h3></div>
      <div class="table-container"><table class="data-table"><thead><tr><th>Pelamar</th><th>Posisi</th><th>Status</th><th class="text-right">Hapus</th></tr></thead><tbody>
        ${habitDb.career_applications.map((a) => `<tr><td><div class="font-bold text-xs">${h(a.applicant_name)}</div><div class="text-[11px] text-[var(--muted)]">${h(a.applicant_email)}</div></td><td class="text-xs">${h(a.job_title_snapshot)}</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_application_status" data-id="${a.id}"><option value="submitted" ${sel(a.status, 'submitted')}>Submitted</option><option value="reviewing" ${sel(a.status, 'reviewing')}>Reviewing</option><option value="interview" ${sel(a.status, 'interview')}>Interview</option><option value="accepted" ${sel(a.status, 'accepted')}>Accepted</option><option value="rejected" ${sel(a.status, 'rejected')}>Rejected</option></select></td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_application" data-id="${a.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>
</div>`;

    case 'brand-profile.php': {
      const brand = brands.find((b) => Number(b.id) === brandId);
      if (!brand) return '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
      return `
<form class="space-y-6 ajax-form" data-proses="proses/brand-proses.php" data-refresh-brands="1">
  <input type="hidden" name="action" value="save_brand_profile"><input type="hidden" name="id" value="${brand.id}">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><div class="flex items-center gap-2"><span class="badge badge-primary font-mono">#${h(brand.index_code)}</span><span class="badge badge-neutral">Pengaturan Brand Khusus</span></div><h2 class="text-lg font-extrabold text-[var(--text)] mt-1">${h(brand.name)}</h2><p class="text-xs text-[var(--muted)]">${h(brand.category_label)} · ${h(brand.location)}</p></div>
    <button type="submit" class="btn btn-primary">Simpan Profil Brand</button>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Identitas Dasar & Kategori</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-4">
      <div><label class="form-label text-xs">Kode Index</label><input type="text" name="index_code" class="form-input text-xs" value="${h(brand.index_code)}"></div>
      <div><label class="form-label text-xs">Nama Brand</label><input type="text" name="name" class="form-input text-xs" value="${h(brand.name)}" required></div>
      <div><label class="form-label text-xs">Slug URL</label><input type="text" name="slug" class="form-input text-xs font-mono" value="${h(brand.slug)}" required></div>
      <div><label class="form-label text-xs">Logo Variant</label><input type="text" name="logo_variant" class="form-input text-xs font-mono" value="${h(brand.logo_variant)}"></div>
      <div><label class="form-label text-xs">Kategori</label><select name="category" class="form-select text-xs"><option value="kopi-roti" ${sel(brand.category, 'kopi-roti')}>kopi-roti</option><option value="kuliner" ${sel(brand.category, 'kuliner')}>kuliner</option><option value="ruang-vila" ${sel(brand.category, 'ruang-vila')}>ruang-vila</option></select></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Label Kategori</label><input type="text" name="category_label" class="form-input text-xs" value="${h(brand.category_label)}"></div>
      <div><label class="form-label text-xs">Urutan Tampil</label><input type="number" name="sort_order" class="form-input text-xs" value="${brand.sort_order}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Tagline</label><input type="text" name="tagline" class="form-input text-xs" value="${h(brand.tagline)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Cover Image URL</label><input type="text" name="cover_image" class="form-input text-xs" value="${h(brand.cover_image)}"></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Deskripsi Singkat</label><textarea name="short_desc" rows="2" class="form-textarea text-xs">${h(brand.short_desc)}</textarea></div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Lokasi, Operasional & Kontak Brand</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-3 gap-4">
      <div><label class="form-label text-xs">Lokasi Singkat</label><input type="text" name="location" class="form-input text-xs" value="${h(brand.location)}"></div>
      <div><label class="form-label text-xs">Jam Operasional</label><input type="text" name="hours" class="form-input text-xs" value="${h(brand.hours)}"></div>
      <div><label class="form-label text-xs">Tahun Berdiri</label><input type="text" name="established_year" class="form-input text-xs" value="${h(brand.established_year)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Alamat Lengkap</label><input type="text" name="full_address" class="form-input text-xs" value="${h(brand.full_address)}"></div>
      <div><label class="form-label text-xs">Koordinat</label><input type="text" name="coordinates_lat_lng" class="form-input text-xs font-mono" value="${h(brand.coordinates_lat_lng)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Penanda Wilayah</label><input type="text" name="district_landmarks" class="form-input text-xs" value="${h(brand.district_landmarks)}"></div>
      <div><label class="form-label text-xs">Google Maps URL</label><input type="text" name="maps_url" class="form-input text-xs" value="${h(brand.maps_url)}"></div>
      <div><label class="form-label text-xs">Telepon / WhatsApp</label><input type="text" name="phone" class="form-input text-xs" value="${h(brand.phone)}"></div>
      <div><label class="form-label text-xs">Email Brand</label><input type="email" name="email" class="form-input text-xs" value="${h(brand.email)}"></div>
      <div><label class="form-label text-xs">Instagram Handle</label><input type="text" name="instagram_handle" class="form-input text-xs" value="${h(brand.instagram_handle)}"></div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">3. Narasi Sejarah, About & Section Headers</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="md:col-span-2"><label class="form-label text-xs">Headline Sejarah</label><input type="text" name="history_headline" class="form-input text-xs" value="${h(brand.history_headline)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Cerita Sejarah</label><textarea name="history_text" rows="3" class="form-textarea text-xs">${h(brand.history_text)}</textarea></div>
      <div class="md:col-span-2"><label class="form-label text-xs">About Highlight</label><input type="text" name="about_highlight" class="form-input text-xs" value="${h(brand.about_highlight)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">About Description</label><textarea name="about_description" rows="2" class="form-textarea text-xs">${h(brand.about_description)}</textarea></div>
      <div><label class="form-label text-xs">About Image URL</label><input type="text" name="about_image" class="form-input text-xs" value="${h(brand.about_image)}"></div>
      <div><label class="form-label text-xs">Atmosphere Tags</label><input type="text" name="atmosphere_tags" class="form-input text-xs" value="${h(brand.atmosphere_tags)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Crew Quote</label><input type="text" name="crew_quote" class="form-input text-xs" value="${h(brand.crew_quote)}"></div>
      <div><label class="form-label text-xs">Crew Showcase Image</label><input type="text" name="crew_showcase_image" class="form-input text-xs" value="${h(brand.crew_showcase_image)}"></div>
      <div><label class="form-label text-xs">Judul Section Produk</label><input type="text" name="product_section_title" class="form-input text-xs" value="${h(brand.product_section_title)}"></div>
      <div><label class="form-label text-xs">Headline Versatility</label><input type="text" name="versatility_headline" class="form-input text-xs" value="${h(brand.versatility_headline)}"></div>
      <div><label class="form-label text-xs">Next Brand Slug</label><input type="text" name="next_brand_slug" class="form-input text-xs font-mono" value="${h(brand.next_brand_slug)}"></div>
      <div class="md:col-span-2 flex flex-wrap gap-6 pt-2 text-xs">
        <label class="inline-flex items-center gap-2"><input type="checkbox" name="is_featured_home" value="1" ${chk(brand.is_featured_home)}> Tampilkan di Beranda</label>
        <label class="inline-flex items-center gap-2"><input type="checkbox" name="is_active" value="1" ${chk(brand.is_active)}> Status Brand Aktif</label>
      </div>
    </div>
  </div>
</form>`;
    }

    case 'brand-gallery.php': {
      const brand = brands.find((b) => Number(b.id) === brandId);
      if (!brand) return '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
      const items = habitDb.brand_galleries.filter((g) => Number(g.brand_id) === brandId);
      return `
<div class="space-y-6">
  <div><span class="badge badge-primary font-mono">#${h(brand.index_code)} · ${h(brand.name)}</span><h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Galeri Ruang — ${h(brand.name)}</h2></div>
  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-gallery.php?brand_id=${brandId}">
    <input type="hidden" name="action" value="save_brand_gallery"><input type="hidden" name="id" value="0"><input type="hidden" name="brand_id" value="${brandId}">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Foto Galeri</h3><button type="submit" class="btn btn-primary btn-sm">Simpan Foto</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Judul Foto</label><input type="text" name="title" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Grid Span</label><select name="grid_span" class="form-select text-xs"><option value="wide">wide</option><option value="narrow">narrow</option></select></div>
      <div><label class="form-label text-xs">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="${items.length + 1}"></div>
      <div><label class="form-label text-xs">URL Gambar</label><input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg" required></div>
      <div class="md:col-span-4"><label class="form-label text-xs">Caption Foto</label><input type="text" name="caption" class="form-input text-xs"></div>
    </div>
  </form>
  <div class="card"><div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Foto Galeri (${items.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Urutan</th><th>Judul & Caption</th><th>Layout</th><th>URL Gambar</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${items.length === 0 ? `<tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada foto galeri untuk brand ini.</td></tr>` : items.map((it) => `<tr><td class="font-mono font-bold">${it.sort_order}</td><td><div class="font-bold text-xs">${h(it.title)}</div><div class="text-[11px] text-[var(--muted)]">${h(it.caption)}</div></td><td><span class="badge badge-neutral">${h(it.grid_span)}</span></td><td class="text-[11px] font-mono text-[var(--muted)] max-w-xs truncate">${h(it.image_url)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_gallery" data-id="${it.id}" data-reload="pages/brand-gallery.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'brand-crew.php': {
      const brand = brands.find((b) => Number(b.id) === brandId);
      if (!brand) return '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
      const crew = habitDb.brand_crew.filter((c) => Number(c.brand_id) === brandId);
      return `
<div class="space-y-6">
  <div><span class="badge badge-primary font-mono">#${h(brand.index_code)} · ${h(brand.name)}</span><h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Tim & Crew — ${h(brand.name)}</h2></div>
  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-crew.php?brand_id=${brandId}">
    <input type="hidden" name="action" value="save_brand_crew"><input type="hidden" name="id" value="0"><input type="hidden" name="brand_id" value="${brandId}">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Anggota Crew</h3><button type="submit" class="btn btn-primary btn-sm">Simpan Crew</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Inisial</label><input type="text" name="initials" class="form-input text-xs uppercase" placeholder="AK" maxlength="5" required></div>
      <div><label class="form-label text-xs">Nama Crew</label><input type="text" name="name" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Jabatan</label><input type="text" name="role" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="${crew.length + 1}"></div>
      <div class="md:col-span-3"><label class="form-label text-xs">Catatan</label><input type="text" name="note" class="form-input text-xs"></div>
      <div><label class="form-label text-xs">URL Foto</label><input type="text" name="photo_url" class="form-input text-xs" value="/assets/images/admin_avatar.jpg"></div>
    </div>
  </form>
  <div class="card"><div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Crew (${crew.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Inisial</th><th>Nama & Jabatan</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${crew.length === 0 ? `<tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada crew terdaftar untuk brand ini.</td></tr>` : crew.map((c) => `<tr><td><span class="badge badge-primary font-mono">${h(c.initials)}</span></td><td><div class="font-bold text-xs">${h(c.name)}</div><div class="text-[11px] text-[var(--muted)]">${h(c.role)}</div></td><td class="text-xs text-[var(--text-secondary)]">${h(c.note)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_crew" data-id="${c.id}" data-reload="pages/brand-crew.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'brand-experiences.php': {
      const brand = brands.find((b) => Number(b.id) === brandId);
      if (!brand) return '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
      const exps = habitDb.brand_experiences.filter((e) => Number(e.brand_id) === brandId);
      const specs = habitDb.brand_atmosphere_specs.filter((s) => Number(s.brand_id) === brandId);
      return `
<div class="space-y-6">
  <div><span class="badge badge-primary font-mono">#${h(brand.index_code)} · ${h(brand.name)}</span><h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Pengalaman & Spesifikasi Atmosfer — ${h(brand.name)}</h2></div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">1. Pengalaman Tamu (${exps.length})</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-5 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-experiences.php?brand_id=${brandId}">
        <input type="hidden" name="action" value="save_brand_experience"><input type="hidden" name="id" value="0"><input type="hidden" name="brand_id" value="${brandId}">
        <input type="text" name="index_code" class="form-input text-xs" value="0${exps.length + 1}" required>
        <input type="text" name="title" class="form-input text-xs md:col-span-2" placeholder="Judul pengalaman" required>
        <input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg">
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah</button>
        <input type="text" name="detail" class="form-input text-xs md:col-span-5" placeholder="Penjelasan singkat pengalaman">
      </form>
      <div class="space-y-2">${exps.length === 0 ? `<div class="text-center text-xs text-[var(--muted)] py-4">Belum ada data pengalaman.</div>` : exps.map((ex) => `<div class="p-3.5 rounded-lg border border-[var(--border)] flex items-start justify-between gap-3"><div><span class="badge badge-primary font-mono">${h(ex.index_code)}</span><span class="text-xs font-bold ml-1.5">${h(ex.title)}</span><div class="text-xs text-[var(--muted)] mt-1">${h(ex.detail)}</div></div><button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_experience" data-id="${ex.id}" data-reload="pages/brand-experiences.php?brand_id=${brandId}">Hapus</button></div>`).join('')}</div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">2. Spesifikasi Atmosfer (${specs.length})</h3></div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-experiences.php?brand_id=${brandId}">
        <input type="hidden" name="action" value="save_brand_spec"><input type="hidden" name="id" value="0"><input type="hidden" name="brand_id" value="${brandId}">
        <input type="text" name="spec_label" class="form-input text-xs" placeholder="Kapasitas" required>
        <input type="text" name="spec_value" class="form-input text-xs md:col-span-2" placeholder="85 duduk · 150 berdiri" required>
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah Spek</button>
      </form>
      <div class="table-container border border-[var(--border)]"><table class="data-table"><thead><tr><th>Label</th><th>Nilai</th><th class="text-right">Aksi</th></tr></thead><tbody>
        ${specs.length === 0 ? `<tr><td colspan="3" class="text-center text-xs text-[var(--muted)] py-5">Belum ada spesifikasi atmosfer.</td></tr>` : specs.map((sp) => `<tr><td class="font-bold text-xs">${h(sp.spec_label)}</td><td class="text-xs">${h(sp.spec_value)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_spec" data-id="${sp.id}" data-reload="pages/brand-experiences.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>
</div>`;
    }

    case 'brand-products.php': {
      const brand = brands.find((b) => Number(b.id) === brandId);
      if (!brand) return '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
      const prods = habitDb.brand_products.filter((p) => Number(p.brand_id) === brandId);
      return `
<div class="space-y-6">
  <div><span class="badge badge-primary font-mono">#${h(brand.index_code)} · ${h(brand.name)}</span><h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Menu, Produk & Layanan — ${h(brand.name)}</h2></div>
  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-products.php?brand_id=${brandId}">
    <input type="hidden" name="action" value="save_brand_product"><input type="hidden" name="id" value="0"><input type="hidden" name="brand_id" value="${brandId}">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Menu / Layanan</h3><button type="submit" class="btn btn-primary btn-sm">Simpan Item</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Tipe Item</label><select name="product_type" class="form-select text-xs"><option value="signatures">signatures</option><option value="services">services</option></select></div>
      <div><label class="form-label text-xs">Nama Menu / Layanan</label><input type="text" name="name" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Label Harga</label><input type="text" name="price_label" class="form-input text-xs" placeholder="Rp 45.000" required></div>
      <div class="flex items-end pb-2"><label class="inline-flex items-center gap-2 text-xs font-semibold"><input type="checkbox" name="is_available" value="1" checked> Tersedia</label></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Deskripsi</label><input type="text" name="description" class="form-input text-xs"></div>
      <div><label class="form-label text-xs">URL Gambar</label><input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg"></div>
      <div><label class="form-label text-xs">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="${prods.length + 1}"></div>
    </div>
  </form>
  <div class="card"><div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Produk & Layanan (${prods.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Tipe</th><th>Nama & Deskripsi</th><th>Harga</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${prods.length === 0 ? `<tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada produk atau layanan terdaftar untuk brand ini.</td></tr>` : prods.map((p) => `<tr><td><span class="badge ${p.product_type === 'signatures' ? 'badge-primary' : 'badge-info'}">${h(p.product_type)}</span></td><td><div class="font-bold text-xs">${h(p.name)}</div><div class="text-[11px] text-[var(--muted)]">${h(p.description)}</div></td><td class="font-semibold text-xs whitespace-nowrap">${h(p.price_label)}</td><td><span class="badge ${p.is_available ? 'badge-success' : 'badge-neutral'}">${p.is_available ? 'Tersedia' : 'Habis'}</span></td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_product" data-id="${p.id}" data-reload="pages/brand-products.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'brand-versatility.php': {
      const brand = brands.find((b) => Number(b.id) === brandId);
      if (!brand) return '<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>';
      const items = habitDb.brand_versatility.filter((v) => Number(v.brand_id) === brandId);
      return `
<div class="space-y-6">
  <div><span class="badge badge-primary font-mono">#${h(brand.index_code)} · ${h(brand.name)}</span><h2 class="text-lg font-extrabold text-[var(--text)] mt-1">Versatility & Paket Acara — ${h(brand.name)}</h2></div>
  <form class="card ajax-form" data-proses="proses/brand-proses.php" data-reload="pages/brand-versatility.php?brand_id=${brandId}">
    <input type="hidden" name="action" value="save_brand_versatility"><input type="hidden" name="id" value="0"><input type="hidden" name="brand_id" value="${brandId}">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">+ Tambah Paket Acara</h3><button type="submit" class="btn btn-primary btn-sm">Simpan Paket</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-4 gap-3.5">
      <div><label class="form-label text-xs">Judul Paket Acara</label><input type="text" name="title" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">Kapasitas</label><input type="text" name="capacity_label" class="form-input text-xs" required></div>
      <div><label class="form-label text-xs">URL Gambar</label><input type="text" name="image_url" class="form-input text-xs" value="/assets/images/artisan_coffee.jpg"></div>
      <div><label class="form-label text-xs">Urutan</label><input type="number" name="sort_order" class="form-input text-xs" value="${items.length + 1}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Deskripsi Paket</label><input type="text" name="description" class="form-input text-xs"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Template Pesan Inquiry</label><input type="text" name="inquire_brief_template" class="form-input text-xs"></div>
    </div>
  </form>
  <div class="card"><div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Paket Acara (${items.length})</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Paket Acara</th><th>Kapasitas</th><th>Template Brief</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${items.length === 0 ? `<tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada paket acara terdaftar untuk brand ini.</td></tr>` : items.map((v) => `<tr><td><div class="font-bold text-xs">${h(v.title)}</div><div class="text-[11px] text-[var(--muted)]">${h(v.description)}</div></td><td><span class="badge badge-neutral">${h(v.capacity_label)}</span></td><td class="text-xs text-[var(--muted)] max-w-xs">${h(v.inquire_brief_template)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_versatility" data-id="${v.id}" data-reload="pages/brand-versatility.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    default:
      return `<div class="card p-6 text-sm text-[var(--danger)]">Halaman tidak ditemukan: ${h(pageName)}</div>`;
  }
}
