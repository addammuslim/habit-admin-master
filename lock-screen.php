
<?php
require_once __DIR__ . '/backend/config.php';

/*
|--------------------------------------------------------------------------
| SESSION
|--------------------------------------------------------------------------
*/

// Mulai session hanya jika belum aktif
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
*/

if (empty($_SESSION['user_id'])) {
    header('Location: login.php');
    exit;
}

/*
|--------------------------------------------------------------------------
| CSRF TOKEN - LOCK
|--------------------------------------------------------------------------
*/

if (empty($_SESSION['lock_action_csrf'])) {
    $_SESSION['lock_action_csrf'] = bin2hex(random_bytes(32));
}

/*
|--------------------------------------------------------------------------
| CSRF TOKEN - UNLOCK
|--------------------------------------------------------------------------
*/

if (empty($_SESSION['unlock_csrf'])) {
    $_SESSION['unlock_csrf'] = bin2hex(random_bytes(32));
}

/*
|--------------------------------------------------------------------------
| APP LOCK STATUS
|--------------------------------------------------------------------------
*/

// Jangan otomatis mengunci aplikasi setiap kali halaman dibuka.
// Status lock ditentukan oleh proses lock atau session timeout.

/*
|--------------------------------------------------------------------------
| UNLOCK PROCESS
|--------------------------------------------------------------------------
*/

require_once __DIR__ . '/backend/auth.php';

/*
|--------------------------------------------------------------------------
| USER DATA
|--------------------------------------------------------------------------
*/

$username = htmlspecialchars(
    $_SESSION['username'] ?? 'Administrator',
    ENT_QUOTES,
    'UTF-8'
);
?>


<!doctype html>
<html lang="id" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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

    <!-- Normalisasi base path jika diakses via index.php/subroute di XAMPP/Apache -->
    <script>
      (function () {
        var path = window.location.pathname || '/';
        var idxMatch = path.match(/^(.*?)\/(index\.(?:html|php))\/.+$/i);
        if (idxMatch) {
          var baseEl = document.createElement('base');
          baseEl.href = (idxMatch[1] || '') + '/';
          document.head.appendChild(baseEl);
        }
      })();
    </script>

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

  


  <!-- 4. LOCK SCREEN -->
  <section data-auth-panel="auth-lock" class="auth-panel min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-900 font-sans">
    <div class="w-full max-w-sm bg-surface border border-slate-800 rounded-2xl shadow-2xl p-8 space-y-6 text-center text-xs">
      <div class="space-y-3">
        <img id="lock-admin-avatar" src="assets/images/admin_avatar.jpg" alt="Admin" class="w-20 h-20 rounded-full mx-auto object-cover border-4 border-primary shadow-lg" />
        <div>
          <h2 id="lock-admin-name" class="text-base font-bold text-slate-900 dark:text-white">dr. Amalia Putri, Sp.KK</h2>
          <p id="lock-admin-role" class="text-slate-400 font-mono">Super Admin</p>
        </div>
      </div>
      <div class="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-slate-400 text-[11px]">
        Your session was locked due to security timeout. Enter password to resume.
      </div>

      <?php if (!empty($unlock_error)): ?>
        <div class="error">
            <?= htmlspecialchars($unlock_error, ENT_QUOTES, 'UTF-8') ?>
        </div>
    <?php endif; ?>

      <form method="POST" action="lock-screen.php" class="space-y-3">
    <input type="hidden" name="unlock_app" value="1">

    <input
        type="hidden"
        name="csrf_token"
        value="<?= htmlspecialchars($_SESSION['unlock_csrf'], ENT_QUOTES, 'UTF-8') ?>"
    >

    <input
        id="lock-password-input"
        name="password"
        type="password"
        class="form-input text-center text-sm font-mono"
        placeholder="Enter password..."
        required
    >

    <button type="submit" id="btn-unlock-screen"
        class="btn btn-primary w-full py-2 font-semibold">
        Unlock Session
    </button>
</form>
      <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
        <button type="button" class="nav-link-btn text-slate-400 hover:text-slate-200" data-view="auth-login">Switch Account</button>
        <a href="logout.php" class="nav-link-btn text-rose-400 hover:text-rose-300">Log Out</a>
      </div>
    </div>
  </section>





  

    <!-- Core Vendor Libraries Lokal: jQuery, DataTables, Chart.js, ZXing Scanner -->
    <script src="./assets/vendor/jquery-3.7.1.min.js"></script>
    <script src="./assets/vendor/zxing.min.js"></script>

    <!-- AuraMaster Application Scripts -->
    <!-- <script src="./assets/js/data.js"></script>
    <script src="./assets/js/store.js"></script>
    <script src="./assets/js/views-commerce.js"></script>
    <script src="./assets/js/views-cms.js"></script> -->
    <!-- <script src="./assets/js/app.js"></script> -->
  </body>
</html>
