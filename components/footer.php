<?php
require_once __DIR__ . '/../config/koneksi.php';
$web = qOne($conn, "SELECT footer_copyright FROM web_settings WHERE id = 1 LIMIT 1");
?>
<footer class="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 text-xs text-[var(--muted)] flex flex-col sm:flex-row items-center justify-between gap-2">
  <span><?php echo h($web['footer_copyright'] ?? '© 2026 Habit Group Indonesia'); ?> — Content Management System</span>
  <span class="font-mono text-[11px]">PHP Native · MySQLi · jQuery</span>
</footer>
