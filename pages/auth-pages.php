<?php include_once __DIR__ . '/../backend/auth.php'; ?>
<div id="auth-pages-wrapper">
  <!-- Floating Demo Switcher Bar -->
  <div class="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700 shadow-xl flex flex-wrap items-center justify-center gap-1.5 text-xs max-w-[95vw]">
    <span class="text-slate-400 font-bold uppercase text-[10px] mr-1 hidden sm:inline">Auth &amp; Error Demos:</span>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="auth-login">Login</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="auth-register">Register</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="auth-forgot">Forgot</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="auth-lock">Lock</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="error-404">404</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="error-403">403</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="error-500">500</button>
    <button type="button" class="auth-switch-btn nav-link-btn px-2 py-0.5 rounded-full text-slate-300 hover:bg-slate-800" data-view="maintenance">Maintenance</button>
    <span class="text-slate-600">|</span>
    <button type="button" class="nav-link-btn px-2 py-0.5 rounded-full text-emerald-400 font-bold hover:bg-slate-800" data-view="dashboard">← Back to Dashboard</button>
  </div>

  <!-- 1. LOGIN -->
  <section data-auth-panel="auth-login" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-50 dark:bg-slate-950 font-sans">
    <div class="w-full max-w-md bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <div class="text-center space-y-2">
        <div class="auth-client-initial w-12 h-12 rounded-xl bg-primary text-white text-xl font-bold flex items-center justify-center mx-auto shadow-sm">A</div>
        <h1 class="auth-client-name text-xl font-bold text-slate-900 dark:text-white">AuraGlow Skincare &amp; Clinic</h1>
        <p class="text-xs text-slate-500">Sign in to your administrative dashboard</p>
      </div>
test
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
          <input name="identity" id="login-email" type="email" class="form-input" value="amalia.putri@auraglow.id" required autofocus />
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

  <!-- 2. REGISTER -->
  <section data-auth-panel="auth-register" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-50 dark:bg-slate-950 font-sans">
    <div class="w-full max-w-md bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <div class="text-center space-y-2">
        <h1 class="text-xl font-bold text-slate-900 dark:text-white">Create Admin Account</h1>
        <p class="text-xs text-slate-500">Join the operational staff for <span class="auth-client-name">AuraGlow</span></p>
      </div>
      <form id="auth-register-form" class="space-y-4 text-xs" onsubmit="event.preventDefault();">
        <div><label class="form-label">Full Name</label><input type="text" class="form-input" placeholder="e.g. Jessica Tanuwijaya" required /></div>
        <div><label class="form-label">Work Email</label><input type="email" class="form-input" placeholder="name@company.com" required /></div>
        <div><label class="form-label">Password</label><input type="password" class="form-input" placeholder="At least 8 characters" required /></div>
        <button type="submit" id="btn-submit-register" class="btn btn-primary w-full py-2.5 font-semibold text-sm">Register Account</button>
      </form>
      <div class="text-center text-xs text-slate-500">
        Already have an account? <button type="button" class="nav-link-btn text-primary hover:underline font-semibold" data-view="auth-login">Sign In</button>
      </div>
    </div>
  </section>

  <!-- 3. FORGOT PASSWORD -->
  <section data-auth-panel="auth-forgot" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-50 dark:bg-slate-950 font-sans">
    <div class="w-full max-w-md bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 space-y-6 text-xs">
      <div class="text-center space-y-2">
        <h1 class="text-xl font-bold text-slate-900 dark:text-white">Reset Password</h1>
        <p class="text-slate-500">Enter your registered work email and we will send reset instructions.</p>
      </div>
      <form id="auth-forgot-form" class="space-y-4" onsubmit="event.preventDefault();">
        <div><label class="form-label">Email Address</label><input id="forgot-email" type="email" class="form-input" value="amalia.putri@auraglow.id" required /></div>
        <button type="submit" id="btn-submit-forgot" class="btn btn-primary w-full py-2.5 font-semibold text-sm">Send Reset Instructions</button>
      </form>
      <div class="text-center">
        <button type="button" class="nav-link-btn text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" data-view="auth-login">← Return to Login</button>
      </div>
    </div>
  </section>

  <!-- 4. LOCK SCREEN -->
  <section data-auth-panel="auth-lock" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-900 font-sans">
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
      <form id="lock-screen-form" class="space-y-3" onsubmit="event.preventDefault();">
        <input id="lock-password-input" type="password" class="form-input text-center text-sm font-mono" placeholder="Enter password..." required />
        <button type="submit" id="btn-unlock-screen" class="btn btn-primary w-full py-2 font-semibold">Unlock Session</button>
      </form>
      <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
        <button type="button" class="nav-link-btn text-slate-400 hover:text-slate-200" data-view="auth-login">Switch Account</button>
        <button type="button" class="nav-link-btn text-rose-400 hover:text-rose-300" data-view="auth-login">Log Out</button>
      </div>
    </div>
  </section>

  <!-- 5. 404 -->
  <section data-auth-panel="error-404" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 font-sans text-center">
    <div class="max-w-md space-y-4">
      <div class="text-7xl font-black font-mono text-primary">404</div>
      <h1 class="text-xl font-bold text-slate-900 dark:text-white">Page Not Found</h1>
      <p class="text-xs text-slate-500">The route or resource you requested does not exist or may have been relocated.</p>
      <button type="button" class="nav-link-btn btn btn-primary" data-view="dashboard">Back to Dashboard</button>
    </div>
  </section>

  <!-- 6. 403 -->
  <section data-auth-panel="error-403" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 font-sans text-center">
    <div class="max-w-md space-y-4">
      <div class="text-7xl font-black font-mono text-amber-500">403</div>
      <h1 class="text-xl font-bold text-slate-900 dark:text-white">Access Forbidden</h1>
      <p class="text-xs text-slate-500">Your current role permissions do not authorize access to this administrative resource.</p>
      <button type="button" class="nav-link-btn btn btn-primary" data-view="dashboard">Back to Dashboard</button>
    </div>
  </section>

  <!-- 7. 500 -->
  <section data-auth-panel="error-500" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 font-sans text-center">
    <div class="max-w-md space-y-4">
      <div class="text-7xl font-black font-mono text-rose-500">500</div>
      <h1 class="text-xl font-bold text-slate-900 dark:text-white">Unexpected Runtime Error</h1>
      <p class="text-xs text-slate-500">An unexpected browser or module exception occurred. Please retry or return to dashboard.</p>
      <button type="button" class="nav-link-btn btn btn-primary" data-view="dashboard">Reload Dashboard</button>
    </div>
  </section>

  <!-- 8. MAINTENANCE -->
  <section data-auth-panel="maintenance" class="auth-panel hidden min-h-screen flex items-center justify-center p-4 pt-16 bg-slate-900 font-sans text-center text-white">
    <div class="max-w-lg space-y-5 p-8 bg-slate-800/80 rounded-2xl border border-slate-700 shadow-2xl">
      <div class="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
      </div>
      <h1 class="text-2xl font-bold">Scheduled Maintenance in Progress</h1>
      <p class="text-xs text-slate-300 leading-relaxed"><span class="auth-client-name">AuraGlow</span> storefront is currently undergoing scheduled updates. Service will resume shortly.</p>
      <div class="p-3 bg-slate-900/60 rounded-lg text-slate-400 text-xs font-mono">Estimated Completion: 03:00 WIB (October 3, 2026)</div>
      <button type="button" class="nav-link-btn btn btn-secondary btn-sm" data-view="dashboard">Admin Emergency Bypass →</button>
    </div>
  </section>
</div>
