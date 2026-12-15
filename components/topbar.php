<?php
require_once '../backend/config.php';
require_once '../backend/session-check.php';
?>
<header class="h-[68px] bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
  <div class="flex items-center gap-3 shrink-0">
    <button id="mobile-sidebar-toggle" type="button" class="lg:hidden p-2 -ml-2 rounded-lg text-text hover:bg-surface-hover" aria-label="Toggle navigation">
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>

    <div class="flex items-center gap-2 text-xs sm:text-sm">
      <button type="button" class="nav-link-btn text-muted hover:text-text font-medium" data-view="dashboard">
        Admin
      </button>
      <span class="text-muted opacity-50">/</span>
      <span id="topbar-page-title" class="font-bold text-text truncate max-w-[130px] sm:max-w-[200px]">Main Dashboard</span>
    </div>
  </div>

  <div class="hidden lg:flex items-center flex-1 max-w-xs xl:max-w-sm mx-4">
    <button id="topbar-search-btn" type="button" class="w-full flex items-center justify-between px-3.5 py-1.5 text-xs text-muted bg-surface-subtle rounded-lg border border-border hover:border-muted transition-colors">
      <div class="flex items-center gap-2 truncate">
        <svg class="w-4 h-4 text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <span class="truncate">Search catalog, orders...</span>
      </div>
      <kbd class="px-1.5 py-0.5 text-[10px] font-mono bg-surface border border-border text-muted rounded shadow-sm shrink-0">Ctrl K</kbd>
    </button>
  </div>

  <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
    <button
      type="button"
      class="nav-link-btn hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all shadow-sm shrink-0"
      data-view="pos"
      title="Buka Moka POS Kasir"
    >
      <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
      <span>POS Kasir</span>
    </button>

    <div class="relative">
      <button
        id="topbar-client-btn"
        type="button"
        class="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-text bg-surface-subtle border border-border rounded-lg hover:border-primary transition-colors shadow-sm shrink-0"
        title="Switch Client Preset"
      >
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: var(--primary);"></span>
        <span class="hidden sm:inline">Client Preset</span>
        <svg class="w-3.5 h-3.5 text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div id="topbar-client-dropdown" class="hidden absolute right-0 mt-2 w-72 bg-surface border border-border rounded-xl shadow-xl p-2 z-50 animate-pop">
        <div class="px-3 py-2 border-b border-border mb-1">
          <div class="text-xs font-bold text-text uppercase tracking-wider">Master Client Presets</div>
          <p class="text-[11px] text-muted mt-0.5">Switch brand identity, primary colors, and context in 1 click.</p>
        </div>
        <div id="topbar-client-options" class="space-y-1">
          <button type="button" class="client-switch-item w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors hover:bg-surface-hover bg-primary-light text-primary font-semibold" data-preset-id="skincare" data-name="AuraGlow Skincare &amp; Clinic" data-category="Skincare &amp; Cosmetics" data-tagline="Premium Botanical Dermatology &amp; Esthetics" data-primary-color="#e11d48" data-secondary-color="#fda4af" data-currency="IDR" data-currency-symbol="Rp" data-logo-icon="sparkles" data-admin-name="dr. Amalia Putri, Sp.KK" data-admin-email="amalia.putri@auraglow.id" data-admin-role="Super Admin">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full shrink-0" style="background-color:#e11d48;"></span>
              <div>
                <div class="font-medium text-text">AuraGlow Skincare &amp; Clinic</div>
                <div class="text-[10px] text-muted">Skincare &amp; Cosmetics</div>
              </div>
            </div>
            <svg class="client-active-check w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </button>

          <button type="button" class="client-switch-item w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors hover:bg-surface-hover text-text" data-preset-id="fashion" data-name="Maison Minimaliste Atelier" data-category="Fashion &amp; Apparel" data-tagline="Architectural Ready-to-Wear Fashion House" data-primary-color="#18181b" data-secondary-color="#71717a" data-currency="IDR" data-currency-symbol="Rp" data-logo-icon="shirt" data-admin-name="Reza Hendrawan" data-admin-email="reza@maisonatelier.com" data-admin-role="Creative Director">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full shrink-0" style="background-color:#18181b;"></span>
              <div>
                <div class="font-medium text-text">Maison Minimaliste Atelier</div>
                <div class="text-[10px] text-muted">Fashion &amp; Apparel</div>
              </div>
            </div>
            <svg class="client-active-check hidden w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </button>

          <button type="button" class="client-switch-item w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors hover:bg-surface-hover text-text" data-preset-id="restaurant" data-name="L'Artisan Bistro &amp; Grill" data-category="Food &amp; Beverage" data-tagline="Modern French &amp; Mediterranean Dining" data-primary-color="#b45309" data-secondary-color="#d97706" data-currency="IDR" data-currency-symbol="Rp" data-logo-icon="utensils" data-admin-name="Chef Marco Valentino" data-admin-email="marco@artisanbistro.id" data-admin-role="General Manager">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full shrink-0" style="background-color:#b45309;"></span>
              <div>
                <div class="font-medium text-text">L'Artisan Bistro &amp; Grill</div>
                <div class="text-[10px] text-muted">Food &amp; Beverage</div>
              </div>
            </div>
            <svg class="client-active-check hidden w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </button>

          <button type="button" class="client-switch-item w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors hover:bg-surface-hover text-text" data-preset-id="coffeeshop" data-name="Origin &amp; Roast Coffee Lab" data-category="Artisan Coffee Roastery" data-tagline="Single Origin Specialty Beans &amp; Brew Bar" data-primary-color="#78350f" data-secondary-color="#92400e" data-currency="IDR" data-currency-symbol="Rp" data-logo-icon="coffee" data-admin-name="Fajar Nugraha" data-admin-email="fajar@originroast.co" data-admin-role="Head Roaster">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full shrink-0" style="background-color:#78350f;"></span>
              <div>
                <div class="font-medium text-text">Origin &amp; Roast Coffee Lab</div>
                <div class="text-[10px] text-muted">Artisan Coffee Roastery</div>
              </div>
            </div>
            <svg class="client-active-check hidden w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </button>

          <button type="button" class="client-switch-item w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors hover:bg-surface-hover text-text" data-preset-id="electronics" data-name="Voltix Gear Digital Tech" data-category="Consumer Electronics" data-tagline="Next-Gen Audio, Computing &amp; Smart Gadgets" data-primary-color="#2563eb" data-secondary-color="#38bdf8" data-currency="IDR" data-currency-symbol="Rp" data-logo-icon="cpu" data-admin-name="David S. Wibowo" data-admin-email="david@voltixgear.io" data-admin-role="Tech Operations">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full shrink-0" style="background-color:#2563eb;"></span>
              <div>
                <div class="font-medium text-text">Voltix Gear Digital Tech</div>
                <div class="text-[10px] text-muted">Consumer Electronics</div>
              </div>
            </div>
            <svg class="client-active-check hidden w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </button>

          <button type="button" class="client-switch-item w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors hover:bg-surface-hover text-text" data-preset-id="personal" data-name="Adrian Pratama Growth Studio" data-category="Personal Brand &amp; Advisory" data-tagline="Strategic Marketing &amp; Tech Advisory" data-primary-color="#7c3aed" data-secondary-color="#a855f7" data-currency="IDR" data-currency-symbol="Rp" data-logo-icon="briefcase" data-admin-name="Adrian Pratama, M.Sc." data-admin-email="contact@adrianpratama.me" data-admin-role="Principal Consultant">
            <div class="flex items-center gap-2.5">
              <span class="w-3 h-3 rounded-full shrink-0" style="background-color:#7c3aed;"></span>
              <div>
                <div class="font-medium text-text">Adrian Pratama Growth Studio</div>
                <div class="text-[10px] text-muted">Personal Brand &amp; Advisory</div>
              </div>
            </div>
            <svg class="client-active-check hidden w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          </button>
        </div>
      </div>
    </div>

    <div class="relative hidden md:block">
      <button id="topbar-quick-add-btn" type="button" class="btn btn-sm btn-primary shrink-0">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        <span>Quick Create</span>
      </button>

      <div id="topbar-quick-add-dropdown" class="hidden absolute right-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-xl p-1.5 z-50">
        <button type="button" class="nav-link-btn w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-surface-hover text-text flex items-center gap-2" data-view="products">
          <svg class="w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
          <span>+ Manage Products</span>
        </button>
        <button type="button" class="nav-link-btn w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-surface-hover text-text flex items-center gap-2" data-view="articles">
          <svg class="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/></svg>
          <span>+ Write Article</span>
        </button>
        <button type="button" class="nav-link-btn w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-surface-hover text-text flex items-center gap-2" data-view="promotions">
          <svg class="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
          <span>+ Create Coupon</span>
        </button>
      </div>
    </div>

    <button
      id="btn-toggle-theme"
      type="button"
      class="p-2 rounded-lg text-text hover:bg-surface-hover transition-colors shrink-0"
      title="Toggle Light / Dark Mode"
    >
      <span id="theme-icon-slot">
        <svg class="w-5 h-5 text-text" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
      </span>
    </button>

    <div class="relative shrink-0">
      <button
        id="topbar-notif-btn"
        type="button"
        class="p-2 rounded-lg text-text hover:bg-surface-hover transition-colors relative"
        title="Notifications"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span id="topbar-notif-dot" class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
      </button>

      <div id="topbar-notif-dropdown" class="hidden absolute right-0 mt-2 w-80 bg-surface border border-border rounded-xl shadow-xl p-3 z-50">
        <div class="flex items-center justify-between pb-2 mb-2 border-b border-border">
          <span class="text-xs font-bold uppercase tracking-wider text-text">Recent Alerts</span>
          <button id="btn-mark-all-read" type="button" class="text-[11px] text-primary hover:underline font-medium">Mark all read</button>
        </div>
        <div class="space-y-2 text-xs">
          <div class="p-2 rounded-lg bg-surface-subtle border border-border flex items-start gap-2.5">
            <span class="p-1 rounded bg-emerald-500/10 text-emerald-600 mt-0.5 shrink-0">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            </span>
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-text truncate">New Order #ORD-20261002-001</div>
              <div class="text-[11px] text-muted">Siti Rahmawati paid Rp 541.000</div>
              <div class="text-[10px] text-muted mt-0.5">15 mins ago</div>
            </div>
          </div>

          <div class="p-2 rounded-lg bg-surface-subtle border border-border flex items-start gap-2.5">
            <span class="p-1 rounded bg-amber-500/10 text-amber-600 mt-0.5 shrink-0">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            </span>
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-text truncate">Low Stock Alert (8 left)</div>
              <div class="text-[11px] text-muted truncate">Niacinamide 10% Zinc Drops</div>
              <div class="text-[10px] text-muted mt-0.5">1 hour ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <button onclick="event.preventDefault(); document.getElementById('lockForm').submit();"
      id="btn-lock-screen"
      type="button"
      class="p-2 rounded-lg text-text hover:bg-surface-hover transition-colors shrink-0"
      title="Lock Screen"
    >
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    </button>

    <form id="lockForm" action="lock-process.php" method="POST" style="display:none;">
    <input
        type="hidden"
        name="csrf_token"
        value="<?= htmlspecialchars($_SESSION['lock_action_csrf'], ENT_QUOTES, 'UTF-8') ?>"
    >
</form>

    <div class="h-6 w-px bg-border my-auto shrink-0"></div>

    <div class="relative shrink-0">
      <button id="topbar-user-btn" type="button" class="flex items-center gap-2 p-1 rounded-lg hover:bg-surface-hover transition-colors">
        <img
          id="topbar-user-avatar"
          src="assets/images/admin_avatar.jpg"
          alt="Admin"
          class="w-8 h-8 rounded-full object-cover border border-border shrink-0"
        />
        <div class="hidden xl:flex flex-col text-left">
          <span id="topbar-user-name" class="text-xs font-semibold text-text truncate max-w-[120px]">dr. Amalia Putri, Sp.KK</span>
          <span id="topbar-user-role" class="text-[10px] text-muted">Super Admin</span>
        </div>
        <svg class="w-3.5 h-3.5 text-muted hidden xl:block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div id="topbar-user-dropdown" class="hidden absolute right-0 mt-2 w-56 bg-surface border border-border rounded-xl shadow-xl p-1.5 z-50">
        <div class="px-3 py-2 border-b border-border mb-1">
          <div id="topbar-dropdown-name" class="text-xs font-bold text-text truncate">dr. Amalia Putri, Sp.KK</div>
          <div id="topbar-dropdown-email" class="text-[11px] text-muted truncate">amalia.putri@auraglow.id</div>
        </div>
        <button type="button" class="nav-link-btn w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-surface-hover text-text" data-view="settings">
          Settings &amp; Account
        </button>
        <button type="button" class="nav-link-btn w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-surface-hover text-text" data-view="activity-logs">
          Audit Trail
        </button>
        <div class="my-1 border-t border-border"></div>
        <a href="logout.php" class="block w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-rose-50 hover:text-rose-600 text-rose-500">
          Log Out
        </a>
      </div>
    </div>
  </div>
</header>
