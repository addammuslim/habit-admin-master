<?php
require_once __DIR__ . '/config/koneksi.php';

$web = qOne($conn, "SELECT site_name, site_tagline, meta_title, meta_description, default_theme, footer_copyright FROM web_settings WHERE id = 1 LIMIT 1");
$site_name = $web['site_name'] ?? 'Habit Group';
$meta_title = $web['meta_title'] ?? 'Habit Group CMS — Panel Admin Kolektif';
$meta_desc = $web['meta_description'] ?? 'Panel Admin PHP Native + jQuery untuk mengelola konten Habit Group & seluruh brand.';
?>
<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo h($meta_title); ?> — CMS</title>
  <meta name="description" content="<?php echo h($meta_desc); ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/tailwind.css">
  <link rel="stylesheet" href="assets/css/datatables.min.css">
  <link rel="stylesheet" href="assets/css/admin.css">
  <style>
    :root {
      --primary: #4f46e5;
      --primary-hover: #4338ca;
      --primary-light: rgba(79, 70, 229, 0.10);
      --primary-rgb: 79, 70, 229;
      --secondary: #0ea5e9;
      --secondary-light: rgba(14, 165, 233, 0.10);
    }
    [data-theme="dark"] {
      --primary: #6366f1;
      --primary-hover: #4f46e5;
      --primary-light: rgba(99, 102, 241, 0.20);
      --primary-rgb: 99, 102, 241;
    }
  </style>
</head>
<body class="min-h-screen antialiased">
  <div id="toast-container" aria-live="polite"></div>
  <div id="sidebar-backdrop" class="sidebar-backdrop hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs"></div>

  <div class="flex min-h-screen">
    <div id="sidebar-slot" class="shrink-0">
      <?php include __DIR__ . '/components/sidebar.php'; ?>
    </div>

    <div class="flex-1 flex flex-col min-w-0">
      <div id="topbar-slot">
        <?php include __DIR__ . '/components/topbar.php'; ?>
      </div>

      <main class="flex-1 p-4 md:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
        <div id="app-content" class="space-y-6">
          <div class="card p-10 text-center text-sm text-[var(--muted)]">
            Memuat panel utama Habit Group...
          </div>
        </div>
      </main>

      <div id="footer-slot">
        <?php include __DIR__ . '/components/footer.php'; ?>
      </div>
    </div>
  </div>

  <?php include __DIR__ . '/components/modal.php'; ?>
  <?php include __DIR__ . '/components/search-modal.php'; ?>

  <script src="assets/vendor/jquery-3.7.1.min.js"></script>
  <script src="assets/vendor/dataTables.min.js"></script>
  <script src="assets/js/habit-admin.js"></script>
</body>
</html>
