<?php
require_once 'backend/config.php';
require_once 'backend/session-check.php';
$appBasePath = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/') . '/';
?>
<!doctype html>
<html lang="id" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="<?= htmlspecialchars($_SESSION['csrf_token'] ?? '', ENT_QUOTES, 'UTF-8') ?>" />
    <title>AuraMaster - Master Admin Panel &amp; Moka POS (Pure HTML5 + CSS3 + jQuery)</title>
    <meta
      name="description"
      content="Master Admin Dashboard Template & Moka POS + Tiered Loyalty berbasis HTML5, CSS3, Tailwind CSS, JavaScript, jQuery, dan DataTables tanpa backend maupun bundler."
    />
    <meta property="og:title" content="AuraMaster - Master Admin Panel & Moka POS" />
    <meta
      property="og:description"
      content="Template Master Admin Panel & Moka POS berbasis HTML5, CSS3, Tailwind CSS, JavaScript, jQuery, DataTables, dan LocalStorage tanpa backend."
    />

    <base href="<?= htmlspecialchars($appBasePath, ENT_QUOTES, 'UTF-8') ?>" />

    <!-- Google Fonts (opsional, fallback otomatis ke font sistem jika offline) -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />

    <!-- Tailwind CSS Lokal (Pre-compiled, 100% jalan di XAMPP offline maupun online) -->
    <link rel="stylesheet" href="./assets/css/tailwind.css" />

    <!-- DataTables v2 CSS Lokal -->
    <link rel="stylesheet" href="./assets/css/datatables.min.css" />

    <!-- Master CSS3 Design System -->
    <link rel="stylesheet" href="./assets/css/admin.css" />
  </head>

  <body class="bg-background text-text antialiased selection:bg-primary selection:text-white">
    <!-- Standalone Auth / Error Host -->
    <div id="auth-standalone-host" class="hidden"></div>

    <!-- Main Admin Workspace Shell (Hydrated from components/*.html + pages/*.html) -->
    <div id="admin-shell" class="min-h-screen flex bg-background text-text">
      <div id="sidebar-backdrop" class="sidebar-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"></div>

      <div id="shell-sidebar" class="shrink-0"></div>

      <div class="flex-1 flex flex-col min-w-0">
        <div id="shell-topbar"></div>

        <main id="app-main-content" class="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <div class="p-12 text-center text-xs text-muted">Memuat modul HTML5 AuraMaster...</div>
        </main>

        <div id="shell-footer"></div>
      </div>
    </div>

    <div id="shell-search-modal"></div>
    <div id="shell-modal-host"></div>

    <!-- Core Vendor Libraries Lokal: jQuery, DataTables, Chart.js, ZXing Scanner -->
    <script src="./assets/vendor/jquery-3.7.1.min.js"></script>
    <script src="./assets/vendor/dataTables.min.js"></script>
    <script src="./assets/vendor/chart.umd.min.js"></script>
    <script src="./assets/vendor/zxing.min.js"></script>

    <!-- AuraMaster Application Scripts -->
    <script src="./assets/js/data.js?v=<?= filemtime(__DIR__ . '/assets/js/data.js') ?>"></script>
    <script src="./assets/js/store.js?v=<?= filemtime(__DIR__ . '/assets/js/store.js') ?>"></script>
    <script src="./assets/js/views-commerce.js?v=<?= filemtime(__DIR__ . '/assets/js/views-commerce.js') ?>"></script>
    <script src="./assets/js/views-cms.js?v=<?= filemtime(__DIR__ . '/assets/js/views-cms.js') ?>"></script>
    <script src="./assets/js/app.js?v=<?= filemtime(__DIR__ . '/assets/js/app.js') ?>"></script>
  </body>
</html>
