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

function rowAttr(obj) {
  return h(JSON.stringify(obj || {}));
}

function imgOrDefault(src, fallback = '/assets/images/artisan_coffee.jpg') {
  const v = String(src ?? '').trim();
  return v !== '' ? v : fallback;
}

function renderImageInput(name, currentVal = '', label = 'Gambar') {
  const val = String(currentVal ?? '').trim();
  const previewSrc = val !== '' ? val : '/assets/images/artisan_coffee.jpg';
  const fileLabel = val !== '' ? val.split('/').pop() : 'Belum ada file dipilih';
  return `
<div>
  <label class="form-label text-xs">${h(label)}</label>
  <div class="img-upload-box flex items-center gap-3 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]">
    <div class="w-20 h-16 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface)] shrink-0">
      <img src="${h(previewSrc)}" alt="Preview" class="img-preview-thumb w-full h-full object-cover" onerror="this.src='/assets/images/artisan_coffee.jpg'">
    </div>
    <div class="min-w-0 flex-1 space-y-1">
      <input type="hidden" name="${h(name)}" class="img-current-val" value="${h(val)}">
      <input type="file" name="${h(name)}_file" accept="image/*" class="img-upload-input block w-full text-xs text-[var(--muted)]">
      <div class="img-file-label text-[11px] text-[var(--muted)] truncate">${h(fileLabel)}</div>
    </div>
  </div>
</div>`;
}

function stripTags(str) {
  return String(str ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function plainSnippet(str, limit = 110) {
  const txt = stripTags(str);
  return txt.length > limit ? `${txt.slice(0, limit)}...` : txt;
}

function activeAdminUser() {
  const users = Array.isArray(habitDb.admin_users) ? habitDb.admin_users : [];
  return users.find((u) => Number(u.is_active) === 1) || {
    id: 1,
    username: 'admin',
    full_name: 'Super Admin Habit Group',
    role: 'superadmin'
  };
}

function renderRichEditor(name, currentHtml = '', label = 'Deskripsi', minHeight = '120px') {
  const val = String(currentHtml ?? '');
  let displayHtml = val;
  if (displayHtml !== '' && !displayHtml.includes('<')) {
    displayHtml = `<p>${h(displayHtml).replace(/\n/g, '<br>')}</p>`;
  }
  return `
<div class="rte-field">
  <label class="form-label text-xs">${h(label)}</label>
  <div class="rte-wrapper">
    <div class="rte-toolbar">
      <button type="button" class="rte-btn font-bold" data-cmd="bold" title="Bold">B</button>
      <button type="button" class="rte-btn italic" data-cmd="italic" title="Italic">I</button>
      <button type="button" class="rte-btn underline" data-cmd="underline" title="Underline">U</button>
      <span class="rte-sep"></span>
      <button type="button" class="rte-btn" data-cmd="formatBlock" data-val="H3" title="Subjudul">H3</button>
      <button type="button" class="rte-btn" data-cmd="insertUnorderedList" title="Bullet List">• List</button>
      <button type="button" class="rte-btn" data-cmd="insertOrderedList" title="Numbered List">1. List</button>
      <button type="button" class="rte-btn" data-cmd="formatBlock" data-val="BLOCKQUOTE" title="Kutipan">❝</button>
      <button type="button" class="rte-btn" data-cmd="removeFormat" title="Bersihkan Format">✕</button>
    </div>
    <div class="rte-editor" contenteditable="true" style="min-height:${h(minHeight)};">${displayHtml}</div>
    <textarea name="${h(name)}" class="hidden rte-hidden-input">${h(val)}</textarea>
  </div>
</div>`;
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
  const adminUser = activeAdminUser();
  const roleLabel = String(adminUser.role || 'admin');
  const capRole = roleLabel.charAt(0).toUpperCase() + roleLabel.slice(1);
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
        <div class="text-xs font-semibold text-[var(--text)]">${h(adminUser.full_name)}</div>
        <div class="text-[10px] text-[var(--muted)]">${h(capRole)} · Aktif</div>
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
    :root { --primary: #4f46e5; --primary-hover: #4338ca; --primary-light: rgba(79, 70, 229, 0.10); --primary-rgb: 79, 70, 229; --secondary: #0ea5e9; --secondary-light: rgba(14, 165, 233, 0.10); }
    [data-theme="dark"] { --primary: #6366f1; --primary-hover: #4f46e5; --primary-light: rgba(99, 102, 241, 0.20); --primary-rgb: 99, 102, 241; }
  </style>
</head>
<body class="min-h-screen antialiased">
  <div id="toast-container" aria-live="polite"></div>
  <div id="sidebar-backdrop" class="sidebar-backdrop hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"></div>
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
      <div class="flex flex-wrap items-center gap-2">
        <span class="badge badge-primary">Pusat Utama · Habit Group</span>
        <span class="badge ${w.intro_enabled ? 'badge-success' : 'badge-neutral'}">Intro Website: ${w.intro_enabled ? 'Aktif' : 'Nonaktif'}</span>
        <a href="https://habit-group-tbk.vercel.app/" target="_blank" rel="noopener noreferrer" class="badge badge-info">habit-group-tbk.vercel.app ↗</a>
      </div>
      <h2 class="text-xl md:text-2xl font-extrabold text-[var(--text)]">${h(w.site_name)} — ${h(w.site_tagline)}</h2>
      <p class="text-xs md:text-sm text-[var(--muted)]">Markas Pusat: ${h(w.hq_location_short)}. Kelola konten website atau pilih brand di sidebar kiri atas.</p>
    </div>
    <div class="flex flex-wrap gap-2 shrink-0">
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/web-settings.php" data-title="Web Settings & Intro">Web Settings</button>
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/home-sections.php" data-title="Home Sections & Cinema Slider">Home Slider</button>
      <button type="button" class="btn btn-primary btn-sm nav-link-btn" data-page="pages/journal.php" data-title="Habit Journal">+ Kelola Journal</button>
      <button type="button" class="btn btn-primary btn-sm nav-link-btn" data-page="pages/news-events.php" data-title="News & Events">+ Kelola Event</button>
    </div>
  </div>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="card p-4"><div class="flex items-center justify-between"><span class="text-xs text-[var(--muted)] font-medium">Total Brand</span><span class="badge badge-primary font-mono text-[10px]">Brands</span></div><div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums">${brands.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Kolektif gaya hidup & kuliner</div></div>
    <div class="card p-4"><div class="flex items-center justify-between"><span class="text-xs text-[var(--muted)] font-medium">Journal & Event</span><span class="badge badge-info font-mono text-[10px]">Konten</span></div><div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums">${habitDb.journals.length} / ${habitDb.news_events.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Artikel editorial / agenda aktif</div></div>
    <div class="card p-4"><div class="flex items-center justify-between"><span class="text-xs text-[var(--muted)] font-medium">Karier & Pelamar</span><span class="badge badge-success font-mono text-[10px]">Career</span></div><div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums">${openCareers} / ${habitDb.career_applications.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Lowongan dibuka / CV masuk</div></div>
    <div class="card p-4"><div class="flex items-center justify-between"><span class="text-xs text-[var(--muted)] font-medium">Pesan & RSVP</span><span class="badge badge-warning font-mono text-[10px]">Inbox</span></div><div class="text-2xl font-extrabold text-[var(--text)] mt-1.5 tabular-nums">${unread} / ${habitDb.event_rsvps.length}</div><div class="text-[11px] text-[var(--muted)] mt-1">Pesan belum dibaca / RSVP tamu</div></div>
  </div>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/page-settings.php" data-title="Halaman & Navigasi"><div class="text-xs font-bold text-[var(--text)]">Page Covers & Menu</div><div class="text-[11px] text-[var(--muted)] mt-0.5">${habitDb.page_settings.length} halaman utama</div></button>
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/home-sections.php" data-title="Home Sections & Cinema Slider"><div class="text-xs font-bold text-[var(--text)]">Home & Cinema Slider</div><div class="text-[11px] text-[var(--muted)] mt-0.5">${habitDb.cinema_slides.length} slide hero</div></button>
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/about-cms.php" data-title="About & Peta Ekspansi"><div class="text-xs font-bold text-[var(--text)]">About & Peta Ekspansi</div><div class="text-[11px] text-[var(--muted)] mt-0.5">${habitDb.about_stories.length} cerita · ${habitDb.expansion_cities.length} kota</div></button>
    <button type="button" class="card p-4 text-left hover:bg-[var(--surface-hover)] nav-link-btn" data-page="pages/contact-inbox.php" data-title="Contact, RSVP & Inbox"><div class="text-xs font-bold text-[var(--text)]">Contact, RSVP & Inbox</div><div class="text-[11px] text-[var(--muted)] mt-0.5">${unread} pesan baru</div></button>
  </div>
  <div class="card">
    <div class="card-header">
      <div><h3 class="text-sm font-bold text-[var(--text)]">Portofolio Our Brands</h3><p class="text-xs text-[var(--muted)]">Pilih brand untuk mengubah menu sidebar menjadi pengaturan khusus brand tersebut.</p></div>
      <button type="button" class="btn btn-secondary btn-sm nav-link-btn" data-page="pages/brands.php" data-title="Portofolio Brand Habit Group">Semua Brand</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      ${brands.map((b) => `
      <div class="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] flex flex-col justify-between gap-3">
        <div class="flex items-start gap-3">
          <img src="${h(imgOrDefault(b.cover_image))}" alt="${h(b.name)}" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'">
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1.5"><span class="font-mono text-[11px] font-bold text-[var(--muted)]">#${h(b.index_code)}</span><span class="badge ${b.is_active ? 'badge-success' : 'badge-neutral'} text-[10px]">${b.is_active ? 'Aktif' : 'Nonaktif'}</span></div>
            <h4 class="text-sm font-bold text-[var(--text)] truncate mt-0.5">${h(b.name)}</h4>
            <p class="text-[11px] text-[var(--muted)] truncate">${h(b.category_label)}</p>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <span class="text-[11px] text-[var(--muted)] truncate">${h(b.location)}</span>
          <button type="button" class="btn btn-primary btn-sm switch-brand-btn shrink-0" data-brand-id="${b.id}">Kelola →</button>
        </div>
      </div>`).join('')}
    </div>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Habit Journal Terbaru</h3><button type="button" class="btn btn-ghost btn-sm nav-link-btn" data-page="pages/journal.php" data-title="Habit Journal">Lihat Semua</button></div>
      <div class="divide-y divide-[var(--border)]">
        ${journals.map((j) => `<div class="px-5 py-3 flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><img src="${h(imgOrDefault(j.cover_image))}" alt="" class="w-12 h-9 rounded-md object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'"><div class="min-w-0"><div class="text-xs font-bold text-[var(--text)] truncate">${h(j.index_code)} · ${h(j.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(j.brand_tag)} · ${h(j.published_date_label)}</div></div></div><span class="badge ${j.home_slot !== 'none' ? 'badge-primary' : 'badge-neutral'} shrink-0">${h(String(j.home_slot).toUpperCase())}</span></div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">News & Events Terjadwal</h3><button type="button" class="btn btn-ghost btn-sm nav-link-btn" data-page="pages/news-events.php" data-title="News & Events">Lihat Semua</button></div>
      <div class="divide-y divide-[var(--border)]">
        ${events.map((e) => `<div class="px-5 py-3 flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><img src="${h(imgOrDefault(e.cover_image))}" alt="" class="w-12 h-9 rounded-md object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'"><div class="min-w-0"><div class="text-xs font-bold text-[var(--text)] truncate">${h(e.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(e.brand_name)} · ${h(e.full_date_label)}</div></div></div><span class="badge ${e.type === 'event' ? 'badge-info' : 'badge-warning'} shrink-0">${h(e.type)}</span></div>`).join('')}
      </div>
    </div>
  </div>
</div>`;
    }

    case 'web-settings.php': {
      const trip = {};
      for (const t of habitDb.intro_triptych_cards) trip[t.position_slot] = t;
      return `
<form class="space-y-5 ajax-form" data-proses="proses/habit-settings-proses.php" data-tab-scope="1">
  <input type="hidden" name="action" value="save_web_settings">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Web Settings, HQ & Kinetic Intro</h2><p class="text-xs text-[var(--muted)]">Pilih tab di bawah untuk mengatur identitas website, kontak HQ, animasi intro triptych, dan banner global.</p></div>
    <button type="submit" class="btn btn-primary">Simpan Pengaturan</button>
  </div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="ws-identity">1. Identitas & SEO</button>
    <button type="button" class="ui-tab-btn" data-tab="ws-hq">2. HQ & Footer</button>
    <button type="button" class="ui-tab-btn" data-tab="ws-intro">3. Kinetic Intro & Triptych</button>
    <button type="button" class="ui-tab-btn" data-tab="ws-banners">4. Banner & Newsletter</button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="ws-identity">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Identitas Website & SEO Global</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label text-xs">Nama Situs</label><input type="text" name="site_name" class="form-input text-xs" value="${h(w.site_name)}" required></div>
      <div><label class="form-label text-xs">Tagline Situs</label><input type="text" name="site_tagline" class="form-input text-xs" value="${h(w.site_tagline)}"></div>
      <div><label class="form-label text-xs">Meta Title</label><input type="text" name="meta_title" class="form-input text-xs" value="${h(w.meta_title)}"></div>
      <div><label class="form-label text-xs">Tema Bawaan Website</label><select name="default_theme" class="form-select text-xs"><option value="dark" ${sel(w.default_theme, 'dark')}>Dark</option><option value="light" ${sel(w.default_theme, 'light')}>Light</option></select></div>
      <div class="md:col-span-2">${renderRichEditor('meta_description', w.meta_description, 'Meta Description', '90px')}</div>
      <div class="md:col-span-2">${renderImageInput('og_image_url', w.og_image_url, 'OG Image Share Preview')}</div>
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ws-hq">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Markas Pusat (HQ) & Footer Global</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label text-xs">HQ Eyebrow</label><input type="text" name="hq_eyebrow" class="form-input text-xs" value="${h(w.hq_eyebrow)}"></div>
      <div><label class="form-label text-xs">Lokasi Singkat HQ</label><input type="text" name="hq_location_short" class="form-input text-xs" value="${h(w.hq_location_short)}"></div>
      <div><label class="form-label text-xs">Email HQ</label><input type="email" name="hq_email" class="form-input text-xs" value="${h(w.hq_email)}"></div>
      <div><label class="form-label text-xs">Telepon / WhatsApp HQ</label><input type="text" name="hq_phone" class="form-input text-xs" value="${h(w.hq_phone)}"></div>
      <div class="md:col-span-2">${renderRichEditor('hq_address', w.hq_address, 'Alamat Lengkap HQ', '90px')}</div>
      <div><label class="form-label text-xs">Footer Headline</label><input type="text" name="footer_headline" class="form-input text-xs" value="${h(w.footer_headline)}"></div>
      <div><label class="form-label text-xs">Footer CTA Label</label><input type="text" name="footer_cta_label" class="form-input text-xs" value="${h(w.footer_cta_label)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Copyright Footer</label><input type="text" name="footer_copyright" class="form-input text-xs" value="${h(w.footer_copyright)}"></div>
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ws-intro">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Kinetic Intro & Kartu Triptych</h3><label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"><input type="checkbox" name="intro_enabled" value="1" ${chk(w.intro_enabled)}> <span>Aktifkan Intro</span></label></div>
    <div class="card-body space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div><label class="form-label text-xs">Intro Eyebrow</label><input type="text" name="intro_eyebrow" class="form-input text-xs" value="${h(w.intro_eyebrow)}"></div>
        <div><label class="form-label text-xs">Word 1</label><input type="text" name="intro_word_1" class="form-input text-xs" value="${h(w.intro_word_1)}"></div>
        <div><label class="form-label text-xs">Word 2</label><input type="text" name="intro_word_2" class="form-input text-xs" value="${h(w.intro_word_2)}"></div>
        <div><label class="form-label text-xs">Footer Kiri Intro</label><input type="text" name="intro_footer_left" class="form-input text-xs" value="${h(w.intro_footer_left)}"></div>
        <div><label class="form-label text-xs">Footer Kanan Intro</label><input type="text" name="intro_footer_right" class="form-input text-xs" value="${h(w.intro_footer_right)}"></div>
        <div><label class="form-label text-xs">Durasi Intro (ms)</label><input type="number" name="intro_duration_ms" class="form-input text-xs" value="${Number(w.intro_duration_ms)}"></div>
        <div class="md:col-span-3">${renderImageInput('intro_bg_image', w.intro_bg_image, 'Background Image Intro')}</div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[var(--border)]">
        ${[['left', 'Kartu Kiri'], ['center', 'Kartu Tengah'], ['right', 'Kartu Kanan']].map(([slot, lbl]) => `
        <div class="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] space-y-3">
          <div class="text-xs font-bold text-[var(--text)]">${lbl}</div>
          <div><label class="form-label text-xs">Label Kartu</label><input type="text" name="triptych_label_${slot}" class="form-input text-xs" value="${h(trip[slot]?.label)}"></div>
          ${renderImageInput('triptych_image_' + slot, trip[slot]?.image_url, 'Gambar Kartu')}
        </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ws-banners">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Coming Soon Banner, Atmospheric Divider & Newsletter</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label text-xs">Coming Soon Badge</label><input type="text" name="coming_soon_badge" class="form-input text-xs" value="${h(w.coming_soon_badge)}"></div>
      <div><label class="form-label text-xs">Coming Soon CTA Label</label><input type="text" name="coming_soon_cta_label" class="form-input text-xs" value="${h(w.coming_soon_cta_label)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Coming Soon Headline</label><input type="text" name="coming_soon_headline" class="form-input text-xs" value="${h(w.coming_soon_headline)}"></div>
      <div class="md:col-span-2">${renderRichEditor('coming_soon_description', w.coming_soon_description, 'Coming Soon Description', '100px')}</div>
      <div class="md:col-span-2">${renderImageInput('coming_soon_bg_image', w.coming_soon_bg_image, 'Background Coming Soon Banner')}</div>
      <div><label class="form-label text-xs">Divider Eyebrow</label><input type="text" name="divider_eyebrow" class="form-input text-xs" value="${h(w.divider_eyebrow)}"></div>
      <div><label class="form-label text-xs">Divider Headline</label><input type="text" name="divider_headline" class="form-input text-xs" value="${h(w.divider_headline)}"></div>
      <div class="md:col-span-2">${renderRichEditor('divider_subcopy', w.divider_subcopy, 'Divider Subcopy', '100px')}</div>
      <div class="md:col-span-2">${renderImageInput('divider_bg_image', w.divider_bg_image, 'Background Atmospheric Divider')}</div>
      <div><label class="form-label text-xs">Newsletter Eyebrow</label><input type="text" name="newsletter_eyebrow" class="form-input text-xs" value="${h(w.newsletter_eyebrow)}"></div>
      <div><label class="form-label text-xs">Newsletter Headline</label><input type="text" name="newsletter_headline" class="form-input text-xs" value="${h(w.newsletter_headline)}"></div>
    </div>
  </div>
</form>`;
    }

    case 'page-settings.php': {
      const pages = [...habitDb.page_settings].sort((a, b) => a.sort_order - b.sort_order);
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Halaman Utama & Navigasi (${pages.length})</h2><p class="text-xs text-[var(--muted)]">Klik tombol Edit pada baris halaman untuk memperbarui cover gambar, label navigasi, visibilitas menu, dan SEO.</p></div>
  </div>
  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Cover</th><th>Index & Menu</th><th>Cover Headline</th><th>Visibilitas</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          ${pages.map((p) => `
          <tr>
            <td><img src="${h(imgOrDefault(p.cover_image))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
            <td><div class="flex items-center gap-2"><span class="badge badge-primary font-mono">${h(p.menu_index)}</span><span class="font-bold text-xs text-[var(--text)]">${h(p.nav_label)}</span></div><div class="text-[11px] font-mono text-[var(--muted)] mt-0.5">${h(p.url_path)}</div></td>
            <td class="max-w-xs"><div class="text-xs font-semibold text-[var(--text)] truncate">${h(p.cover_title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(p.cover_subtitle, 100))}</div></td>
            <td><div class="flex flex-wrap gap-1">${p.show_in_topbar ? '<span class="badge badge-success text-[10px]">Topbar</span>' : ''}${p.show_in_menu ? '<span class="badge badge-info text-[10px]">Drawer</span>' : ''}${p.show_in_footer ? '<span class="badge badge-neutral text-[10px]">Footer</span>' : ''}</div></td>
            <td class="text-right"><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="page_setting" data-row="${rowAttr(p)}">Edit Halaman</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>`;
    }

    case 'home-sections.php': {
      const slides = [...habitDb.cinema_slides].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      return `
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Home Sections & Cinema Hero Slider</h2><p class="text-xs text-[var(--muted)]">Kelola slide hero utama halaman depan serta 8 blok copy section beranda.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="cinema_slide">+ Tambah Slide Hero</button>
  </div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="hs-slides">Cinema Hero Slider <span class="ui-tab-count">${slides.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="hs-blocks">Copy Blocks Beranda <span class="ui-tab-count">${habitDb.home_sections.length}</span></button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="hs-slides">
    <div class="card-header"><div><h3 class="text-sm font-bold text-[var(--text)]">Daftar Cinema Hero Slides</h3><p class="text-xs text-[var(--muted)]">Slide foto yang berganti pada hero utama halaman beranda.</p></div><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="cinema_slide">+ Tambah Slide</button></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Preview</th><th>Kode</th><th>Label Lokasi & Alt</th><th>Brand Terkait</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          ${slides.map((sl) => {
            const b = brands.find((x) => Number(x.id) === Number(sl.brand_id));
            return `<tr>
              <td><img src="${h(imgOrDefault(sl.image_url))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
              <td class="font-mono font-bold text-xs">${h(sl.index_code)}</td>
              <td class="max-w-xs"><div class="font-semibold text-xs text-[var(--text)]">${h(sl.location_label)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(sl.alt_text)}</div></td>
              <td class="text-xs">${h(b ? b.name : 'Habit Group')}</td>
              <td><span class="badge ${sl.is_active ? 'badge-success' : 'badge-neutral'}">${sl.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="cinema_slide" data-row="${rowAttr(sl)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/habit-settings-proses.php" data-action="delete_cinema_slide" data-id="${sl.id}" data-reload="pages/home-sections.php">Hapus</button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="hs-blocks">
    <div class="card-header"><div><h3 class="text-sm font-bold text-[var(--text)]">Copy Blocks Beranda (${habitDb.home_sections.length} Blok)</h3><p class="text-xs text-[var(--muted)]">Klik Edit untuk mengubah judul, deskripsi, tombol CTA, dan gambar section.</p></div></div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Preview</th><th>Section Key</th><th>Eyebrow & Headline</th><th>Tombol CTA</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          ${habitDb.home_sections.map((sec) => `
          <tr>
            <td>${sec.image_url ? `<img src="${h(sec.image_url)}" alt="" class="w-14 h-10 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">` : `<div class="w-14 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-center text-[10px] text-[var(--muted)]">Teks</div>`}</td>
            <td><span class="badge badge-neutral font-mono text-[11px]">${h(sec.section_key)}</span></td>
            <td class="max-w-sm"><div class="text-[11px] text-[var(--muted)]">${h(sec.eyebrow)}</div><div class="text-xs font-bold text-[var(--text)] truncate">${h(sec.headline)}</div></td>
            <td class="text-xs"><div class="font-medium">${h(sec.cta_label || '-')}</div><div class="text-[11px] font-mono text-[var(--muted)]">${h(sec.cta_url || '-')}</div></td>
            <td><span class="badge ${sec.is_active ? 'badge-success' : 'badge-neutral'}">${sec.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
            <td class="text-right"><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="home_section" data-row="${rowAttr(sec)}">Edit</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>`;
    }

    case 'brands.php':
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Portofolio Our Brands (${brands.length})</h2><p class="text-xs text-[var(--muted)]">Klik "Edit & Kelola" untuk membuka ruang kerja khusus brand (profil, galeri, crew, menu, dan paket acara).</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_create">+ Tambah Brand Baru</button>
  </div>
  <div class="card">
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Cover</th><th>Kode</th><th>Nama Brand & Slug</th><th>Kategori</th><th>Lokasi & Jam</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          ${brands.map((b) => `
          <tr>
            <td><img src="${h(imgOrDefault(b.cover_image))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
            <td class="font-mono font-bold text-xs">${h(b.index_code)}</td>
            <td><div class="font-bold text-xs text-[var(--text)]">${h(b.name)}</div><div class="text-[11px] font-mono text-[var(--muted)]">/brand/${h(b.slug)}</div></td>
            <td><span class="badge badge-neutral text-[10px]">${h(b.category)}</span><div class="text-[11px] text-[var(--muted)] mt-0.5">${h(b.category_label)}</div></td>
            <td><div class="text-xs">${h(b.location)}</div><div class="text-[11px] text-[var(--muted)]">${h(b.hours)}</div></td>
            <td><span class="badge ${b.is_active ? 'badge-success' : 'badge-neutral'}">${b.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
            <td class="text-right space-x-1.5 whitespace-nowrap">
              <button type="button" class="btn btn-primary btn-sm switch-brand-btn" data-brand-id="${b.id}">Edit & Kelola</button>
              <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand" data-id="${b.id}" data-reload="pages/brands.php" data-refresh-brands="1">Hapus</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</div>`;

    case 'about-cms.php': {
      const metrics = [...habitDb.group_metrics].sort((a, b) => a.sort_order - b.sort_order);
      const stories = [...habitDb.about_stories].sort((a, b) => a.sort_order - b.sort_order);
      const visions = [...habitDb.about_visions_missions].sort((a, b) => String(a.item_type).localeCompare(String(b.item_type)) || a.sort_order - b.sort_order);
      const milestones = [...habitDb.about_milestones].sort((a, b) => a.sort_order - b.sort_order);
      const team = [...habitDb.team_members].sort((a, b) => a.sort_order - b.sort_order);
      const gallery = [...habitDb.about_gallery].sort((a, b) => a.sort_order - b.sort_order);
      const cities = [...habitDb.expansion_cities].sort((a, b) => a.sort_order - b.sort_order);
      return `
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5"><h2 class="text-lg font-extrabold text-[var(--text)]">About Us, Tim, Milestone & Peta Ekspansi</h2><p class="text-xs text-[var(--muted)] mt-0.5">Pilih tab di bawah untuk mengelola tiap bagian halaman About Habit Group secara rapi.</p></div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="ab-metrics">Metrik <span class="ui-tab-count">${metrics.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-stories">Cerita <span class="ui-tab-count">${stories.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-visions">Visi & Misi <span class="ui-tab-count">${visions.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-milestones">Milestone <span class="ui-tab-count">${milestones.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-team">Tim <span class="ui-tab-count">${team.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-gallery">Galeri <span class="ui-tab-count">${gallery.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-cities">Ekspansi <span class="ui-tab-count">${cities.length}</span></button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="ab-metrics">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Metrik Habit Group</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="metric">+ Tambah Metrik</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Angka / Nilai</th><th>Label & Sublabel</th><th>Penempatan</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${metrics.map((m) => `<tr><td class="text-base font-extrabold text-[var(--primary)] tabular-nums">${h(m.metric_value)}</td><td><div class="font-bold text-xs text-[var(--text)]">${h(m.metric_label)}</div><div class="text-[11px] text-[var(--muted)]">${h(m.metric_sublabel)}</div></td><td><div class="flex flex-wrap gap-1">${m.show_on_home ? '<span class="badge badge-info text-[10px]">Beranda</span>' : ''}${m.show_on_about ? '<span class="badge badge-neutral text-[10px]">About</span>' : ''}</div></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="metric" data-row="${rowAttr(m)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_metric" data-id="${m.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-stories">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Cerita Perjalanan (About Stories)</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="story">+ Tambah Cerita</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Gambar</th><th>Tab Label</th><th>Headline & Isi</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${stories.map((st) => `<tr><td><img src="${h(imgOrDefault(st.image_url))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td><span class="badge badge-neutral font-mono text-[11px]">${h(st.tab_label)}</span></td><td class="max-w-md"><div class="font-bold text-xs text-[var(--text)]">${h(st.headline)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(st.content, 110))}</div></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="story" data-row="${rowAttr(st)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_story" data-id="${st.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-visions">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Visi & Misi Habit Group</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="vision_mission">+ Tambah Visi / Misi</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Tipe & Kode</th><th>Judul</th><th>Penjelasan</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${visions.map((vm) => `<tr><td><span class="badge ${vm.item_type === 'vision' ? 'badge-primary' : 'badge-info'}">${h(vm.item_type)}</span>${vm.index_code ? `<span class="font-mono text-xs text-[var(--muted)] ml-1">${h(vm.index_code)}</span>` : ''}</td><td class="font-bold text-xs text-[var(--text)]">${h(vm.title)}</td><td class="text-xs text-[var(--muted)] max-w-md">${h(plainSnippet(vm.description, 110))}</td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="vision_mission" data-row="${rowAttr(vm)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_vision_mission" data-id="${vm.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-milestones">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Jejak Langkah & Milestone</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="milestone">+ Tambah Milestone</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Foto</th><th>Tahun</th><th>Judul & Deskripsi</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${milestones.map((ms) => `<tr><td><img src="${h(imgOrDefault(ms.image_url))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td class="font-mono font-bold text-xs text-[var(--primary)]">${h(ms.year_label)}</td><td class="max-w-md"><div class="font-bold text-xs text-[var(--text)]">${h(ms.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(ms.description, 110))}</div></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="milestone" data-row="${rowAttr(ms)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_milestone" data-id="${ms.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-team">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Tim Kepemimpinan Habit Group</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="team_member">+ Tambah Anggota Tim</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Foto</th><th>Nama Lengkap</th><th>Jabatan</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${team.map((tm) => `<tr><td><img src="${h(imgOrDefault(tm.photo_url, '/assets/images/admin_avatar.jpg'))}" alt="" class="w-10 h-10 rounded-full object-cover border border-[var(--border)]" onerror="this.src='/assets/images/admin_avatar.jpg'"></td><td class="font-bold text-xs text-[var(--text)]">${h(tm.name)}</td><td class="text-xs text-[var(--muted)]">${h(tm.role)}</td><td><span class="badge ${tm.is_active ? 'badge-success' : 'badge-neutral'}">${tm.is_active ? 'Aktif' : 'Nonaktif'}</span></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="team_member" data-row="${rowAttr(tm)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_team_member" data-id="${tm.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-gallery">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Galeri Visual About</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="about_gallery">+ Tambah Foto Galeri</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      ${gallery.map((ag) => `<div class="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] overflow-hidden flex flex-col"><img src="${h(imgOrDefault(ag.image_url))}" alt="" class="w-full h-36 object-cover border-b border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"><div class="p-3.5 flex-1 flex flex-col justify-between gap-3"><div><h4 class="text-xs font-bold text-[var(--text)]">${h(ag.title)}</h4><p class="text-[11px] text-[var(--muted)] mt-1">${h(plainSnippet(ag.caption, 110))}</p></div><div class="flex items-center justify-end gap-1.5 pt-2 border-t border-[var(--border)]"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="about_gallery" data-row="${rowAttr(ag)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_about_gallery" data-id="${ag.id}" data-reload="pages/about-cms.php">Hapus</button></div></div></div>`).join('')}
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-cities">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Peta Ekspansi Kota Indonesia</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="expansion_city">+ Tambah Kota</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Kota & Wilayah</th><th>Status</th><th>Target</th><th>Ringkasan</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${cities.map((c) => `<tr><td><div class="font-bold text-xs text-[var(--text)]">${h(c.city_name)} ${c.is_default ? '<span class="badge badge-primary text-[10px]">Default</span>' : ''}</div><div class="text-[11px] text-[var(--muted)]">${h(c.region_label)}</div></td><td><span class="badge ${c.status === 'active' ? 'badge-success' : 'badge-neutral'}">${h(c.status_label)}</span></td><td class="text-xs font-semibold">${h(c.target_badge)}</td><td class="text-xs text-[var(--muted)] max-w-xs">${h(plainSnippet(c.summary, 110))}</td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="expansion_city" data-row="${rowAttr(c)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_expansion_city" data-id="${c.id}" data-reload="pages/about-cms.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'journal.php':
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Habit Journal (${habitDb.journals.length})</h2><p class="text-xs text-[var(--muted)]">Kelola artikel Ruang & Arsitektur atau Dapur & Rasa, cover gambar, slot beranda, serta sub-bagian & poin ringkas.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="journal">+ Tulis Artikel Baru</button>
  </div>
  <div class="card">
    <div class="table-container"><table class="data-table"><thead><tr><th>Cover</th><th>Kode</th><th>Judul & Penerbit</th><th>Kategori</th><th>Slot Home</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.journals.map((j) => {
        const pub = (habitDb.admin_users || []).find((u) => Number(u.id) === Number(j.author_user_id));
        const relB = brands.find((x) => Number(x.id) === Number(j.brand_id));
        const pubName = pub ? pub.full_name : j.author_name;
        const bName = relB ? relB.name : j.brand_tag;
        const snip = plainSnippet(j.excerpt || j.opening_paragraphs, 95);
        return `<tr><td><img src="${h(imgOrDefault(j.cover_image))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td class="font-mono font-bold text-xs">${h(j.index_code)}</td><td class="max-w-xs"><div class="font-bold text-xs text-[var(--text)] truncate">${h(j.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(bName)} · ${h(pubName)} · ${h(j.published_date_label)} · ${h(j.read_time)}</div>${snip ? `<div class="text-[11px] text-[var(--muted)] truncate mt-0.5">${h(snip)}</div>` : ''}</td><td><span class="badge badge-neutral text-[11px]">${h(j.category_label)}</span></td><td><span class="badge ${j.home_slot !== 'none' ? 'badge-primary' : 'badge-neutral'} text-[11px]">${h(String(j.home_slot).toUpperCase())}</span></td><td><span class="badge ${j.status === 'published' ? 'badge-success' : 'badge-warning'} text-[11px]">${h(j.status)}</span></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="journal" data-row="${rowAttr(j)}">Edit</button><button type="button" class="btn btn-secondary btn-sm btn-edit-journal" data-id="${j.id}">Sub-Bagian</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/journal-proses.php" data-action="delete_journal" data-id="${j.id}" data-reload="pages/journal.php">Hapus</button></td></tr>`;
      }).join('')}
    </tbody></table></div>
  </div>
</div>`;

    case 'news-events.php':
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">News & Events (${habitDb.news_events.length})</h2><p class="text-xs text-[var(--muted)]">Kelola agenda acara komunitas, RSVP tamu, berita pembukaan gerai baru, serta penempatannya di Beranda.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="event">+ Tambah News / Event</button>
  </div>
  <div class="card">
    <div class="table-container"><table class="data-table"><thead><tr><th>Cover</th><th>Tipe</th><th>Judul & Brand</th><th>Tanggal & Venue</th><th>Slot Home</th><th>RSVP</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.news_events.map((e) => {
        const cr = (habitDb.admin_users || []).find((u) => Number(u.id) === Number(e.created_by_user_id));
        const relB = brands.find((x) => Number(x.id) === Number(e.brand_id));
        const creatorName = cr ? cr.full_name : 'Super Admin Habit Group';
        const bName = relB ? relB.name : e.brand_name;
        const snip = plainSnippet(e.summary || e.description, 95);
        return `<tr><td><img src="${h(imgOrDefault(e.cover_image))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td><span class="badge ${e.type === 'event' ? 'badge-info' : 'badge-warning'}">${h(e.type)}</span></td><td class="max-w-xs"><div class="font-bold text-xs text-[var(--text)] truncate">${h(e.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(bName)} · ${h(e.category_label)} · ${h(creatorName)}</div>${snip ? `<div class="text-[11px] text-[var(--muted)] truncate mt-0.5">${h(snip)}</div>` : ''}</td><td><div class="text-xs font-medium">${h(e.full_date_label)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(e.venue_name || e.location_short)}</div></td><td><span class="badge ${e.home_slot !== 'none' ? 'badge-primary' : 'badge-neutral'} text-[11px]">${h(String(e.home_slot).toUpperCase())}</span></td><td><span class="badge ${e.rsvp_enabled ? 'badge-success' : 'badge-neutral'} text-[11px]">${e.rsvp_enabled ? 'RSVP Aktif' : 'Non-RSVP'}</span></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="event" data-row="${rowAttr(e)}">Edit</button><button type="button" class="btn btn-secondary btn-sm btn-edit-event" data-id="${e.id}">Sorotan</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/event-proses.php" data-action="delete_event" data-id="${e.id}" data-reload="pages/news-events.php">Hapus</button></td></tr>`;
      }).join('')}
    </tbody></table></div>
  </div>
</div>`;

    case 'career.php':
      return `
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Career, Lowongan & Budaya Kerja</h2><p class="text-xs text-[var(--muted)]">Kelola posisi lowongan aktif, syarat kualifikasi tiap posisi, serta kartu budaya kerja Habit Group.</p></div>
  </div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="cr-jobs">Lowongan Kerja <span class="ui-tab-count">${habitDb.careers.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="cr-culture">Kartu Budaya Kerja <span class="ui-tab-count">${habitDb.career_culture_cards.length}</span></button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="cr-jobs">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Lowongan Kerja</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="career">+ Tambah Lowongan</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Posisi & Lokasi</th><th>Departemen</th><th>Penempatan Brand</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.careers.map((c) => `<tr><td><div class="font-bold text-xs text-[var(--text)]">${h(c.title)}</div><div class="text-[11px] text-[var(--muted)]">${h(c.employment_type)} · ${h(c.location)}</div></td><td><span class="badge badge-neutral text-[11px]">${h(c.department)}</span></td><td class="text-xs">${h(c.brand_label)}</td><td><span class="badge ${c.is_open ? 'badge-success' : 'badge-neutral'}">${c.is_open ? 'Dibuka' : 'Ditutup'}</span></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="career" data-row="${rowAttr(c)}">Edit</button><button type="button" class="btn btn-secondary btn-sm btn-edit-career" data-id="${c.id}">Syarat</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_career" data-id="${c.id}" data-reload="pages/career.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="cr-culture">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Kartu Budaya Kerja</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="culture_card">+ Tambah Kartu Budaya</button></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      ${habitDb.career_culture_cards.map((cc) => `<div class="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] overflow-hidden flex flex-col"><img src="${h(imgOrDefault(cc.image_url))}" alt="" class="w-full h-36 object-cover border-b border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"><div class="p-3.5 flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs font-bold text-[var(--text)] truncate">${h(cc.title)}</div><div class="text-[11px] text-[var(--muted)]">Urutan #${cc.sort_order}</div></div><div class="flex items-center gap-1.5 shrink-0"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="culture_card" data-row="${rowAttr(cc)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/career-proses.php" data-action="delete_culture_card" data-id="${cc.id}" data-reload="pages/career.php">Hapus</button></div></div></div>`).join('')}
    </div>
  </div>
</div>`;

    case 'contact-inbox.php':
      return `
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5"><h2 class="text-lg font-extrabold text-[var(--text)]">Contact, RSVP, Lamaran & Newsletter</h2><p class="text-xs text-[var(--muted)] mt-0.5">Kelola pesan pengunjung, pendaftaran acara, lamaran kerja masuk, topik formulir, dan subscriber newsletter.</p></div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="in-messages">Pesan Masuk <span class="ui-tab-count">${habitDb.contact_messages.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="in-rsvps">Event RSVP <span class="ui-tab-count">${habitDb.event_rsvps.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="in-apps">Lamaran Kerja <span class="ui-tab-count">${habitDb.career_applications.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="in-topics">Topik & Newsletter <span class="ui-tab-count">${habitDb.contact_topics.length + habitDb.newsletter_subscribers.length}</span></button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="in-messages">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Pesan Kontak Masuk</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Pengirim</th><th>Tujuan & Topik</th><th>Ringkasan Pesan</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.contact_messages.map((m) => `<tr><td><div class="font-bold text-xs">${h(m.sender_name)}</div><div class="text-[11px] text-[var(--muted)]">${h(m.sender_email)}</div></td><td class="text-xs">${h(m.target_brand)}<div class="text-[11px] text-[var(--muted)]">${h(m.topic_key)}</div></td><td class="text-xs max-w-xs truncate">${h(m.message_body)}</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_message_status" data-id="${m.id}"><option value="unread" ${sel(m.status, 'unread')}>Unread</option><option value="replied" ${sel(m.status, 'replied')}>Replied</option><option value="archived" ${sel(m.status, 'archived')}>Archived</option></select></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-inbox-detail" data-kind="message" data-row="${rowAttr(m)}">Detail</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_message" data-id="${m.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="in-rsvps">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar RSVP Acara</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Tamu</th><th>Acara</th><th>Jumlah & Catatan</th><th>Status</th><th class="text-right">Hapus</th></tr></thead><tbody>
      ${habitDb.event_rsvps.map((r) => `<tr><td><div class="font-bold text-xs">${h(r.guest_name)}</div><div class="text-[11px] text-[var(--muted)]">${h(r.guest_email)}</div></td><td class="text-xs font-medium">${h(r.event_title_snapshot)}</td><td class="text-xs">${r.guest_count} orang</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_rsvp_status" data-id="${r.id}"><option value="confirmed" ${sel(r.status, 'confirmed')}>Confirmed</option><option value="checked_in" ${sel(r.status, 'checked_in')}>Checked In</option><option value="cancelled" ${sel(r.status, 'cancelled')}>Cancelled</option></select></td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_rsvp" data-id="${r.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="in-apps">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Lamaran Kerja Masuk</h3></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Pelamar</th><th>Posisi Dilamar</th><th>Domisili</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${habitDb.career_applications.map((a) => `<tr><td><div class="font-bold text-xs">${h(a.applicant_name)}</div><div class="text-[11px] text-[var(--muted)]">${h(a.applicant_email)}</div></td><td class="text-xs font-medium">${h(a.job_title_snapshot)}</td><td class="text-xs text-[var(--muted)]">${h(a.domicile || '-')}</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_application_status" data-id="${a.id}"><option value="submitted" ${sel(a.status, 'submitted')}>Submitted</option><option value="reviewing" ${sel(a.status, 'reviewing')}>Reviewing</option><option value="interview" ${sel(a.status, 'interview')}>Interview</option><option value="accepted" ${sel(a.status, 'accepted')}>Accepted</option><option value="rejected" ${sel(a.status, 'rejected')}>Rejected</option></select></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-inbox-detail" data-kind="application" data-row="${rowAttr(a)}">Detail</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_application" data-id="${a.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="space-y-6 ui-tab-panel hidden" data-tab-panel="in-topics">
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Topik Formulir Kontak</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="topic">+ Tambah Topik</button></div>
      <div class="table-container"><table class="data-table"><thead><tr><th>Kode Topik</th><th>Label & Template</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
        ${habitDb.contact_topics.map((t) => `<tr><td><span class="badge badge-neutral font-mono text-[11px]">${h(t.topic_key)}</span></td><td class="max-w-md"><div class="font-bold text-xs text-[var(--text)]">${h(t.label)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(t.template_text, 100))}</div></td><td><span class="badge ${t.is_active ? 'badge-success' : 'badge-neutral'}">${t.is_active ? 'Aktif' : 'Nonaktif'}</span></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="topic" data-row="${rowAttr(t)}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_topic" data-id="${t.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Newsletter Subscribers (${habitDb.newsletter_subscribers.length})</h3></div>
      <div class="table-container"><table class="data-table"><thead><tr><th>Email</th><th>Status</th><th>Tanggal Daftar</th><th class="text-right">Aksi</th></tr></thead><tbody>
        ${habitDb.newsletter_subscribers.map((s) => `<tr><td class="font-semibold text-xs">${h(s.email)}</td><td><select class="form-select text-xs inline-status-select" data-proses="proses/inbox-proses.php" data-action="update_subscriber_status" data-id="${s.id}"><option value="active" ${sel(s.status, 'active')}>Active</option><option value="unsubscribed" ${sel(s.status, 'unsubscribed')}>Unsubscribed</option></select></td><td class="text-xs text-[var(--muted)]">${h(s.subscribed_at)}</td><td class="text-right"><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/inbox-proses.php" data-action="delete_subscriber" data-id="${s.id}" data-reload="pages/contact-inbox.php">Hapus</button></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>
</div>`;

    case 'brand-profile.php': {
      const b = habitDb.brands.find((x) => Number(x.id) === brandId);
      if (!b) return `<div class="card p-6 text-sm text-[var(--danger)]">Brand tidak ditemukan.</div>`;
      return `
<form class="space-y-5 ajax-form" data-proses="proses/brand-proses.php" data-refresh-brands="1" data-tab-scope="1">
  <input type="hidden" name="action" value="save_brand_profile"><input type="hidden" name="id" value="${b.id}">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div class="flex items-center gap-3.5 min-w-0">
      <img src="${h(imgOrDefault(b.cover_image))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)] shrink-0" onerror="this.src='/assets/images/artisan_coffee.jpg'">
      <div class="min-w-0">
        <div class="flex items-center gap-2"><span class="badge badge-primary font-mono">#${h(b.index_code)}</span><span class="badge badge-neutral">Pengaturan Brand Khusus</span></div>
        <h2 class="text-lg font-extrabold text-[var(--text)] mt-0.5 truncate">${h(b.name)}</h2>
        <p class="text-xs text-[var(--muted)] truncate">${h(b.category_label)} · ${h(b.location)}</p>
      </div>
    </div>
    <button type="submit" class="btn btn-primary shrink-0">Simpan Profil Brand</button>
  </div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="bp-identity">1. Identitas & Cover</button>
    <button type="button" class="ui-tab-btn" data-tab="bp-location">2. Lokasi & Kontak</button>
    <button type="button" class="ui-tab-btn" data-tab="bp-story">3. Narasi, Tim & Gambar</button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="bp-identity">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Identitas Dasar, Kategori & Cover</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label text-xs">Nama Brand</label><input type="text" name="name" class="form-input text-xs" value="${h(b.name)}" required></div>
      <div><label class="form-label text-xs">Kategori</label><select name="category" class="form-select text-xs"><option value="kopi-roti" ${sel(b.category, 'kopi-roti')}>Kopi & Roti (kopi-roti)</option><option value="kuliner" ${sel(b.category, 'kuliner')}>Kuliner (kuliner)</option><option value="ruang-vila" ${sel(b.category, 'ruang-vila')}>Ruang & Vila (ruang-vila)</option></select></div>
      <div><label class="form-label text-xs">Label Kategori <span class="text-[var(--muted)] font-normal">(opsional)</span></label><input type="text" name="category_label" class="form-input text-xs" placeholder="Otomatis jika dikosongkan" value="${h(b.category_label)}"></div>
      <div><label class="form-label text-xs">Tagline</label><input type="text" name="tagline" class="form-input text-xs" value="${h(b.tagline)}"></div>
      <div class="md:col-span-2">${renderRichEditor('short_desc', b.short_desc, 'Deskripsi Singkat', '110px')}</div>
      <div class="md:col-span-2">${renderImageInput('cover_image', b.cover_image, 'Cover Image Brand')}</div>
      <div class="md:col-span-2 flex flex-wrap gap-6 pt-2 text-xs">
        <label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" name="is_featured_home" value="1" ${chk(b.is_featured_home)}> <span>Tampilkan di Beranda</span></label>
        <label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" name="is_active" value="1" ${chk(b.is_active)}> <span>Status Brand Aktif</span></label>
      </div>
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="bp-location">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Lokasi, Operasional & Kontak Brand</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div><label class="form-label text-xs">Lokasi Singkat</label><input type="text" name="location" class="form-input text-xs" value="${h(b.location)}"></div>
      <div><label class="form-label text-xs">Jam Operasional</label><input type="text" name="hours" class="form-input text-xs" value="${h(b.hours)}"></div>
      <div><label class="form-label text-xs">Tahun Berdiri</label><input type="text" name="established_year" class="form-input text-xs" value="${h(b.established_year)}"></div>
      <div><label class="form-label text-xs">Koordinat (Lat, Lng)</label><input type="text" name="coordinates_lat_lng" class="form-input text-xs font-mono" value="${h(b.coordinates_lat_lng)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Alamat Lengkap</label><input type="text" name="full_address" class="form-input text-xs" value="${h(b.full_address)}"></div>
      <div><label class="form-label text-xs">Penanda Wilayah (Landmarks)</label><input type="text" name="district_landmarks" class="form-input text-xs" value="${h(b.district_landmarks)}"></div>
      <div><label class="form-label text-xs">Google Maps URL</label><input type="text" name="maps_url" class="form-input text-xs" value="${h(b.maps_url)}"></div>
      <div><label class="form-label text-xs">Telepon / WhatsApp</label><input type="text" name="phone" class="form-input text-xs" value="${h(b.phone)}"></div>
      <div><label class="form-label text-xs">Email Brand</label><input type="email" name="email" class="form-input text-xs" value="${h(b.email)}"></div>
      <div class="md:col-span-2"><label class="form-label text-xs">Instagram Handle</label><input type="text" name="instagram_handle" class="form-input text-xs" value="${h(b.instagram_handle)}"></div>
    </div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="bp-story">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Narasi Sejarah, About & Gambar Showcase</h3></div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="md:col-span-2"><label class="form-label text-xs">Headline Sejarah</label><input type="text" name="history_headline" class="form-input text-xs" value="${h(b.history_headline)}"></div>
      <div class="md:col-span-2">${renderRichEditor('history_text', b.history_text, 'Cerita Sejarah', '130px')}</div>
      <div class="md:col-span-2"><label class="form-label text-xs">About Highlight</label><input type="text" name="about_highlight" class="form-input text-xs" value="${h(b.about_highlight)}"></div>
      <div class="md:col-span-2">${renderRichEditor('about_description', b.about_description, 'About Description', '110px')}</div>
      <div>${renderImageInput('about_image', b.about_image, 'About Showcase Image')}</div>
      <div>${renderImageInput('crew_showcase_image', b.crew_showcase_image, 'Crew Showcase Image')}</div>
      <div><label class="form-label text-xs">Atmosphere Tags (pisahkan dengan |)</label><input type="text" name="atmosphere_tags" class="form-input text-xs" value="${h(b.atmosphere_tags)}"></div>
      <div><label class="form-label text-xs">Crew Quote</label><input type="text" name="crew_quote" class="form-input text-xs" value="${h(b.crew_quote)}"></div>
      <div><label class="form-label text-xs">Judul Section Produk</label><input type="text" name="product_section_title" class="form-input text-xs" value="${h(b.product_section_title)}"></div>
      <div><label class="form-label text-xs">Headline Versatility / Acara</label><input type="text" name="versatility_headline" class="form-input text-xs" value="${h(b.versatility_headline)}"></div>
    </div>
  </div>
</form>`;
    }

    case 'brand-gallery.php': {
      const b = habitDb.brands.find((x) => Number(x.id) === brandId);
      const items = habitDb.brand_galleries.filter((g) => Number(g.brand_id) === brandId);
      const extra = rowAttr({ brand_id: brandId, reload: `pages/brand-gallery.php?brand_id=${brandId}` });
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Galeri Ruang · ${h(b?.name)}</h2><p class="text-xs text-[var(--muted)]">Foto arsitektur, sudut ruang, dan suasana yang tampil pada halaman detail brand.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_gallery" data-extra="${extra}">+ Tambah Foto Galeri</button>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    ${items.length === 0 ? '<div class="card p-8 text-center text-xs text-[var(--muted)] md:col-span-3">Belum ada foto galeri untuk brand ini.</div>' : items.map((g) => `
    <div class="card flex flex-col">
      <img src="${h(imgOrDefault(g.image_url))}" alt="" class="w-full h-40 object-cover border-b border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
      <div class="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between gap-2"><span class="badge badge-neutral text-[10px] font-mono">${h(g.grid_span)}</span><span class="text-[11px] text-[var(--muted)]">Urutan #${g.sort_order}</span></div>
          <h4 class="text-xs font-bold text-[var(--text)] mt-1.5">${h(g.title)}</h4>
          <p class="text-[11px] text-[var(--muted)] mt-1">${h(plainSnippet(g.caption, 100))}</p>
        </div>
        <div class="flex items-center justify-end gap-1.5 pt-2 border-t border-[var(--border)]">
          <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_gallery" data-row="${rowAttr(g)}" data-extra="${extra}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_gallery" data-id="${g.id}" data-reload="pages/brand-gallery.php?brand_id=${brandId}">Hapus</button>
        </div>
      </div>
    </div>`).join('')}
  </div>
</div>`;
    }

    case 'brand-crew.php': {
      const b = habitDb.brands.find((x) => Number(x.id) === brandId);
      const crew = habitDb.brand_crew.filter((c) => Number(c.brand_id) === brandId);
      const extra = rowAttr({ brand_id: brandId, reload: `pages/brand-crew.php?brand_id=${brandId}` });
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Tim & Crew · ${h(b?.name)}</h2><p class="text-xs text-[var(--muted)]">Barista, chef, event lead, dan tim hospitality yang menjalankan operasional harian brand.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_crew" data-extra="${extra}">+ Tambah Anggota Crew</button>
  </div>
  <div class="card">
    <div class="table-container"><table class="data-table"><thead><tr><th>Foto</th><th>Inisial</th><th>Nama & Jabatan</th><th>Catatan Peran</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${crew.length === 0 ? '<tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada anggota crew untuk brand ini.</td></tr>' : crew.map((c) => `<tr><td><img src="${h(imgOrDefault(c.photo_url, '/assets/images/admin_avatar.jpg'))}" alt="" class="w-10 h-10 rounded-full object-cover border border-[var(--border)]" onerror="this.src='/assets/images/admin_avatar.jpg'"></td><td><span class="badge badge-primary font-mono">${h(c.initials)}</span></td><td><div class="font-bold text-xs text-[var(--text)]">${h(c.name)}</div><div class="text-[11px] text-[var(--muted)]">${h(c.role)}</div></td><td class="text-xs text-[var(--muted)] max-w-md">${h(plainSnippet(c.note, 100))}</td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_crew" data-row="${rowAttr(c)}" data-extra="${extra}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_crew" data-id="${c.id}" data-reload="pages/brand-crew.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'brand-experiences.php': {
      const b = habitDb.brands.find((x) => Number(x.id) === brandId);
      const exps = habitDb.brand_experiences.filter((e) => Number(e.brand_id) === brandId);
      const specs = habitDb.brand_atmosphere_specs.filter((s) => Number(s.brand_id) === brandId);
      const extra = rowAttr({ brand_id: brandId, reload: `pages/brand-experiences.php?brand_id=${brandId}` });
      return `
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5"><h2 class="text-lg font-extrabold text-[var(--text)]">Pengalaman & Atmosfer · ${h(b?.name)}</h2><p class="text-xs text-[var(--muted)] mt-0.5">Kelola poin pengalaman tamu dan spesifikasi teknis ruang/atmosfer brand.</p></div>
  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="be-exp">Pengalaman Tamu <span class="ui-tab-count">${exps.length}</span></button>
    <button type="button" class="ui-tab-btn" data-tab="be-spec">Spesifikasi Atmosfer <span class="ui-tab-count">${specs.length}</span></button>
  </div>
  <div class="card ui-tab-panel" data-tab-panel="be-exp">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Daftar Pengalaman Tamu</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_experience" data-extra="${extra}">+ Tambah Pengalaman</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Foto</th><th>Kode</th><th>Judul & Deskripsi</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${exps.length === 0 ? '<tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada item pengalaman.</td></tr>' : exps.map((ex) => `<tr><td><img src="${h(imgOrDefault(ex.image_url))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td class="font-mono font-bold text-xs">${h(ex.index_code)}</td><td class="max-w-md"><div class="font-bold text-xs text-[var(--text)]">${h(ex.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(ex.detail, 100))}</div></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_experience" data-row="${rowAttr(ex)}" data-extra="${extra}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_experience" data-id="${ex.id}" data-reload="pages/brand-experiences.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card ui-tab-panel hidden" data-tab-panel="be-spec">
    <div class="card-header"><h3 class="text-sm font-bold text-[var(--text)]">Spesifikasi Atmosfer & Ruang</h3><button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_spec" data-extra="${extra}">+ Tambah Spesifikasi</button></div>
    <div class="table-container"><table class="data-table"><thead><tr><th>Label Spesifikasi</th><th>Nilai / Detail</th><th>Urutan</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${specs.length === 0 ? '<tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada spesifikasi atmosfer.</td></tr>' : specs.map((sp) => `<tr><td class="font-bold text-xs text-[var(--text)]">${h(sp.spec_label)}</td><td class="text-xs text-[var(--muted)]">${h(sp.spec_value)}</td><td class="font-mono text-xs">#${sp.sort_order}</td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_spec" data-row="${rowAttr(sp)}" data-extra="${extra}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_spec" data-id="${sp.id}" data-reload="pages/brand-experiences.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'brand-products.php': {
      const b = habitDb.brands.find((x) => Number(x.id) === brandId);
      const products = habitDb.brand_products.filter((p) => Number(p.brand_id) === brandId);
      const extra = rowAttr({ brand_id: brandId, reload: `pages/brand-products.php?brand_id=${brandId}` });
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Menu, Produk & Layanan · ${h(b?.name)}</h2><p class="text-xs text-[var(--muted)]">Kelola menu andalan (signatures) dan paket layanan (services) yang tampil pada halaman detail brand.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_product" data-extra="${extra}">+ Tambah Menu / Layanan</button>
  </div>
  <div class="card">
    <div class="table-container"><table class="data-table"><thead><tr><th>Foto</th><th>Tipe</th><th>Nama & Deskripsi</th><th>Harga</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${products.length === 0 ? '<tr><td colspan="6" class="text-center text-xs text-[var(--muted)] py-6">Belum ada menu atau layanan untuk brand ini.</td></tr>' : products.map((p) => `<tr><td><img src="${h(imgOrDefault(p.image_url))}" alt="" class="w-14 h-10 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td><span class="badge ${p.product_type === 'signatures' ? 'badge-primary' : 'badge-info'}">${h(p.product_type)}</span></td><td class="max-w-md"><div class="font-bold text-xs text-[var(--text)]">${h(p.name)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(p.description, 100))}</div></td><td class="font-mono text-xs font-semibold">${h(p.price_label)}</td><td><span class="badge ${p.is_available ? 'badge-success' : 'badge-neutral'}">${p.is_available ? 'Tersedia' : 'Nonaktif'}</span></td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_product" data-row="${rowAttr(p)}" data-extra="${extra}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_product" data-id="${p.id}" data-reload="pages/brand-products.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    case 'brand-versatility.php': {
      const b = habitDb.brands.find((x) => Number(x.id) === brandId);
      const items = habitDb.brand_versatility.filter((v) => Number(v.brand_id) === brandId);
      const extra = rowAttr({ brand_id: brandId, reload: `pages/brand-versatility.php?brand_id=${brandId}` });
      return `
<div class="space-y-5">
  <div class="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div><h2 class="text-lg font-extrabold text-[var(--text)]">Versatility & Paket Acara · ${h(b?.name)}</h2><p class="text-xs text-[var(--muted)]">Paket fleksibilitas ruang (akad intim, ulang tahun, kelas yoga, live pop-up) yang mendukung tombol Inquire Now.</p></div>
    <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="brand_versatility" data-extra="${extra}">+ Tambah Paket Acara</button>
  </div>
  <div class="card">
    <div class="table-container"><table class="data-table"><thead><tr><th>Foto</th><th>Judul Paket</th><th>Kapasitas</th><th>Template Brief Inquiry</th><th class="text-right">Aksi</th></tr></thead><tbody>
      ${items.length === 0 ? '<tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada paket versatility untuk brand ini.</td></tr>' : items.map((v) => `<tr><td><img src="${h(imgOrDefault(v.image_url))}" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td><td class="max-w-xs"><div class="font-bold text-xs text-[var(--text)]">${h(v.title)}</div><div class="text-[11px] text-[var(--muted)] truncate">${h(plainSnippet(v.description, 100))}</div></td><td><span class="badge badge-info text-[11px]">${h(v.capacity_label)}</span></td><td class="text-xs text-[var(--muted)] max-w-sm truncate">${h(v.inquire_brief_template)}</td><td class="text-right space-x-1.5 whitespace-nowrap"><button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="brand_versatility" data-row="${rowAttr(v)}" data-extra="${extra}">Edit</button><button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/brand-proses.php" data-action="delete_brand_versatility" data-id="${v.id}" data-reload="pages/brand-versatility.php?brand_id=${brandId}">Hapus</button></td></tr>`).join('')}
    </tbody></table></div>
  </div>
</div>`;
    }

    default:
      return `<div class="card p-6 text-sm text-[var(--danger)]">Halaman tidak ditemukan: ${h(pageName)}</div>`;
  }
}
