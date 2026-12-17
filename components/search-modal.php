<?php
require_once __DIR__ . '/../config/koneksi.php';
$brands_q = qAll($conn, "SELECT id, index_code, name, category_label FROM brands ORDER BY sort_order ASC, id ASC");
?>
<div id="search-modal" class="modal-backdrop hidden">
  <div class="modal-dialog modal-sm">
    <div class="p-3.5 border-b border-[var(--border)] flex items-center gap-2">
      <input type="text" id="quick-search-input" class="form-input text-sm" placeholder="Ketik nama menu atau brand...">
      <button type="button" id="search-modal-close" class="btn btn-ghost btn-sm">Esc</button>
    </div>
    <div id="quick-search-results" class="p-3 max-h-80 overflow-y-auto space-y-1.5 text-xs">
      <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 py-1">Menu Habit Group</div>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/web-settings.php" data-title="Web Settings & Intro">
        <span>Web Settings & Intro</span><span class="text-[var(--muted)]">Habit Group</span>
      </button>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/brands.php" data-title="Our Brands">
        <span>Portofolio Brands</span><span class="text-[var(--muted)]">Habit Group</span>
      </button>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/journal.php" data-title="Habit Journal">
        <span>Habit Journal</span><span class="text-[var(--muted)]">Artikel</span>
      </button>
      <button type="button" class="quick-jump-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-page="pages/news-events.php" data-title="News & Events">
        <span>News & Events</span><span class="text-[var(--muted)]">Agenda</span>
      </button>

      <div class="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] px-2 pt-2 pb-1">Pindah ke Brand</div>
      <?php foreach ($brands_q as $b): ?>
        <button type="button" class="quick-brand-btn w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between" data-brand-id="<?php echo (int)$b['id']; ?>">
          <span><?php echo h($b['index_code'] . ' · ' . $b['name']); ?></span>
          <span class="text-[10px] text-[var(--muted)]"><?php echo h($b['category_label']); ?></span>
        </button>
      <?php endforeach; ?>
    </div>
  </div>
</div>
