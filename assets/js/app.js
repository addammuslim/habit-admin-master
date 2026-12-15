/**
 * AuraMaster Pure HTML5 + jQuery SPA Loader & Shell Controller
 * Loads reusable HTML components (components/*.html) and pages (pages/*.html) dynamically
 * and hydrates all data directly from the HTML DOM without JS datasets.
 */
(function (global, $) {
  'use strict';

  var Store = global.AuraStore;
  var Data = global.AuraData;
  var U = global.AuraUtils;

  var htmlCache = {};
  var currentRenderedView = null;
  var currentRenderedUrl = null;
  var skipNextPushState = false;
  var activeRenderToken = 0;

  var PAGE_ROUTES = {
    dashboard: 'pages/dashboard.html',
    pos: 'pages/pos.html',
    loyalty: 'pages/loyalty.html',
    'loyalty-v2': 'pages/loyalty-v2.html',
    products: 'pages/products.php',
    orders: 'pages/orders.html',
    customers: 'pages/customers.html',
    promotions: 'pages/promotions.html',
    reports: 'pages/reports.html',
    'profit-loss': 'pages/profit-loss.html',
    expenses: 'pages/expenses.html',
    articles: 'pages/articles.html',
    'cms-pages': 'pages/cms-pages.html',
    'about-cms': 'pages/about-cms.html',
    faq: 'pages/faq.html',
    media: 'pages/media.html',
    backup: 'pages/backup.html',
    contact: 'pages/contact-inbox.html',
    'activity-logs': 'pages/activity-logs.html',
    'users-roles': 'pages/users-roles.html',
    settings: 'pages/settings.php',
    utilities: 'pages/utilities.html'
  };

  var STANDALONE_TITLES = {
    'auth-login': 'Sign In',
    'auth-register': 'Create Account',
    'auth-forgot': 'Reset Password',
    'auth-lock': 'Lock Screen',
    'error-404': '404 Not Found',
    'error-403': '403 Forbidden',
    'error-500': '500 Server Error',
    maintenance: 'Maintenance Mode'
  };

  function getAppBasePath() {
    if (document.baseURI) {
      try {
        var basePath = new URL(document.baseURI).pathname || '/';
        if (!basePath.endsWith('/')) basePath = basePath.replace(/[^/]*$/, '');
        return basePath;
      } catch (e) {}
    }
    var path = window.location.pathname || '/';
    var idxMatch = path.match(/^(.*?)\/(?:index\.(?:html|php))(?:\/.*)?$/i);
    if (idxMatch) {
      return (idxMatch[1] || '') + '/';
    }
    return path.endsWith('/') ? path : path.replace(/[^/]*$/, '');
  }

  function resolveAssetPath(relPath) {
    var clean = String(relPath || '').replace(/^\.\//, '');
    if (/^https?:\/\//i.test(clean) || clean.charAt(0) === '/') return clean;
    return getAppBasePath() + clean;
  }

  function isPhpRoute(url) {
    return /\.php(?:[?#]|$)/i.test(String(url || ''));
  }

  function getViewFromUrl() {
    var basePath = getAppBasePath();
    var pathname = window.location.pathname || '/';
    if (pathname.indexOf(basePath) === 0) {
      var rel = pathname.slice(basePath.length).replace(/^\/+|\/+$/g, '');
      rel = rel.replace(/\.(?:php|html)$/i, '');
      if (rel && rel !== 'index' && (PAGE_ROUTES[rel] || isStandaloneAuthView(rel))) {
        return rel;
      }
    }
    var params = new URLSearchParams(window.location.search || '');
    var qView = String(params.get('page') || params.get('view') || '').trim();
    if (qView && (PAGE_ROUTES[qView] || isStandaloneAuthView(qView))) {
      return qView;
    }
    var hash = String(window.location.hash || '').replace(/^#\/?/, '').trim();
    if (hash && (PAGE_ROUTES[hash] || isStandaloneAuthView(hash))) {
      return hash;
    }
    return '';
  }

  function buildViewUrl(view) {
    var basePath = getAppBasePath();
    var slug = String(view || 'dashboard').replace(/^\/+|\/+$/g, '');
    var params = new URLSearchParams(window.location.search || '');
    params.delete('page');
    params.delete('view');
    var qs = params.toString();
    return basePath + slug + (qs ? '?' + qs : '');
  }

  function syncBrowserUrl(view, replace) {
    if (!window.history || typeof window.history.pushState !== 'function') return;
    var targetUrl = buildViewUrl(view);
    var currentFull = window.location.pathname + window.location.search;
    if (currentFull === targetUrl && !replace) return;
    try {
      if (replace) {
        window.history.replaceState({ view: view }, '', targetUrl);
      } else {
        window.history.pushState({ view: view }, '', targetUrl);
      }
    } catch (e) {}
  }

  function fetchHtml(url) {
    var phpPage = isPhpRoute(url);
    if (!phpPage && htmlCache[url]) return Promise.resolve(htmlCache[url]);
    var targetUrl = resolveAssetPath(url);
    return fetch(targetUrl, { cache: phpPage ? 'no-store' : 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + targetUrl);
      return res.text();
    }).then(function (txt) {
      if (!phpPage) {
        htmlCache[url] = txt;
      }
      return txt;
    });
  }

  function isStandaloneAuthView(view) {
    return view.indexOf('auth-') === 0 || view.indexOf('error-') === 0 || view === 'maintenance';
  }

  function hydrateChrome() {
    var state = Store.getState();
    var client = state.currentClient;
    var isCollapsed = !!state.sidebarCollapsed;
    var currentView = state.currentView || 'dashboard';
    var resolvedTitle = STANDALONE_TITLES[currentView] || 'Overview';

    var $aside = $('#app-sidebar');
    if ($aside.length) {
      $aside.toggleClass('w-[76px]', isCollapsed).toggleClass('w-[268px]', !isCollapsed);
      $aside.toggleClass('sidebar-open', !!state.mobileSidebarOpen);
      $('#sidebar-backdrop').toggleClass('active', !!state.mobileSidebarOpen);
      $('#sidebar-brand-text, #sidebar-client-box, #sidebar-collapse-label').toggleClass('hidden', isCollapsed);
      $('#sidebar-collapse-icon').toggleClass('rotate-180', isCollapsed);
      $('#sidebar-brand-initial').text(client.name.charAt(0));
      $('#sidebar-brand-name, #sidebar-client-btn-name').text(client.name);
      $('#sidebar-brand-category').text(client.category);

      $('#sidebar-nav-container .nav-group-title, #sidebar-nav-container .nav-label, #sidebar-nav-container .nav-badge').toggleClass('hidden', isCollapsed);
      $('#sidebar-nav-container [data-badge-source="products"]').text(String(state.products.length));
      $('#sidebar-nav-container [data-badge-source="orders"]').text(String(state.orders.length));

      $('#sidebar-nav-container .nav-link-btn').each(function () {
        var $btn = $(this);
        var btnView = String($btn.data('view') || '');
        var isActive = btnView === currentView;
        var label = $btn.find('.nav-label').text().trim();
        var dataTitle = $btn.attr('data-title');

        if (isActive && dataTitle) resolvedTitle = dataTitle;

        $btn
          .toggleClass('bg-surface-hover text-text font-bold shadow-sm', isActive)
          .toggleClass('text-text-secondary hover:text-text hover:bg-surface-hover', !isActive)
          .attr('data-tooltip', isCollapsed ? label : '');

        $btn.find('.nav-icon')
          .toggleClass('text-primary', isActive)
          .toggleClass('text-muted', !isActive);
      });
    }

    $('#topbar-page-title').text(resolvedTitle);
    document.title = resolvedTitle + ' — AuraMaster';
    $('#topbar-user-avatar').attr('src', Data.ASSET_IMAGES.adminAvatar || 'assets/images/admin_avatar.jpg');
    $('#topbar-user-name, #topbar-dropdown-name').text(client.adminName);
    $('#topbar-user-role').text(client.adminRole);
    $('#topbar-dropdown-email').text(client.adminEmail);
    $('#topbar-notif-dot').toggleClass('hidden', state.unreadNotificationCount <= 0);

    var sunIcon = '<svg class="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>';
    var moonIcon = '<svg class="w-5 h-5 text-text" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>';
    $('#theme-icon-slot').html(state.theme === 'dark' ? sunIcon : moonIcon);

    $('#topbar-client-options .client-switch-item').each(function () {
      var $item = $(this);
      var isActive = String($item.data('preset-id')) === client.id;
      $item
        .toggleClass('bg-primary-light text-primary font-semibold', isActive)
        .toggleClass('text-text', !isActive);
      $item.find('.client-active-check').toggleClass('hidden', !isActive);
    });

    $('#footer-client-name').text(client.name);
  }

  function renderSpotlightResults(q) {
    var state = Store.getState();
    var query = String(q || '').trim().toLowerCase();
    var symbol = state.currentClient.currencySymbol;

    var pages = $('#sidebar-nav-container .nav-link-btn').map(function () {
      var $btn = $(this);
      var id = String($btn.data('view') || '');
      var label = $btn.find('.nav-label').text().trim();
      var title = $btn.attr('data-title') || label;
      return {
        id: id,
        name: title && title !== label ? label + ' — ' + title : label
      };
    }).get().filter(function (pg) {
      return pg.id && (!query || pg.name.toLowerCase().indexOf(query) !== -1);
    });

    var prods = state.products.filter(function (p) {
      return !query || p.name.toLowerCase().indexOf(query) !== -1 || p.sku.toLowerCase().indexOf(query) !== -1;
    }).slice(0, 4);

    var ords = state.orders.filter(function (o) {
      return !query || o.orderNumber.toLowerCase().indexOf(query) !== -1 || o.customerName.toLowerCase().indexOf(query) !== -1;
    }).slice(0, 3);

    var html = '';
    if (pages.length) {
      html += '<div><div class="text-[10px] font-bold uppercase text-muted px-2 mb-1">Pages &amp; Modules</div>' +
        pages.slice(0, 5).map(function (pg) {
          return '<button type="button" class="spotlight-nav-btn w-full text-left px-3 py-2 rounded-lg hover:bg-surface-hover flex justify-between" data-view="' + U.escapeHtml(pg.id) + '"><span class="font-semibold text-text">' + U.escapeHtml(pg.name) + '</span><span class="text-primary">Open →</span></button>';
        }).join('') + '</div>';
    }
    if (prods.length) {
      html += '<div><div class="text-[10px] font-bold uppercase text-muted px-2 mb-1">Products</div>' +
        prods.map(function (p) {
          return '<button type="button" class="spotlight-nav-btn w-full text-left px-3 py-2 rounded-lg hover:bg-surface-hover flex justify-between" data-view="products"><span>' + U.escapeHtml(p.name) + ' <span class="text-muted font-mono">(' + U.escapeHtml(p.sku) + ')</span></span><span class="font-bold text-text">' + U.formatCurrency(p.price, symbol) + '</span></button>';
        }).join('') + '</div>';
    }
    if (ords.length) {
      html += '<div><div class="text-[10px] font-bold uppercase text-muted px-2 mb-1">Orders</div>' +
        ords.map(function (o) {
          return '<button type="button" class="spotlight-nav-btn w-full text-left px-3 py-2 rounded-lg hover:bg-surface-hover flex justify-between" data-view="orders"><span class="font-mono text-primary font-semibold">' + U.escapeHtml(o.orderNumber) + ' — ' + U.escapeHtml(o.customerName) + '</span><span class="font-bold">' + U.formatCurrency(o.grandTotal, symbol) + '</span></button>';
        }).join('') + '</div>';
    }
    $('#spotlight-results-container').html(html || '<div class="p-6 text-center text-muted">Tidak ada hasil ditemukan</div>');
  }

  function openSpotlightSearch() {
    renderSpotlightResults('');
    $('#search-modal-backdrop').removeClass('hidden');
    setTimeout(function () { $('#spotlight-search-input').val('').trigger('focus'); }, 50);
  }

  function closeSpotlightSearch() {
    $('#search-modal-backdrop').addClass('hidden');
  }

  function renderActivePage(forceReload) {
    var state = Store.getState();
    var view = state.currentView || 'dashboard';
    var pageUrl = PAGE_ROUTES[view] || PAGE_ROUTES.dashboard;
    var isAuth = isStandaloneAuthView(view);
    var isPosFullscreen = view === 'pos' && state.posFullscreen;
    var isSameView = !forceReload && currentRenderedView === view && currentRenderedUrl === pageUrl;

    hydrateChrome();

    if (isAuth) {
      $('#admin-shell').addClass('hidden');
      $('#auth-standalone-host').removeClass('hidden');
      return fetchHtml('pages/auth-pages.php').then(function (html) {
        if (currentRenderedView !== 'auth-shell') {
          $('#auth-standalone-host').html(html);
          currentRenderedView = 'auth-shell';
          currentRenderedUrl = 'pages/auth-pages.php';
        }
        if (global.AuraViews && global.AuraViews.initAuth) {
          global.AuraViews.initAuth(view);
        }
      });
    }

    $('#auth-standalone-host').addClass('hidden').empty();
    $('#admin-shell').removeClass('hidden');

    if (view !== 'products') {
      $('#productModal, #productPreviewModal').remove();
    }

    if (isPosFullscreen) {
      $('#shell-sidebar, #shell-topbar, #shell-footer').addClass('hidden');
      $('#app-main-content').removeClass('p-4 sm:p-6 lg:p-8').addClass('p-0');
    } else {
      $('#shell-sidebar, #shell-topbar, #shell-footer').removeClass('hidden');
      if (view === 'pos') {
        $('#app-main-content').removeClass('p-4 sm:p-6 lg:p-8').addClass('p-0');
      } else {
        $('#app-main-content').addClass('p-4 sm:p-6 lg:p-8').removeClass('p-0');
      }
    }

    var runViewHandler = function () {
      if (isPhpRoute(pageUrl)) {
        return;
      }
      var handler = global.AuraViews && global.AuraViews.handlers && global.AuraViews.handlers[view];
      if (typeof handler === 'function') handler();
    };

    if (isSameView) {
      if (!isPhpRoute(pageUrl)) {
        runViewHandler();
      }
      return Promise.resolve();
    }

    var token = ++activeRenderToken;
    var loaderTimer = null;
    if (isPhpRoute(pageUrl) && !htmlCache[pageUrl]) {
      loaderTimer = setTimeout(function () {
        if (token === activeRenderToken) {
          $('#app-main-content').html('<div class="p-10 text-center text-xs text-muted">Memuat halaman...</div>');
        }
      }, 140);
    }

    return fetchHtml(pageUrl).then(function (html) {
      if (loaderTimer) clearTimeout(loaderTimer);
      if (token !== activeRenderToken) return;
      $('#app-main-content').html(html);
      currentRenderedView = view;
      currentRenderedUrl = pageUrl;
      runViewHandler();
    }).catch(function (err) {
      if (loaderTimer) clearTimeout(loaderTimer);
      if (token !== activeRenderToken) return;
      $('#app-main-content').html('<div class="card p-8 text-center text-rose-500 text-sm font-semibold">Gagal memuat halaman (' + U.escapeHtml(err.message) + ')</div>');
    });
  }

  function bindGlobalShellEvents() {
    $(document).on('click', '.nav-link-btn', function (e) {
      var view = $(this).data('view');
      if (!view) return;
      e.preventDefault();
      Store.navigate(String(view));
    });

    $(document).on('click', '#mobile-sidebar-toggle', function () {
      Store.setState({ mobileSidebarOpen: true });
    });

    $(document).on('click', '#mobile-sidebar-close, #sidebar-backdrop', function () {
      Store.setState({ mobileSidebarOpen: false });
    });

    $(document).on('click', '#btn-toggle-sidebar-collapse', function () {
      Store.setState({ sidebarCollapsed: !Store.getState().sidebarCollapsed });
    });

    $(document).on('click', '#btn-toggle-theme', function () {
      Store.toggleTheme();
      if (Store.getState().currentView === 'dashboard' && global.AuraViews.handlers.dashboard) {
        global.AuraViews.handlers.dashboard();
      }
    });

    $(document).on('click', '#btn-lock-screen', function () {
      Store.navigate('auth-lock');
    });

    $(document).on('click', '#topbar-client-btn, #btn-quick-client-switch', function (e) {
      e.stopPropagation();
      $('#topbar-quick-add-dropdown, #topbar-notif-dropdown, #topbar-user-dropdown').addClass('hidden');
      $('#topbar-client-dropdown').toggleClass('hidden');
    });

    $(document).on('click', '.client-switch-item', function () {
      var pid = String($(this).data('preset-id'));
      var found = Data.CLIENT_PRESETS.find(function (p) { return p.id === pid; });
      $('#topbar-client-dropdown').addClass('hidden');
      Store.setClientPreset(pid);
      if (found) U.showToast({ title: 'Brand Switched', message: 'Active template: ' + found.name, type: 'success' });
    });

    $(document).on('click', '#topbar-quick-add-btn', function (e) {
      e.stopPropagation();
      $('#topbar-client-dropdown, #topbar-notif-dropdown, #topbar-user-dropdown').addClass('hidden');
      $('#topbar-quick-add-dropdown').toggleClass('hidden');
    });

    $(document).on('click', '#topbar-notif-btn', function (e) {
      e.stopPropagation();
      $('#topbar-client-dropdown, #topbar-quick-add-dropdown, #topbar-user-dropdown').addClass('hidden');
      $('#topbar-notif-dropdown').toggleClass('hidden');
    });

    $(document).on('click', '#btn-mark-all-read', function () {
      Store.setState({ unreadNotificationCount: 0 });
      $('#topbar-notif-dropdown').addClass('hidden');
    });

    $(document).on('click', '#topbar-user-btn', function (e) {
      e.stopPropagation();
      $('#topbar-client-dropdown, #topbar-quick-add-dropdown, #topbar-notif-dropdown').addClass('hidden');
      $('#topbar-user-dropdown').toggleClass('hidden');
    });

    $(document).on('click', function () {
      $('#topbar-client-dropdown, #topbar-quick-add-dropdown, #topbar-notif-dropdown, #topbar-user-dropdown').addClass('hidden');
    });

    $(document).on('click', '#topbar-search-btn', openSpotlightSearch);
    $(document).on('click', '#spotlight-close-btn', closeSpotlightSearch);
    $(document).on('click', '#search-modal-backdrop', function (e) {
      if (e.target === this) closeSpotlightSearch();
    });
    $(document).on('input', '#spotlight-search-input', function () {
      renderSpotlightResults($(this).val());
    });
    $(document).on('click', '.spotlight-nav-btn', function () {
      closeSpotlightSearch();
      Store.navigate(String($(this).data('view')));
    });

    $(document).on('click', '#btn-footer-reset-demo', function () {
      U.confirmAction({
        title: 'Reset All Demo Data?',
        message: 'Clear LocalStorage and restore original sample catalog, orders, and loyalty points?',
        confirmText: 'Reset Now',
        isDanger: true,
        onConfirm: function () {
          Store.resetDemoData();
          U.showToast({ title: 'Demo Restored', message: 'All datasets reset to initial state.', type: 'info' });
        }
      });
    });

    $(window).on('popstate', function (e) {
      var st = e.originalEvent && e.originalEvent.state;
      var nextView = (st && st.view) || getViewFromUrl() || 'dashboard';
      if (nextView === Store.getState().currentView) return;
      skipNextPushState = true;
      Store.setState({
        currentView: nextView,
        mobileSidebarOpen: false,
        searchModalOpen: false
      });
    });

    $(window).on('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSpotlightSearch();
      } else if (e.key === 'Escape') {
        closeSpotlightSearch();
      }
    });
  }

  function bootstrap() {
    var initialState = Store.getState();
    Store.applyThemeVariables(initialState.currentClient, initialState.theme);

    if (window.location.protocol === 'file:') {
      $('#app-main-content').html(
        '<div class="card p-8 max-w-xl mx-auto mt-8 text-center space-y-3">' +
          '<div class="text-base font-bold text-rose-600">Tidak Dapat Dibuka Langsung via file://</div>' +
          '<p class="text-xs text-muted leading-relaxed">Browser memblokir pemuatan komponen HTML melalui protokol <code>file://</code>. Jalankan melalui server XAMPP Apache, contoh: <code>http://localhost/nama-folder/</code>.</p>' +
        '</div>'
      );
      return;
    }

    var urlView = getViewFromUrl();
    if (urlView && urlView !== initialState.currentView) {
      initialState.currentView = urlView;
    }
    var activeView = initialState.currentView || 'dashboard';
    var activePageUrl = PAGE_ROUTES[activeView] || PAGE_ROUTES.dashboard;
    syncBrowserUrl(activeView, true);

    var shellUrls = [
      'components/sidebar.html',
      'components/topbar.php',
      'components/footer.html',
      'components/search-modal.html',
      'components/modal.html'
    ];
    var startupUrls = shellUrls.concat([activePageUrl]);

    Promise.all(startupUrls.map(fetchHtml)).then(function (parts) {
      Data.hydrateFromHtmlMap(htmlCache);
      Store.initFromData();
      if (urlView) {
        Store.getState().currentView = urlView;
      }

      $('#shell-sidebar').html(parts[0]);
      $('#shell-topbar').html(parts[1]);
      $('#shell-footer').html(parts[2]);
      $('#shell-search-modal').html(parts[3]);
      $('#shell-modal-host').html(parts[4]);

      bindGlobalShellEvents();
      Store.subscribe(function () {
        var nextView = Store.getState().currentView || 'dashboard';
        if (nextView !== currentRenderedView) {
          if (skipNextPushState) {
            skipNextPushState = false;
          } else {
            syncBrowserUrl(nextView, false);
          }
        }
        renderActivePage(false);
      });
      renderActivePage(true);

      // Preload remaining static .html pages quietly in background so navigation is instant
      setTimeout(function () {
        var bgUrls = [];
        Object.keys(PAGE_ROUTES).forEach(function (k) {
          var u = PAGE_ROUTES[k];
          if (!isPhpRoute(u) && !htmlCache[u]) {
            bgUrls.push(u);
          }
        });
        if (bgUrls.length) {
          Promise.all(bgUrls.map(function (u) {
            return fetchHtml(u).catch(function () { return ''; });
          })).then(function () {
            Data.hydrateFromHtmlMap(htmlCache);
          });
        }
      }, 250);
    }).catch(function (err) {
      $('#app-main-content').html('<div class="card p-8 text-center text-rose-500 text-sm font-semibold">Gagal memuat komponen HTML5 (' + U.escapeHtml(err.message) + ')</div>');
    });
  }

  $(bootstrap);
})(window, window.jQuery);
