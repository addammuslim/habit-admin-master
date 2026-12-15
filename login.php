<?php 
include 'backend/auth.php'; ?>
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
    
  <!-- 1. LOGIN -->
  <section data-auth-panel="auth-login" class="auth-panel min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-50 dark:bg-slate-950 font-sans">
    <div class="w-full max-w-md bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <div class="text-center space-y-2">
        <div class="auth-client-initial w-12 h-12 rounded-xl bg-primary text-white text-xl font-bold flex items-center justify-center mx-auto shadow-sm">A</div>
        <h1 class="auth-client-name text-xl font-bold text-slate-900 dark:text-white">AuraGlow Skincare &amp; Clinic</h1>
        <p class="text-xs text-slate-500">Sign in to your administrative dashboard</p>
      </div>
      <?php if ($error): ?>
        <div class="error">
            <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
        </div>
      <?php endif; ?>

      <form method="POST" autocomplete="on" class="space-y-4 text-xs">
      <input type="hidden"
               name="csrf_token"
               value="<?= htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8') ?>">
  
      <div>
          <label class="form-label">Email Address</label>
          <input name="identity" id="login-email" type="email" class="form-input" value="admin@example.com" required autofocus />
        </div>
        <div>
          <div class="flex items-center justify-between mb-1">
            <label class="form-label mb-0">Password</label>
            <button type="button" class="nav-link-btn text-primary hover:underline text-[11px]" data-view="auth-forgot">Forgot Password?</button>
          </div>
          <div class="relative">
            <input name="password" id="login-password" type="password" class="form-input pr-10" value="secret12345" required />
            <button type="button" id="toggle-password-visibility" class="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
          </div>
        </div>
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked class="rounded w-4 h-4" />
          <span class="text-slate-600 dark:text-slate-400">Remember me for 30 days</span>
        </label>
        <button type="submit" name="login" class="btn btn-primary w-full py-2.5 font-semibold text-sm">Sign In to Admin</button>
      </form>

      <div class="grid grid-cols-2 gap-3">
        <button type="button" class="btn-social-login btn btn-secondary btn-sm py-2 justify-center text-xs">Google Workspace</button>
        <button type="button" class="btn-social-login btn btn-secondary btn-sm py-2 justify-center text-xs">Single Sign-On</button>
      </div>

      <div class="text-center text-xs text-slate-500">
        Don't have an operator account?
        <button type="button" class="nav-link-btn text-primary hover:underline font-semibold" data-view="auth-register">Request Registration</button>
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
