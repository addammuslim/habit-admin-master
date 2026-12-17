<?php
require_once __DIR__ . '/../config/koneksi.php';
$web = qOne($conn, "SELECT site_name, hq_location_short FROM web_settings WHERE id = 1 LIMIT 1");
$adminUser = currentAdminUser($conn);
?>
<header class="h-[var(--topbar-height)] bg-[var(--surface)] border-b border-[var(--border)] px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
  <div class="flex items-center gap-3 min-w-0">
    <button type="button" id="mobile-sidebar-open" class="lg:hidden btn btn-secondary btn-icon btn-sm" title="Buka Menu">
      <span>☰</span>
    </button>
    <div class="min-w-0">
      <div class="flex items-center gap-2">
        <h1 id="topbar-page-title" class="text-sm md:text-base font-bold text-[var(--text)] truncate">Overview Habit Group</h1>
        <span id="topbar-scope-badge" class="badge badge-primary text-[10px]">Habit Group</span>
      </div>
      <p id="topbar-page-subtitle" class="text-[11px] text-[var(--muted)] truncate hidden sm:block">
        <?php echo h(($web['site_name'] ?? 'Habit Group') . ' · ' . ($web['hq_location_short'] ?? 'Sukabumi · Jawa Barat')); ?>
      </p>
    </div>
  </div>

  <div class="flex items-center gap-2 shrink-0">
    <button type="button" id="btn-open-search" class="btn btn-secondary btn-sm hidden sm:inline-flex">
      <span>Cari Menu / Brand</span>
      <kbd class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-hover)] border border-[var(--border)]">Ctrl+K</kbd>
    </button>

    <button type="button" id="btn-toggle-theme" class="btn btn-secondary btn-icon btn-sm" title="Ubah Tema Terang/Gelap">
      <span id="theme-icon-label">◐</span>
    </button>

    <div class="flex items-center gap-2.5 pl-2 border-l border-[var(--border)]">
      <img src="assets/images/admin_avatar.jpg" alt="Admin" class="w-8 h-8 rounded-full object-cover border border-[var(--border)]">
      <div class="hidden md:block leading-tight">
        <div class="text-xs font-semibold text-[var(--text)]"><?php echo h($adminUser['full_name'] ?? 'Super Admin'); ?></div>
        <div class="text-[10px] text-[var(--muted)]"><?php echo h(ucfirst($adminUser['role'] ?? 'admin')); ?> · Aktif</div>
      </div>
    </div>
  </div>
</header>
