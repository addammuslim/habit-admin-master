/**
 * AuraMaster Page Controllers — Core & Commerce Views (Pure jQuery + DataTables + Chart.js)
 * Hydrates HTML templates loaded from pages/*.html
 */
(function (global, $) {
  'use strict';

  var Store = global.AuraStore;
  var Data = global.AuraData;
  var U = global.AuraUtils;

  global.AuraViews = global.AuraViews || { handlers: {} };

  var lastPosBootstrapAt = 0;
  var posBootstrapInFlight = false;

  function syncPosToPhp(action, payload) {
    var csrf = String($('meta[name="csrf-token"]').attr('content') || '');
    if (!csrf) return Promise.resolve(null);
    var url = U.resolveAppUrl('backend/pos-actions.php');
    var body = Object.assign({ action: action, csrf_token: csrf }, payload || {});
    return new Promise(function (resolve) {
      $.ajax({
        url: url,
        method: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify(body),
        dataType: 'json',
        cache: false
      }).done(function (res) {
        resolve(res);
      }).fail(function () {
        resolve(null);
      });
    });
  }

  function bootstrapPosFromPhp() {
    var now = Date.now();
    if (posBootstrapInFlight || (now - lastPosBootstrapAt) < 3000) return;
    posBootstrapInFlight = true;
    var url = U.resolveAppUrl('backend/pos-actions.php?action=bootstrap');
    $.ajax({
      url: url,
      method: 'GET',
      dataType: 'json',
      cache: false
    }).done(function (res) {
      lastPosBootstrapAt = Date.now();
      posBootstrapInFlight = false;
      if (!res || !res.success) return;
      var updates = {};
      if (Array.isArray(res.products) && res.products.length > 0) {
        updates.products = res.products;
      }
      if (Array.isArray(res.customers) && res.customers.length > 0) {
        updates.customers = res.customers;
        var curCust = Store.getState().posCustomer;
        if (curCust) {
          var matchedCust = res.customers.find(function (c) { return String(c.id) === String(curCust.id); });
          if (matchedCust) updates.posCustomer = matchedCust;
        }
      }
      if (Array.isArray(res.loyaltyTiers) && res.loyaltyTiers.length > 0) {
        updates.loyaltyTiers = res.loyaltyTiers;
      }
      if (Array.isArray(res.loyaltyRewards) && res.loyaltyRewards.length > 0) {
        updates.loyaltyRewards = res.loyaltyRewards;
      }
      if (Array.isArray(res.heldOrders)) {
        updates.heldOrders = res.heldOrders;
      }
      if (res.loyaltyV2 && Array.isArray(res.loyaltyV2.milestones)) {
        updates.loyaltyV2 = res.loyaltyV2;
      }
      if (Object.keys(updates).length > 0) {
        Store.setState(updates);
        hydratePOSDom();
      }
    }).fail(function () {
      posBootstrapInFlight = false;
    });
  }

  var lastLv2BootstrapAt = 0;
  var lv2BootstrapInFlight = false;

  function syncLoyaltyToPhp(action, payload) {
    var csrf = String($('meta[name="csrf-token"]').attr('content') || '');
    if (!csrf) return Promise.resolve(null);
    var url = U.resolveAppUrl('backend/loyalty-actions.php');
    var body = Object.assign({ action: action, csrf_token: csrf }, payload || {});
    return new Promise(function (resolve) {
      $.ajax({
        url: url,
        method: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify(body),
        dataType: 'json',
        cache: false
      }).done(function (res) {
        resolve(res);
      }).fail(function () {
        resolve(null);
      });
    });
  }

  function bootstrapLoyaltyV2FromPhp() {
    var now = Date.now();
    if (lv2BootstrapInFlight || (now - lastLv2BootstrapAt) < 3000) return;
    lv2BootstrapInFlight = true;
    var url = U.resolveAppUrl('backend/loyalty-actions.php?action=list');
    $.ajax({
      url: url,
      method: 'GET',
      dataType: 'json',
      cache: false
    }).done(function (res) {
      lastLv2BootstrapAt = Date.now();
      lv2BootstrapInFlight = false;
      if (!res || !res.success) return;
      var updates = {
        loyaltyV2: {
          cardTitle: res.cardTitle || 'Loyalty Stamp Calendar (30 Kotak)',
          totalSlots: Number(res.totalSlots) || 30,
          milestones: Array.isArray(res.milestones) ? res.milestones : []
        }
      };
      if (res.claimsByCustomer && typeof res.claimsByCustomer === 'object') {
        updates.customers = (Store.getState().customers || []).map(function (c) {
          var dbClaims = res.claimsByCustomer[c.id];
          return Array.isArray(dbClaims) ? Object.assign({}, c, { claimedMilestones: dbClaims }) : c;
        });
      }
      Store.setState(updates);
      hydrateLoyaltyV2Dom();
    }).fail(function () {
      lv2BootstrapInFlight = false;
    });
  }

  function getEligiblePosStampRewards(customer, state) {
    if (!customer) return [];
    var v2 = state.loyaltyV2 || { totalSlots: 30, milestones: [] };
    var totalSlots = v2.totalSlots || 30;
    var milestones = Array.isArray(v2.milestones) ? v2.milestones : [];
    var prevStamps = typeof customer.stampsCount === 'number' ? customer.stampsCount : 0;
    var todayKey = new Date().toISOString().slice(0, 10);
    var alreadyStampedToday = (customer.lastStampDate === todayKey) ||
      (Array.isArray(customer.stampHistory) && customer.stampHistory.some(function (h) {
        return String(h.stampDate || h.date || '').slice(0, 10) === todayKey;
      }));
    var inCycle = prevStamps > 0 ? (((prevStamps - 1) % totalSlots) + 1) : 0;
    var nextSlot = !alreadyStampedToday ? ((prevStamps % totalSlots) + 1) : 0;
    var claimed = Array.isArray(customer.claimedMilestones) ? customer.claimedMilestones : [];

    return milestones.filter(function (m) {
      var s = Number(m.slot);
      if (claimed.indexOf(s) !== -1) return false;
      return s <= inCycle || (nextSlot > 0 && s === nextSlot);
    }).map(function (m) {
      return Object.assign({}, m, {
        isFromTodayStamp: (nextSlot > 0 && Number(m.slot) === nextSlot)
      });
    });
  }

  function syncCommerceToPhp(action, payload, opts) {
    opts = opts || {};
    var csrf = String($('meta[name="csrf-token"]').attr('content') || '');
    if (!csrf) return Promise.resolve(null);
    var url = U.resolveAppUrl('backend/commerce-actions.php');
    var body = Object.assign({ action: action, csrf_token: csrf }, payload || {});
    return new Promise(function (resolve) {
      $.ajax({
        url: url,
        method: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify(body),
        dataType: 'json',
        cache: false
      }).done(function (res) {
        if (res && !res.success && opts.showErrorToast) {
          U.showToast({ title: 'Sinkronisasi Database', message: res.message || 'Gagal menyimpan ke database.', type: 'warning' });
        }
        resolve(res);
      }).fail(function () {
        resolve(null);
      });
    });
  }

  /* ========================================================================
     1. DASHBOARD
     ======================================================================== */
  var dashActiveRange = '30d';

  function renderDashboardCharts() {
    var revEl = document.getElementById('dashboard-revenue-chart');
    if (revEl) {
      var rangeAttrMap = { '7d': 'data-chart-7d', '30d': 'data-chart-30d', '12m': 'data-chart-12m' };
      var rawRange = revEl.getAttribute(rangeAttrMap[dashActiveRange] || 'data-chart-30d') || '[]';
      var revSeries = [];
      try { revSeries = JSON.parse(rawRange); } catch (e) { revSeries = []; }
      U.renderAreaSplineChart(revEl, revSeries, {
        height: 260,
        valuePrefix: Store.getState().currentClient.currencySymbol + ' '
      });
    }

    var catEl = document.getElementById('dashboard-category-chart');
    if (catEl) {
      var categoryShare = [];
      try { categoryShare = JSON.parse(catEl.getAttribute('data-category-share') || '[]'); } catch (e) { categoryShare = []; }
      U.renderDonutChart(catEl, categoryShare, 'Share %');
    }
  }

  global.AuraViews.handlers.dashboard = function () {
    var state = Store.getState();
    var client = state.currentClient;
    var symbol = client.currencySymbol;
    var lowStockCount = state.products.filter(function (p) {
      return p.stock > 0 && p.stock <= p.lowStockThreshold;
    }).length;

    $('#dash-hero-client-badge').text('Master Template · Live Client: ' + client.name);
    $('#dash-hero-greeting').text('Welcome back, ' + client.adminName);
    $('#dash-kpi-revenue').text(U.formatCurrency(124850000, symbol));
    $('#dash-kpi-orders').text((1474 + state.orders.length).toLocaleString('id-ID'));
    $('#dash-kpi-customers').text(String(932 + state.customers.length));
    $('#dash-kpi-products').text(String(state.products.length));
    $('#dash-kpi-lowstock').text(lowStockCount + ' Low stock');
    $('#dash-kpi-profit').text(U.formatCurrency(54820000, symbol));

    var statusBadges = {
      Completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      Shipped: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      Processing: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      Pending: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
      Cancelled: 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
    };

    var recentHtml = state.orders.slice(0, 5).map(function (o) {
      return (
        '<tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">' +
          '<td class="font-medium text-slate-900 dark:text-white font-mono text-xs">' + U.escapeHtml(o.orderNumber) + '</td>' +
          '<td>' +
            '<div class="font-medium text-slate-800 dark:text-slate-200">' + U.escapeHtml(o.customerName) + '</div>' +
            '<div class="text-[11px] text-slate-400">' + U.escapeHtml(o.paymentMethod) + '</div>' +
          '</td>' +
          '<td class="tabular-nums text-xs text-slate-500">' + U.escapeHtml(o.date) + '</td>' +
          '<td class="tabular-nums text-xs">' + o.itemsCount + ' items</td>' +
          '<td class="font-semibold text-slate-900 dark:text-white tabular-nums">' + U.formatCurrency(o.grandTotal, symbol) + '</td>' +
          '<td><span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ' + (statusBadges[o.status] || 'bg-slate-100 text-slate-600') + '">' + U.escapeHtml(o.status) + '</span></td>' +
          '<td class="text-right"><button type="button" class="nav-link-btn text-xs font-semibold text-primary hover:underline" data-view="orders">View</button></td>' +
        '</tr>'
      );
    }).join('');
    $('#dash-recent-orders-body').html(recentHtml);

    var topProductsHtml = state.products.slice().sort(function (a, b) { return b.soldCount - a.soldCount; }).slice(0, 4).map(function (p) {
      return (
        '<div class="flex items-center justify-between py-2.5">' +
          '<div class="flex items-center gap-3">' +
            '<img src="' + U.escapeHtml(p.image) + '" alt="' + U.escapeHtml(p.name) + '" class="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0" />' +
            '<div class="truncate max-w-[180px] sm:max-w-xs">' +
              '<div class="font-medium text-xs text-slate-900 dark:text-white truncate">' + U.escapeHtml(p.name) + '</div>' +
              '<div class="text-[11px] text-slate-400">' + U.escapeHtml(p.category) + ' · <span class="tabular-nums font-mono">' + p.soldCount + ' sold</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="text-right">' +
            '<div class="font-semibold text-xs text-slate-900 dark:text-white tabular-nums">' + U.formatCurrency(p.price, symbol) + '</div>' +
            '<div class="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Bestseller</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    $('#dash-top-products-list').html(topProductsHtml);

    renderDashboardCharts();

    $('.chart-range-btn').off('click').on('click', function () {
      dashActiveRange = String($(this).data('range'));
      $('.chart-range-btn').removeClass('bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm').addClass('text-slate-600 dark:text-slate-400');
      $(this).addClass('bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm').removeClass('text-slate-600 dark:text-slate-400');
      renderDashboardCharts();
    });

    $('#dash-switch-preset-btn').off('click').on('click', function () {
      var idx = Data.CLIENT_PRESETS.findIndex(function (p) { return p.id === Store.getState().currentClient.id; });
      var nextPreset = Data.CLIENT_PRESETS[(idx + 1) % Data.CLIENT_PRESETS.length];
      Store.setClientPreset(nextPreset.id);
      U.showToast({ title: 'Preset Changed', message: 'Switched brand context to ' + nextPreset.name, type: 'success' });
    });
  };

  /* ========================================================================
     1B. LOYALTY V2 CALENDAR STAMP RENDERER & POPUP (SHARED)
     ======================================================================== */
  function getStoreLogoSvgPath(logoIcon) {
    switch (logoIcon) {
      case 'coffee':
        return '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3"/>';
      case 'shirt':
        return '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"/>';
      case 'utensils':
        return '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2M7 2v20M21 15V2v0a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>';
      case 'cpu':
        return '<rect x="4" y="4" width="16" height="16" rx="2" stroke-width="2"/><rect x="9" y="9" width="6" height="6" stroke-width="1.8"/><path stroke-linecap="round" stroke-width="2" d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>';
      case 'briefcase':
        return '<rect x="2" y="7" width="20" height="14" rx="2" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>';
      default:
        return '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8L12 14.6 7 18.2l1.9-5.8L4 8.8h6.1L12 3z"/>';
    }
  }

  function formatShortOrderDate(dateStr) {
    if (!dateStr) return '-';
    var parts = String(dateStr).trim().split(' ');
    var d = new Date(parts[0]);
    if (isNaN(d.getTime())) return String(dateStr).slice(0, 10);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + (parts[1] ? ' ' + parts[1].slice(0, 5) : '');
  }

  function renderStoreRubberStamp(client, slotNum, stampEntry) {
    var shortName = String(client.name || 'STORE').split(' ')[0].toUpperCase().slice(0, 10);
    var logoSvg = getStoreLogoSvgPath(client.logoIcon);
    var dateHint = stampEntry && stampEntry.date ? String(stampEntry.date).slice(0, 10) : 'ORDER OK';
    var centerMark = client.logoImage
      ? '<img src="' + U.escapeHtml(client.logoImage) + '" alt="' + U.escapeHtml(shortName) + '" class="w-5 h-5 rounded-full object-cover border border-primary/40" />'
      : '<svg class="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">' + logoSvg + '</svg>';
    return (
      '<div class="loyalty-rubber-stamp flex flex-col items-center justify-center" title="Stamp #' + slotNum + (stampEntry ? ' · ' + stampEntry.orderNumber + ' (' + stampEntry.date + ')' : '') + '">' +
        '<div class="relative w-14 h-14 rounded-full border-2 border-primary flex flex-col items-center justify-center bg-surface/80" style="box-shadow: inset 0 0 0 2px rgba(var(--primary-rgb), 0.25);">' +
          '<div class="absolute inset-0.5 rounded-full border border-dashed border-primary/70 pointer-events-none"></div>' +
          centerMark +
          '<span class="text-[7px] font-black tracking-widest text-primary uppercase leading-none mt-0.5">' + U.escapeHtml(shortName) + '</span>' +
          '<span class="text-[6px] font-mono font-bold text-primary/80 leading-none mt-0.5">' + U.escapeHtml(dateHint) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function buildLoyaltyStampCalendarHtml(customer, options) {
    if (!options) options = {};
    var state = Store.getState();
    var client = state.currentClient;
    var v2 = state.loyaltyV2 || { totalSlots: 30, milestones: [] };
    var totalSlots = Number(v2.totalSlots) || 30;
    var milestones = v2.milestones || [];
    var totalStamps = customer && typeof customer.stampsCount === 'number' ? customer.stampsCount : 0;
    var stampsInCycle = totalStamps === 0 ? 0 : ((totalStamps - 1) % totalSlots) + 1;
    var currentCycle = totalStamps === 0 ? 1 : Math.floor((totalStamps - 1) / totalSlots) + 1;
    var history = (customer && Array.isArray(customer.stampHistory)) ? customer.stampHistory : [];
    var claimed = (customer && Array.isArray(customer.claimedMilestones)) ? customer.claimedMilestones : [];

    var gridClass = 'lv2-calendar-grid' + (options.compact ? ' is-compact' : '');

    var cellsHtml = '';
    for (var i = 1; i <= totalSlots; i++) {
      var isStamped = i <= stampsInCycle;
      var milestone = milestones.find(function (m) { return Number(m.slot) === i; });
      var isClaimed = claimed.indexOf(i) !== -1;
      var stampEntry = history.find(function (h) { return Number(h.slot) === i && Number(h.cycle || 1) === currentCycle; }) ||
        history.find(function (h) { return Number(h.slot) === i; });
      var orderDateLabel = stampEntry && stampEntry.date ? formatShortOrderDate(stampEntry.date) : '';

      var cellClasses = 'loyalty-stamp-cell text-left ' +
        (isStamped ? 'is-stamped ' : '') +
        (milestone ? 'has-milestone ' : '') +
        (options.allowAdminClick ? 'cursor-pointer ' : '');

      var numClass = isStamped ? 'is-stamped' : (milestone ? 'is-milestone-empty' : 'is-empty');
      var topNumberHtml =
        '<span class="lv2-slot-number ' + numClass + '">' + i + '</span>';

      var topMediaHtml = '';
      var bodyHtml = '';

      if (milestone) {
        var msImg = milestone.image || Data.ASSET_IMAGES.artisanCoffee;
        topMediaHtml =
          '<div class="lv2-cell-media">' +
            '<img src="' + U.escapeHtml(msImg) + '" alt="' + U.escapeHtml(milestone.reward) + '" class="lv2-cell-media-img" referrerPolicy="no-referrer" />' +
            '<span class="absolute bottom-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-bold backdrop-blur-xs">Hadiah #' + i + '</span>' +
            (isStamped
              ? '<div class="lv2-stamp-abs-overlay"><div class="scale-[0.82]">' + renderStoreRubberStamp(client, i, stampEntry) + '</div></div>'
              : '') +
          '</div>';

        bodyHtml =
          '<div class="flex-1 p-2.5 flex flex-col justify-between gap-1.5">' +
            '<div class="text-[11px] font-bold leading-snug ' + (isStamped ? 'text-primary' : 'text-amber-700 dark:text-amber-300') + ' line-clamp-2">' +
              U.escapeHtml(milestone.reward) +
            '</div>' +
            '<div class="space-y-1">' +
              (isStamped && orderDateLabel
                ? '<div class="text-[9px] font-mono font-semibold text-primary truncate">Tgl: ' + U.escapeHtml(orderDateLabel) + '</div>'
                : '<div class="text-[9px] text-muted">Target order ke-' + i + '</div>') +
              (isStamped && options.allowClaimToggle && customer
                ? '<button type="button" class="lv2-claim-toggle-btn w-full py-1 px-1.5 rounded text-[9px] font-bold transition-colors ' +
                    (isClaimed
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700') +
                  '" data-cust-id="' + customer.id + '" data-slot="' + i + '">' +
                    (isClaimed ? '✓ Sudah Diklaim' : 'Klaim Hadiah') +
                  '</button>'
                : (isStamped
                    ? '<div class="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">' + (isClaimed ? '✓ Sudah Diklaim' : '✓ Tercapai!') + '</div>'
                    : '')) +
            '</div>' +
          '</div>';
      } else if (isStamped) {
        topMediaHtml =
          '<div class="lv2-cell-media bg-primary/10">' +
            (client.logoImage
              ? '<img src="' + U.escapeHtml(client.logoImage) + '" alt="' + U.escapeHtml(client.name) + '" class="lv2-cell-media-img opacity-35" referrerPolicy="no-referrer" />'
              : '<div class="w-full h-full bg-gradient-to-br from-primary/20 via-primary/5 to-secondary/15"></div>') +
            '<div class="lv2-stamp-abs-overlay"><div class="scale-[0.84]">' + renderStoreRubberStamp(client, i, stampEntry) + '</div></div>' +
          '</div>';
        bodyHtml =
          '<div class="flex-1 p-2.5 flex flex-col justify-between text-center gap-0.5">' +
            '<div class="text-[10px] font-bold text-primary">Stamp Order #' + i + '</div>' +
            (stampEntry
              ? '<div class="text-[9px] font-mono font-semibold text-text truncate">' + U.escapeHtml(orderDateLabel) + '</div>' +
                '<div class="text-[8px] font-mono text-muted truncate">' + U.escapeHtml(stampEntry.orderNumber) + '</div>'
              : '<div class="text-[9px] text-muted">Tercatat</div>') +
          '</div>';
      } else {
        topMediaHtml =
          '<div class="lv2-cell-media flex items-center justify-center">' +
            '<span class="text-[10px] font-semibold text-muted/60 uppercase tracking-wider">Slot #' + i + '</span>' +
          '</div>';
        bodyHtml =
          '<div class="flex-1 p-2.5 flex flex-col items-center justify-center text-center">' +
            '<span class="text-[10px] text-muted/80 font-medium">Order #' + i + '</span>' +
          '</div>';
      }

      cellsHtml +=
        '<div class="' + cellClasses + '" data-slot="' + i + '">' +
          topNumberHtml +
          topMediaHtml +
          bodyHtml +
        '</div>';
    }

    return '<div class="' + gridClass + '">' + cellsHtml + '</div>';
  }

  function openCustomerLoyaltyPopup(customerId, onReRenderParent) {
    var state = Store.getState();
    var cust = state.customers.find(function (c) { return c.id === customerId; });
    if (!cust) return;
    var client = state.currentClient;
    var v2 = state.loyaltyV2 || { cardTitle: 'Loyalty Stamp Calendar', totalSlots: 30, milestones: [] };
    var totalSlots = Number(v2.totalSlots) || 30;
    var totalStamps = typeof cust.stampsCount === 'number' ? cust.stampsCount : 0;
    var stampsInCycle = totalStamps === 0 ? 0 : ((totalStamps - 1) % totalSlots) + 1;
    var cycleNum = totalStamps === 0 ? 1 : Math.floor((totalStamps - 1) / totalSlots) + 1;
    var claimed = Array.isArray(cust.claimedMilestones) ? cust.claimedMilestones : [];
    var readyRewards = (v2.milestones || []).filter(function (m) {
      return Number(m.slot) <= stampsInCycle && claimed.indexOf(Number(m.slot)) === -1;
    });
    var pct = Math.min(100, Math.round((stampsInCycle / totalSlots) * 100));

    var readyBannerHtml = readyRewards.length > 0
      ? '<div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<div><span class="font-bold text-emerald-700 dark:text-emerald-300">🎉 Hadiah Siap Diklaim:</span> ' +
          '<span class="text-text font-medium">' + readyRewards.map(function (r) { return '#' + r.slot + ' ' + U.escapeHtml(r.reward); }).join(', ') + '</span></div>' +
          '<span class="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Klik tombol Klaim Hadiah pada kotak</span>' +
        '</div>'
      : '';

    U.openModal({
      title: 'Kartu Stamp Loyalty V2 — ' + cust.name,
      size: 'xl',
      bodyHtml:
        '<div id="pos-loyalty-popup-body" class="space-y-4">' +
          '<div class="p-4 rounded-xl bg-surface-subtle border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
            '<div class="flex items-center gap-3">' +
              '<img src="' + (cust.avatar || Data.ASSET_IMAGES.adminAvatar) + '" alt="' + U.escapeHtml(cust.name) + '" class="w-12 h-12 rounded-full object-cover border-2 border-primary shrink-0" />' +
              '<div>' +
                '<div class="flex flex-wrap items-center gap-2">' +
                  '<h4 class="font-bold text-sm text-text">' + U.escapeHtml(cust.name) + '</h4>' +
                  '<span class="text-xs font-mono font-bold text-primary">' + cust.tier + '</span>' +
                  '<span class="text-xs text-muted">· ' + U.formatNumber(cust.loyaltyPoints) + ' Poin</span>' +
                '</div>' +
                '<div class="text-xs text-muted mt-0.5">' + U.escapeHtml(client.name) + ' · Putaran #' + cycleNum + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="flex items-center gap-3 shrink-0">' +
              '<div class="text-right">' +
                '<div class="text-[11px] text-muted">Pencapaian Stamp</div>' +
                '<div class="text-base font-black text-primary tabular-nums font-mono">' + stampsInCycle + ' / ' + totalSlots + ' Kotak</div>' +
              '</div>' +
              '<div class="w-24 bg-surface h-2.5 rounded-full overflow-hidden border border-border">' +
                '<div class="h-full bg-primary rounded-full" style="width:' + pct + '%"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          readyBannerHtml +
          buildLoyaltyStampCalendarHtml(cust, { compact: true, allowClaimToggle: true }) +
        '</div>',
      footerHtml:
        '<button type="button" class="btn btn-primary btn-sm modal-cancel-btn">Tutup Popup</button>'
    });

    $('#pos-loyalty-popup-body').off('click', '.lv2-claim-toggle-btn').on('click', '.lv2-claim-toggle-btn', function (e) {
      e.stopPropagation();
      var cid = $(this).data('cust-id');
      var slot = Number($(this).data('slot'));
      Store.toggleClaimCustomerMilestone(cid, slot);
      U.showToast({ title: 'Status Hadiah Diperbarui', message: 'Klaim hadiah kotak #' + slot + ' disimpan.', type: 'success', duration: 1800 });
      openCustomerLoyaltyPopup(cid, onReRenderParent);
      if (typeof onReRenderParent === 'function') onReRenderParent();
    });
  }

  /* ========================================================================
     2. MOKA POS KASIR
     ======================================================================== */
  var posActiveCategory = 'All';
  var posSearchQuery = '';
  var posSelectedPayment = 'Midtrans Snap';
  var posCashReceived = 0;
  var posClockTimer = null;

  function hydratePOSDom() {
    var state = Store.getState();
    var client = state.currentClient;
    var symbol = client.currencySymbol;
    var cart = state.posCart;
    var customer = state.posCustomer;
    var isFullscreen = state.posFullscreen;

    var $root = $('#pos-workspace-root');
    if (isFullscreen) {
      $root.addClass('fixed inset-0 z-50 bg-background');
      $('#pos-fullscreen-icon').html('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>');
    } else {
      $root.removeClass('fixed inset-0 z-50 bg-background');
      $('#pos-fullscreen-icon').html('<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>');
    }

    $('#pos-brand-initial').text(client.name.charAt(0));
    $('#pos-client-name').text(client.name);
    $('#pos-cashier-name').text(client.adminName);

    var $heldBadge = $('#pos-held-badge');
    $heldBadge.text(String(state.heldOrders.length));
    if (state.heldOrders.length > 0) {
      $heldBadge.removeClass('bg-border text-muted').addClass('bg-amber-500 text-white animate-pulse');
    } else {
      $heldBadge.addClass('bg-border text-muted').removeClass('bg-amber-500 text-white animate-pulse');
    }

    if (posSearchQuery) $('#pos-clear-search-btn').removeClass('hidden');
    else $('#pos-clear-search-btn').addClass('hidden');

    var cats = ['All'];
    state.products.forEach(function (p) {
      if (cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    var pillsHtml = cats.map(function (cat) {
      var active = posActiveCategory === cat;
      return (
        '<button type="button" class="pos-category-pill px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ' +
          (active ? 'bg-primary text-white shadow-sm' : 'bg-surface-subtle hover:bg-surface text-muted hover:text-text border border-border') +
        '" data-category="' + U.escapeHtml(cat) + '">' + (cat === 'All' ? 'Semua Kategori' : U.escapeHtml(cat)) + '</button>'
      );
    }).join('');
    $('#pos-category-pills').html(pillsHtml);

    var filtered = state.products.filter(function (p) {
      var matchCat = posActiveCategory === 'All' || p.category === posActiveCategory;
      var matchSearch = !posSearchQuery ||
        p.name.toLowerCase().indexOf(posSearchQuery.toLowerCase()) !== -1 ||
        p.sku.toLowerCase().indexOf(posSearchQuery.toLowerCase()) !== -1;
      return matchCat && matchSearch;
    });

    var gridHtml = filtered.length === 0
      ? '<div class="col-span-full py-16 text-center text-muted"><p class="font-medium text-sm">Tidak ada produk ditemukan</p><p class="text-xs text-muted mt-1">Coba kata kunci lain atau pilih kategori Semua</p></div>'
      : filtered.map(function (p) {
          var isOos = p.stock <= 0;
          return (
            '<div class="pos-product-card group relative bg-surface border border-border rounded-xl p-2.5 flex flex-col justify-between hover:border-primary/60 hover:shadow-md transition-all cursor-pointer select-none active:scale-[0.98] ' + (isOos ? 'opacity-50 pointer-events-none' : '') + '" data-product-id="' + p.id + '">' +
              '<div class="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-subtle mb-2">' +
                '<img src="' + (p.image || Data.ASSET_IMAGES.skincareSerum) + '" alt="' + U.escapeHtml(p.name) + '" class="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" />' +
                '<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-semibold rounded-md backdrop-blur-md ' + (p.stock <= p.lowStockThreshold ? 'bg-amber-500/90 text-white' : 'bg-slate-900/70 text-white') + '">Stok: ' + p.stock + '</span>' +
              '</div>' +
              '<div>' +
                '<span class="text-[10px] font-medium text-muted uppercase tracking-wider block truncate">' + U.escapeHtml(p.category) + '</span>' +
                '<h4 class="font-semibold text-xs text-text line-clamp-2 mt-0.5 leading-snug group-hover:text-primary transition-colors">' + U.escapeHtml(p.name) + '</h4>' +
              '</div>' +
              '<div class="mt-2 pt-2 border-t border-border flex items-center justify-between">' +
                '<div class="font-bold text-xs sm:text-sm text-text tabular-nums">' + U.formatCurrency(p.price, symbol) + '</div>' +
                '<button type="button" class="w-7 h-7 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors shadow-sm shrink-0">+</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');
    $('#pos-product-grid').html(gridHtml);

    var customerTier = customer ? state.loyaltyTiers.find(function (t) { return t.name === customer.tier; }) : null;
    $('#pos-cust-avatar').text(customer ? customer.name.charAt(0) : '👤');
    $('#pos-cust-name').text(customer ? customer.name : 'Pelanggan Umum (Non-Member)');
    if (customerTier) {
      $('#pos-cust-tier').attr('class', 'px-1.5 py-0.5 rounded text-[10px] font-bold ' + customerTier.badgeBg + ' ' + customerTier.badgeColor).text(customerTier.name).removeClass('hidden');
      $('#pos-cust-points').html('Poin: <strong class="text-primary font-mono">' + customer.loyaltyPoints + '</strong> · Stamp: <strong class="text-emerald-600 font-mono">' + (customer.stampsCount || 0) + '/' + ((state.loyaltyV2 && state.loyaltyV2.totalSlots) || 30) + '</strong>');
      $('#pos-select-customer-btn').text('Ganti');
      $('#pos-view-loyalty-card-btn').removeClass('hidden');
    } else {
      $('#pos-cust-tier').addClass('hidden');
      $('#pos-cust-points').text('Belum terhubung ke Loyalty Program');
      $('#pos-select-customer-btn').text('+ Member');
      $('#pos-view-loyalty-card-btn').addClass('hidden');
    }

    var $rewardBanner = $('#pos-loyalty-reward-banner');
    if (!$rewardBanner.length && $('#pos-customer-box').length) {
      $('#pos-customer-box').after('<div id="pos-loyalty-reward-banner" class="hidden"></div>');
      $rewardBanner = $('#pos-loyalty-reward-banner');
    }
    var eligibleRewards = getEligiblePosStampRewards(customer, state);
    if (customer && eligibleRewards.length > 0) {
      $rewardBanner.html(
        '<div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5 text-xs">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-bold text-emerald-700 dark:text-emerald-300 text-[11px]">🎁 Reward Loyalty Stamp Tersedia!</span>' +
            '<span class="badge badge-success text-[10px]">Auto-Include</span>' +
          '</div>' +
          eligibleRewards.map(function (rw) {
            return (
              '<label class="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-surface border border-border/70 cursor-pointer">' +
                '<div class="flex items-center gap-2 min-w-0">' +
                  '<input type="checkbox" class="pos-stamp-reward-cb rounded text-emerald-600" data-slot="' + rw.slot + '" data-reward="' + U.escapeHtml(rw.reward) + '" checked />' +
                  '<span class="text-[11px] font-semibold text-text truncate">Kotak #' + rw.slot + ': ' + U.escapeHtml(rw.reward) + '</span>' +
                '</div>' +
                '<span class="text-[10px] font-mono text-emerald-600 shrink-0">' + (rw.isFromTodayStamp ? 'Baru Dapat!' : 'Belum Diklaim') + '</span>' +
              '</label>'
            );
          }).join('') +
        '</div>'
      ).removeClass('hidden');
    } else if ($rewardBanner.length) {
      $rewardBanner.addClass('hidden').empty();
    }

    $('.pos-order-type-btn').each(function () {
      var active = $(this).data('type') === state.posOrderType;
      $(this).toggleClass('bg-primary text-white shadow-sm', active).toggleClass('text-muted hover:text-text', !active);
    });
    if (state.posOrderType === 'dine-in') {
      $('#pos-table-row').removeClass('hidden');
      $('#pos-table-input').val(state.posTableNumber);
    } else {
      $('#pos-table-row').addClass('hidden');
    }

    var cartHtml = cart.length === 0
      ? '<div class="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted">' +
          '<p class="font-semibold text-text text-sm">Keranjang Pesanan Kosong</p>' +
          '<p class="text-xs text-muted max-w-[200px] mt-1">Sentuh produk di sebelah kiri untuk menambahkan ke bill kasir</p>' +
        '</div>'
      : cart.map(function (item) {
          var itemTotal = item.product.price * item.quantity;
          return (
            '<div class="p-3 bg-surface border border-border rounded-xl flex items-start gap-2.5">' +
              '<img src="' + (item.product.image || Data.ASSET_IMAGES.skincareSerum) + '" alt="' + U.escapeHtml(item.product.name) + '" class="w-12 h-12 rounded-lg object-cover border border-border shrink-0" />' +
              '<div class="flex-1 min-w-0">' +
                '<div class="flex items-start justify-between gap-1">' +
                  '<h5 class="font-semibold text-xs text-text truncate max-w-[160px]">' + U.escapeHtml(item.product.name) + '</h5>' +
                  '<button type="button" class="pos-remove-item text-muted hover:text-rose-500 p-0.5 text-xs" data-id="' + item.product.id + '">✕</button>' +
                '</div>' +
                '<div class="text-[11px] text-muted tabular-nums mt-0.5">' + U.formatCurrency(item.product.price, symbol) + '</div>' +
                (item.notes ? '<div class="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded mt-1 truncate">📝 ' + U.escapeHtml(item.notes) + '</div>' : '') +
                '<div class="flex items-center justify-between mt-2 pt-1.5 border-t border-border">' +
                  '<div class="flex items-center gap-1 bg-surface-subtle border border-border rounded-lg p-0.5">' +
                    '<button type="button" class="pos-qty-btn w-5 h-5 flex items-center justify-center text-text hover:bg-surface rounded font-bold text-xs" data-id="' + item.product.id + '" data-action="minus">−</button>' +
                    '<span class="w-7 text-center font-bold text-xs tabular-nums text-text">' + item.quantity + '</span>' +
                    '<button type="button" class="pos-qty-btn w-5 h-5 flex items-center justify-center text-text hover:bg-surface rounded font-bold text-xs" data-id="' + item.product.id + '" data-action="plus">+</button>' +
                  '</div>' +
                  '<button type="button" class="pos-edit-note-btn text-[10px] text-primary hover:underline font-medium" data-id="' + item.product.id + '" data-note="' + U.escapeHtml(item.notes || '') + '">' + (item.notes ? 'Ubah Catatan' : '+ Catatan') + '</button>' +
                  '<div class="font-bold text-xs text-text tabular-nums">' + U.formatCurrency(itemTotal, symbol) + '</div>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
    $('#pos-cart-items').html(cartHtml);

    var subtotal = cart.reduce(function (sum, item) { return sum + item.product.price * item.quantity; }, 0);
    var promoDiscount = (subtotal * state.posDiscountPercent) / 100;
    var pointsDiscount = state.posPointsRedeemed * (state.loyaltyRules.pointValueInRupiah || 100);
    var totalDiscount = promoDiscount + pointsDiscount;
    var taxable = Math.max(0, subtotal - totalDiscount);
    var tax = Math.round(taxable * 0.11);
    var grandTotal = taxable + tax;
    var totalItemsCount = cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);

    $('#pos-add-discount-btn').text(totalDiscount > 0 ? 'Hemat ' + U.formatCurrency(totalDiscount, symbol) + ' ✏️' : '+ Diskon / Tukar Poin');
    $('#pos-totals-breakdown').html(
      '<div class="flex justify-between text-muted"><span>Subtotal (' + totalItemsCount + ' item)</span><span class="tabular-nums font-mono">' + U.formatCurrency(subtotal, symbol) + '</span></div>' +
      (totalDiscount > 0 ? '<div class="flex justify-between text-emerald-600 font-medium"><span>Potongan Promo / Poin</span><span class="tabular-nums font-mono">-' + U.formatCurrency(totalDiscount, symbol) + '</span></div>' : '') +
      '<div class="flex justify-between text-muted"><span>PPN / Pajak Resto (11%)</span><span class="tabular-nums font-mono">' + U.formatCurrency(tax, symbol) + '</span></div>'
    );
    $('#pos-grand-total').text(U.formatCurrency(grandTotal, symbol));
    $('#pos-points-earn-preview').text(
      customer ? '+' + Math.floor((grandTotal / 10000) * (customerTier ? customerTier.multiplier : 1)) + ' Poin didapat' : 'Login member untuk poin'
    );

    var disableBtns = cart.length === 0;
    $('#pos-hold-bill-btn, #pos-clear-cart-btn, #pos-checkout-btn').prop('disabled', disableBtns);
  }

  function openPosHeldOrdersModal() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var rows = state.heldOrders.length === 0
      ? '<div class="py-12 text-center text-muted"><p class="text-sm font-semibold">Tidak ada bill tersimpan</p><p class="text-xs text-muted mt-1">Gunakan tombol Hold di keranjang untuk menyimpan bill sementara.</p></div>'
      : state.heldOrders.map(function (h) {
          return (
            '<div class="p-3 bg-surface border border-border rounded-xl flex items-center justify-between gap-3">' +
              '<div>' +
                '<div class="flex items-center gap-2">' +
                  '<span class="font-bold text-xs text-text">' + U.escapeHtml(h.orderNumber) + '</span>' +
                  '<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-600">' + U.escapeHtml(h.tableNumber) + '</span>' +
                  '<span class="text-[10px] text-muted font-mono">' + U.escapeHtml(h.timestamp) + '</span>' +
                '</div>' +
                '<div class="text-xs text-muted mt-0.5">' + U.escapeHtml(h.customerName) + ' · ' + h.items.length + ' jenis item</div>' +
                '<div class="font-bold text-xs text-primary tabular-nums mt-1">' + U.formatCurrency(h.total, symbol) + '</div>' +
              '</div>' +
              '<div class="flex items-center gap-1.5">' +
                '<button type="button" class="pos-recall-held-btn btn btn-sm btn-primary text-xs px-3" data-id="' + h.id + '">Buka Bill</button>' +
                '<button type="button" class="pos-delete-held-btn btn btn-sm btn-secondary text-xs px-2 text-rose-500" data-id="' + h.id + '">✕</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

    U.openModal({
      title: 'Daftar Bill Tersimpan (Hold Bills)',
      size: 'md',
      bodyHtml: '<div id="pos-held-list" class="space-y-2">' + rows + '</div>'
    });

    $('#pos-held-list').on('click', '.pos-recall-held-btn', function () {
      Store.restoreHeldOrder($(this).data('id'));
      U.closeModal();
      hydratePOSDom();
      U.showToast({ title: 'Bill Dibuka', message: 'Item pesanan telah dimuat ke keranjang kasir.', type: 'info' });
    }).on('click', '.pos-delete-held-btn', function () {
      Store.deleteHeldOrder($(this).data('id'));
      openPosHeldOrdersModal();
    });
  }

  function openPosCustomerModal() {
    var state = Store.getState();
    var buildList = function (q) {
      return state.customers.filter(function (c) {
        var s = q.toLowerCase();
        return c.name.toLowerCase().indexOf(s) !== -1 || c.phone.toLowerCase().indexOf(s) !== -1 || c.email.toLowerCase().indexOf(s) !== -1;
      }).map(function (c) {
        var tier = state.loyaltyTiers.find(function (t) { return t.name === c.tier; });
        return (
          '<div class="p-3 bg-surface border border-border rounded-xl flex items-center justify-between gap-3 hover:border-primary/50">' +
            '<div class="flex items-center gap-2.5 min-w-0">' +
              '<img src="' + (c.avatar || Data.ASSET_IMAGES.adminAvatar) + '" alt="' + U.escapeHtml(c.name) + '" class="w-9 h-9 rounded-full object-cover border border-border shrink-0" />' +
              '<div class="truncate">' +
                '<div class="flex items-center gap-1.5"><span class="font-bold text-xs text-text truncate">' + U.escapeHtml(c.name) + '</span>' +
                '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold ' + (tier ? tier.badgeBg + ' ' + tier.badgeColor : '') + '">' + c.tier + '</span></div>' +
                '<div class="text-[11px] text-muted truncate">' + U.escapeHtml(c.phone) + ' · ' + c.loyaltyPoints + ' Poin Loyalty</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="pos-pick-cust-btn btn btn-sm btn-primary text-xs px-3 shrink-0" data-id="' + c.id + '">Pilih</button>' +
          '</div>'
        );
      }).join('');
    };

    U.openModal({
      title: 'Pilih Member / Pelanggan Loyalty',
      size: 'md',
      bodyHtml:
        '<div class="flex flex-wrap items-center gap-2 mb-3">' +
          '<input type="text" id="pos-cust-search-inp" placeholder="Cari nama, HP, atau email member..." class="form-input text-xs flex-1 min-w-[160px]" />' +
          '<button type="button" id="pos-toggle-add-member-btn" class="btn btn-primary text-xs px-3 whitespace-nowrap">+ Add Member</button>' +
          '<button type="button" id="pos-set-walkin-btn" class="btn btn-secondary text-xs px-3 whitespace-nowrap">Non-Member</button>' +
        '</div>' +
        '<form id="pos-add-member-form" class="hidden mb-3 p-3.5 rounded-xl bg-surface-subtle border border-border space-y-2.5 text-xs">' +
          '<div class="flex items-center justify-between">' +
            '<span class="font-bold text-text">Tambah Member Loyalty Baru</span>' +
            '<button type="button" id="pos-cancel-add-member-btn" class="text-[11px] text-muted hover:text-text">Batal</button>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
            '<div><label class="form-label text-[11px]">Nama Lengkap *</label><input type="text" id="pos-new-cust-name" class="form-input text-xs" placeholder="Contoh: Rina Wijaya" required /></div>' +
            '<div><label class="form-label text-[11px]">No HP / WhatsApp *</label><input type="text" id="pos-new-cust-phone" class="form-input text-xs" placeholder="Contoh: 081234567890" required /></div>' +
            '<div><label class="form-label text-[11px]">Email</label><input type="email" id="pos-new-cust-email" class="form-input text-xs" placeholder="nama@email.com" /></div>' +
            '<div><label class="form-label text-[11px]">Tanggal Lahir</label><input type="date" id="pos-new-cust-dob" class="form-input text-xs" /></div>' +
          '</div>' +
          '<div class="flex justify-end pt-1">' +
            '<button type="submit" id="pos-save-new-member-btn" class="btn btn-primary btn-sm text-xs">Simpan &amp; Pilih Member</button>' +
          '</div>' +
        '</form>' +
        '<div id="pos-cust-list-box" class="space-y-2 max-h-80 overflow-y-auto">' + buildList('') + '</div>'
    });

    $('#pos-toggle-add-member-btn').on('click', function () {
      $('#pos-add-member-form').toggleClass('hidden');
      if (!$('#pos-add-member-form').hasClass('hidden')) {
        $('#pos-new-cust-name').trigger('focus');
      }
    });

    $('#pos-cancel-add-member-btn').on('click', function () {
      $('#pos-add-member-form').addClass('hidden');
    });

    $('#pos-add-member-form').on('submit', function (e) {
      e.preventDefault();
      var name = String($('#pos-new-cust-name').val() || '').trim();
      var phone = String($('#pos-new-cust-phone').val() || '').trim();
      var email = String($('#pos-new-cust-email').val() || '').trim();
      var birthDate = String($('#pos-new-cust-dob').val() || '').trim();

      if (!name || !phone) {
        U.showToast({ title: 'Data Belum Lengkap', message: 'Nama dan No HP wajib diisi.', type: 'warning' });
        return;
      }

      var newCust = {
        id: 'cust-' + Date.now(),
        name: name,
        phone: phone,
        email: email,
        birthDate: birthDate,
        avatar: Data.ASSET_IMAGES.adminAvatar,
        tier: 'Bronze',
        loyaltyPoints: 0,
        stampsCount: 0,
        ordersCount: 0,
        totalSpending: 0,
        joinDate: new Date().toISOString().slice(0, 10),
        lastOrderDate: '',
        status: 'Active',
        address: '',
        notes: ''
      };

      var nextCustomers = [newCust].concat(Store.getState().customers || []);
      Store.setState({ customers: nextCustomers, posCustomer: newCust });
      syncCommerceToPhp('customer_save', {
        customerRef: newCust.id,
        name: newCust.name,
        email: newCust.email,
        phone: newCust.phone,
        birthDate: newCust.birthDate,
        tier: newCust.tier,
        loyaltyPoints: 0,
        stampsCount: 0,
        ordersCount: 0,
        totalSpending: 0,
        status: 'Active'
      }, { showErrorToast: true });

      U.closeModal();
      hydratePOSDom();
      U.showToast({ title: 'Member Ditambahkan', message: newCust.name + ' berhasil didaftarkan & dipilih.', type: 'success' });
    });

    $('#pos-set-walkin-btn').on('click', function () {
      Store.setPosCustomer(null);
      U.closeModal();
      hydratePOSDom();
      U.showToast({ title: 'Pelanggan Diatur', message: 'Transaksi diatur ke Pelanggan Umum.', type: 'info' });
    });

    $('#pos-cust-search-inp').on('input', function () {
      $('#pos-cust-list-box').html(buildList(String($(this).val() || '')));
    });

    $('#pos-cust-list-box').on('click', '.pos-pick-cust-btn', function () {
      var id = String($(this).attr('data-id') || '');
      var found = Store.getState().customers.find(function (c) { return String(c.id) === id; }) || null;
      Store.setPosCustomer(found);
      U.closeModal();
      hydratePOSDom();
      if (found) {
        U.showToast({ title: 'Member Terpilih', message: found.name + ' (' + found.tier + ') dihubungkan ke bill.', type: 'success' });
        openCustomerLoyaltyPopup(found.id);
      }
    });
  }

  function openPosDiscountModal() {
    var state = Store.getState();
    var customer = state.posCustomer;
    var pointVal = state.loyaltyRules.pointValueInRupiah || 100;
    var maxPts = customer ? customer.loyaltyPoints : 0;

    U.openModal({
      title: 'Diskon & Tukar Poin Loyalty',
      size: 'md',
      bodyHtml:
        '<div class="space-y-4">' +
          '<div>' +
            '<label class="form-label text-xs">Potongan Diskon Manual (%)</label>' +
            '<div class="flex items-center gap-2">' +
              '<input type="number" id="pos-disc-pct-inp" min="0" max="100" value="' + state.posDiscountPercent + '" class="form-input text-sm font-bold w-28" />' +
              '<span class="text-xs text-muted">% dari subtotal transaksi</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 mt-2">' +
              '<button type="button" class="pos-quick-disc-btn px-2.5 py-1 rounded-lg border border-border text-xs font-semibold bg-surface-subtle" data-val="5">5%</button>' +
              '<button type="button" class="pos-quick-disc-btn px-2.5 py-1 rounded-lg border border-border text-xs font-semibold bg-surface-subtle" data-val="10">10%</button>' +
              '<button type="button" class="pos-quick-disc-btn px-2.5 py-1 rounded-lg border border-border text-xs font-semibold bg-surface-subtle" data-val="15">15%</button>' +
              '<button type="button" class="pos-quick-disc-btn px-2.5 py-1 rounded-lg border border-border text-xs font-semibold bg-surface-subtle" data-val="20">20%</button>' +
            '</div>' +
          '</div>' +
          '<div class="pt-4 border-t border-border space-y-2">' +
            '<div class="flex items-center justify-between"><label class="form-label text-xs mb-0">Tukar Poin Loyalty</label><span class="text-[11px] text-muted">1 Poin = Rp ' + pointVal + '</span></div>' +
            (customer
              ? '<div class="p-3 rounded-xl bg-surface-subtle border border-border space-y-2">' +
                  '<div class="flex justify-between text-xs"><span>Poin Milik ' + U.escapeHtml(customer.name) + ':</span><span class="font-bold text-primary font-mono">' + customer.loyaltyPoints + ' Pts</span></div>' +
                  '<div class="flex items-center gap-2"><input type="number" id="pos-redeem-pts-inp" min="0" max="' + maxPts + '" value="' + state.posPointsRedeemed + '" class="form-input text-xs font-bold w-32" />' +
                  '<span id="pos-redeem-rp-prev" class="text-xs text-emerald-600 font-semibold">= Rp ' + (state.posPointsRedeemed * pointVal).toLocaleString('id-ID') + '</span></div>' +
                '</div>'
              : '<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">Pilih member terlebih dahulu pada tombol + Member.</div>') +
          '</div>' +
        '</div>',
      footerHtml: '<button type="button" id="pos-apply-disc-btn" class="btn btn-primary btn-sm">Terapkan ke Bill</button>'
    });

    $('.pos-quick-disc-btn').on('click', function () {
      $('#pos-disc-pct-inp').val($(this).data('val'));
    });
    $('#pos-redeem-pts-inp').on('input', function () {
      var pts = Number($(this).val()) || 0;
      $('#pos-redeem-rp-prev').text('= Rp ' + (pts * pointVal).toLocaleString('id-ID'));
    });
    $('#pos-apply-disc-btn').on('click', function () {
      Store.setPosDiscountPercent(Number($('#pos-disc-pct-inp').val()) || 0);
      Store.setPosPointsRedeemed(Math.min(maxPts, Number($('#pos-redeem-pts-inp').val()) || 0));
      U.closeModal();
      hydratePOSDom();
      U.showToast({ title: 'Diskon Diterapkan', message: 'Perhitungan bill diperbarui.', type: 'success' });
    });
  }

  function openPosThermalReceiptModal(order, pointsEarned, change, newStampSlot, unlockedMilestone) {
    var client = Store.getState().currentClient;
    var symbol = client.currencySymbol;
    var itemsRows = order.items.map(function (item) {
      return (
        '<div class="flex items-start justify-between text-xs py-1 border-b border-dashed border-slate-300">' +
          '<div class="flex-1 pr-2"><div class="font-bold text-slate-800">' + U.escapeHtml(item.name) + '</div>' +
          '<div class="text-[10px] text-slate-500">' + item.quantity + ' x ' + U.formatCurrency(item.price, symbol) + '</div></div>' +
          '<div class="font-mono font-bold text-slate-800 text-right shrink-0">' + U.formatCurrency(item.total, symbol) + '</div>' +
        '</div>'
      );
    }).join('');

    U.openModal({
      title: 'Struk Digital Transaksi',
      size: 'sm',
      bodyHtml:
        '<div class="bg-slate-100 dark:bg-slate-900 p-3 rounded-xl flex justify-center">' +
          '<div id="thermal-receipt-paper" class="w-full max-w-[300px] bg-white text-slate-900 font-mono p-4 rounded shadow-sm text-xs space-y-3 border border-slate-200">' +
            '<div class="text-center space-y-1 pb-2 border-b border-dashed border-slate-400">' +
              '<h2 class="text-sm font-black uppercase">' + U.escapeHtml(client.name) + '</h2>' +
              '<p class="text-[10px] text-slate-600">' + U.escapeHtml(client.tagline) + '</p>' +
            '</div>' +
            '<div class="text-[10px] space-y-0.5 text-slate-600 pb-2 border-b border-dashed border-slate-400">' +
              '<div class="flex justify-between"><span>No. Struk:</span><span class="font-bold text-slate-900">' + order.orderNumber + '</span></div>' +
              '<div class="flex justify-between"><span>Tanggal:</span><span>' + order.date + '</span></div>' +
              '<div class="flex justify-between"><span>Kasir:</span><span>' + U.escapeHtml(client.adminName) + '</span></div>' +
              '<div class="flex justify-between"><span>Pelanggan:</span><span class="font-bold">' + U.escapeHtml(order.customerName) + '</span></div>' +
              (pointsEarned > 0 ? '<div class="flex justify-between text-emerald-700 font-bold"><span>Poin Loyalty:</span><span>+' + pointsEarned + ' Pts</span></div>' : '') +
              (newStampSlot ? '<div class="flex justify-between text-indigo-700 font-bold"><span>Stamp V2:</span><span>Kotak #' + newStampSlot + '</span></div>' : '') +
            '</div>' +
            (unlockedMilestone
              ? '<div class="p-2 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold text-center">🎉 Hadiah Stamp #' + unlockedMilestone.slot + ': ' + U.escapeHtml(unlockedMilestone.reward) + '</div>'
              : '') +
            '<div>' + itemsRows + '</div>' +
            '<div class="text-[11px] space-y-1 pt-2 border-t border-dashed border-slate-400">' +
              '<div class="flex justify-between"><span>Subtotal:</span><span>' + U.formatCurrency(order.subtotal, symbol) + '</span></div>' +
              (order.discount > 0 ? '<div class="flex justify-between text-emerald-600"><span>Diskon:</span><span>-' + U.formatCurrency(order.discount, symbol) + '</span></div>' : '') +
              '<div class="flex justify-between"><span>PPN 11%:</span><span>' + U.formatCurrency(order.tax, symbol) + '</span></div>' +
              '<div class="flex justify-between font-black text-sm pt-1 border-t border-slate-800"><span>TOTAL:</span><span>' + U.formatCurrency(order.grandTotal, symbol) + '</span></div>' +
              '<div class="flex justify-between text-[10px] pt-1"><span>Bayar:</span><span class="font-bold uppercase">' + U.escapeHtml(order.paymentMethod) + '</span></div>' +
              (change > 0 ? '<div class="flex justify-between text-[10px] text-emerald-700 font-bold"><span>Kembalian:</span><span>' + U.formatCurrency(change, symbol) + '</span></div>' : '') +
            '</div>' +
            '<div class="text-center pt-2 border-t border-dashed border-slate-400"><p class="text-[9px] text-slate-500">Terima kasih atas kunjungan Anda.</p></div>' +
          '</div>' +
        '</div>',
      footerHtml:
        '<button type="button" id="pos-print-receipt-btn" class="btn btn-secondary btn-sm">🖨️ Cetak Struk</button>' +
        '<button type="button" class="btn btn-primary btn-sm modal-cancel-btn">✨ Transaksi Baru</button>'
    });

    $('#pos-print-receipt-btn').on('click', function () {
      window.print();
    });
  }

  var cachedMidtransConfig = null;

  function midtransApiUrl(action, params) {
    var qs = 'action=' + encodeURIComponent(action);
    if (params && typeof params === 'object') {
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null) {
          qs += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k]));
        }
      });
    }
    return U.resolveAppUrl('api/midtrans.php?' + qs);
  }

  function requestMidtransJson(action, opts) {
    opts = opts || {};
    var method = opts.method || 'GET';
    var url = midtransApiUrl(action, opts.params);
    return new Promise(function (resolve, reject) {
      $.ajax({
        url: url,
        method: method,
        contentType: opts.body ? 'application/json; charset=utf-8' : undefined,
        data: opts.body ? JSON.stringify(opts.body) : undefined,
        dataType: 'json',
        cache: false
      }).done(function (data) {
        resolve(data);
      }).fail(function (xhr, textStatus, errThrown) {
        if (xhr && xhr.responseJSON && typeof xhr.responseJSON === 'object') {
          resolve(xhr.responseJSON);
          return;
        }
        try {
          if (xhr && xhr.responseText) {
            resolve(JSON.parse(xhr.responseText));
            return;
          }
        } catch (e) {}
        reject(new Error(errThrown || textStatus || 'Gagal terhubung ke endpoint Midtrans PHP.'));
      });
    });
  }

  function fetchMidtransConfig() {
    return requestMidtransJson('config', { method: 'GET' }).then(function (cfg) {
      cachedMidtransConfig = cfg;
      return cfg;
    });
  }

  function loadMidtransSnapSdk(snapJsUrl, clientKey) {
    return new Promise(function (resolve, reject) {
      if (window.snap && document.getElementById('midtrans-snap-sdk')) {
        var existing = document.getElementById('midtrans-snap-sdk');
        if (existing.getAttribute('data-client-key') === clientKey && existing.src === snapJsUrl) {
          resolve(window.snap);
          return;
        }
        existing.parentNode.removeChild(existing);
      }
      var script = document.createElement('script');
      script.id = 'midtrans-snap-sdk';
      script.src = snapJsUrl;
      script.setAttribute('data-client-key', clientKey);
      script.onload = function () {
        if (window.snap) resolve(window.snap);
        else reject(new Error('Midtrans Snap SDK gagal dimuat.'));
      };
      script.onerror = function () {
        reject(new Error('Gagal mengunduh script Midtrans Snap.js.'));
      };
      document.head.appendChild(script);
    });
  }

  function checkMidtransOrderStatus(orderId) {
    return requestMidtransJson('status', { method: 'GET', params: { order_id: orderId } });
  }

  function isSafeMidtransUrl(urlStr) {
    return /^https:\/\/([a-z0-9-]+\.)*midtrans\.com\//i.test(String(urlStr || '').trim());
  }

  function openPosPaymentGatewayModal() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var subtotal = state.posCart.reduce(function (s, i) { return s + i.product.price * i.quantity; }, 0);
    var promoDiscount = (subtotal * state.posDiscountPercent) / 100;
    var pointsDiscount = state.posPointsRedeemed * (state.loyaltyRules.pointValueInRupiah || 100);
    var totalDiscount = promoDiscount + pointsDiscount;
    var taxable = Math.max(0, subtotal - totalDiscount);
    var grandTotal = taxable + Math.round(taxable * 0.11);
    posCashReceived = grandTotal;

    if (posSelectedPayment !== 'Midtrans Snap' && posSelectedPayment !== 'COD') {
      posSelectedPayment = 'Midtrans Snap';
    }

    var cashSuggestions = [grandTotal, Math.ceil(grandTotal / 50000) * 50000, Math.ceil(grandTotal / 100000) * 100000, 500000].filter(function (v, i, a) {
      return a.indexOf(v) === i && v >= grandTotal;
    });

    var methods = [
      { id: 'Midtrans Snap', label: '💳 Midtrans Snap (QRIS · VA · E-Wallet · Kartu)' },
      { id: 'COD', label: '💵 Tunai (Cash Drawer)' }
    ];

    var tabsHtml = methods.map(function (m) {
      var act = posSelectedPayment === m.id;
      return '<button type="button" class="pay-method-tab px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ' +
        (act ? 'bg-primary text-white border-primary shadow-sm' : 'bg-surface-subtle text-muted border-border') + '" data-method="' + m.id + '">' + m.label + '</button>';
    }).join('');

    var suggHtml = cashSuggestions.map(function (val, idx) {
      return '<button type="button" class="cash-suggestion-btn py-2 px-2 rounded-xl border border-border bg-surface-subtle hover:bg-surface text-text font-bold text-xs tabular-nums" data-val="' + val + '">' +
        (idx === 0 ? 'Uang Pas' : U.formatCurrency(val, symbol)) + '</button>';
    }).join('');

    var pendingOrderRef = 'POS-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
    var activeChannels = state.midtransEnabledPayments || ['qris', 'gopay', 'bca_va', 'credit_card'];
    var mtPollTimer = null;
    var mtCompleted = false;
    var currentSnapData = null;

    var stopMtPolling = function () {
      if (mtPollTimer) {
        clearInterval(mtPollTimer);
        mtPollTimer = null;
      }
    };

    U.openModal({
      title: 'Payment Gateway Terminal — Total: ' + U.formatCurrency(grandTotal, symbol),
      size: 'lg',
      onClose: stopMtPolling,
      bodyHtml:
        '<div class="space-y-4">' +
          '<div class="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-border">' + tabsHtml + '</div>' +
          '<div id="pay-panel-midtrans" class="' + (posSelectedPayment === 'Midtrans Snap' ? '' : 'hidden') + ' space-y-4">' +
            '<div id="pos-midtrans-conn-banner" class="p-3.5 rounded-xl border border-border bg-surface-subtle text-xs text-muted">' +
              'Memeriksa koneksi Midtrans API dari server...' +
            '</div>' +
            '<div class="p-4 rounded-xl border border-border bg-surface space-y-3">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div>' +
                  '<div class="text-[11px] text-muted">Order ID Midtrans</div>' +
                  '<div class="font-mono font-bold text-sm text-primary">' + pendingOrderRef + '</div>' +
                '</div>' +
                '<div class="text-right">' +
                  '<div class="text-[11px] text-muted">Total Tagihan</div>' +
                  '<div class="font-black text-lg text-text tabular-nums">' + U.formatCurrency(grandTotal, symbol) + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                activeChannels.slice(0, 8).map(function (ch) {
                  return '<span class="badge badge-neutral text-[10px] uppercase">' + U.escapeHtml(ch.replace(/_/g, ' ')) + '</span>';
                }).join('') +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2 pt-1">' +
                '<button type="button" id="btn-pos-midtrans-pay" class="btn btn-primary text-xs font-bold flex-1 py-2.5">' +
                  '🚀 Bayar Sekarang via Midtrans Snap' +
                '</button>' +
              '</div>' +
            '</div>' +
            '<div id="pos-midtrans-active-session" class="hidden p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 text-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div>' +
                  '<div class="font-bold text-text">Sesi Midtrans Snap Aktif</div>' +
                  '<div class="text-[11px] text-muted">Order ID: <span id="pos-mt-sess-id" class="font-mono font-bold text-primary"></span></div>' +
                '</div>' +
                '<span id="pos-mt-sess-status" class="badge badge-warning">Menunggu Pembayaran</span>' +
              '</div>' +
              '<div id="pos-mt-channels-diagnostic"></div>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<button type="button" id="btn-pos-mt-reopen-snap" class="btn btn-primary btn-sm text-xs">Buka Popup Snap Lagi</button>' +
                '<button type="button" id="btn-pos-mt-embed-toggle" class="btn btn-secondary btn-sm text-xs">Tampilkan di Halaman Ini</button>' +
                '<a id="btn-pos-mt-open-tab" href="#" target="_blank" rel="noopener noreferrer" class="hidden btn btn-secondary btn-sm text-xs">Buka Tab Baru ↗</a>' +
                '<button type="button" id="btn-pos-mt-check-status" class="btn btn-secondary btn-sm text-xs">🔄 Cek Status Pembayaran</button>' +
              '</div>' +
              '<div id="pos-mt-embed-frame-wrap" class="hidden rounded-xl overflow-hidden border border-border bg-white">' +
                '<iframe id="pos-mt-embed-iframe" title="Midtrans Snap Checkout" class="w-full h-[460px] border-0"></iframe>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="pay-panel-cash" class="' + (posSelectedPayment === 'COD' ? '' : 'hidden') + ' space-y-4 max-w-md mx-auto">' +
            '<div><label class="form-label text-xs">Uang Diterima</label><input type="number" id="cash-rec-inp" value="' + posCashReceived + '" class="form-input text-lg font-bold tabular-nums" /></div>' +
            '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + suggHtml + '</div>' +
            '<div class="p-3 rounded-xl bg-surface-subtle border border-border flex justify-between items-center"><span class="text-xs text-muted">Kembalian</span><span id="cash-change-lbl" class="text-lg font-black text-emerald-600 tabular-nums">Rp 0</span></div>' +
          '</div>' +
        '</div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Kembali ke Keranjang</button>' +
        (posSelectedPayment === 'COD'
          ? '<button type="button" id="pos-confirm-pay-btn" class="btn btn-primary btn-sm font-bold">Selesaikan Tunai &amp; Cetak Struk →</button>'
          : '<button type="button" id="pos-save-pending-mt-btn" class="hidden btn btn-secondary btn-sm text-xs">Simpan sebagai Menunggu Bayar</button>')
    });

    var completeCheckout = function (methodLabel, paidAmt, options) {
      if (mtCompleted) return;
      mtCompleted = true;
      stopMtPolling();
      var includedRewards = [];
      var claimedSlots = [];
      $('.pos-stamp-reward-cb:checked').each(function () {
        var sl = Number($(this).data('slot'));
        var rw = String($(this).data('reward') || '');
        if (sl > 0 && rw) {
          includedRewards.push({ slot: sl, reward: rw });
          claimedSlots.push(sl);
        }
      });
      var checkoutOpts = Object.assign({}, options || {}, {
        includedRewards: includedRewards,
        claimedSlots: claimedSlots
      });
      var res = Store.checkoutPos(methodLabel, paidAmt, checkoutOpts);
      var stNow = Store.getState();
      var custNow = stNow.posCustomer;
      syncPosToPhp('pos_checkout', {
        orderRef: res.newOrder.id,
        orderNumber: res.newOrder.orderNumber,
        customerRef: custNow ? custNow.id : null,
        customerName: res.newOrder.customerName,
        customerEmail: res.newOrder.customerEmail || '',
        customerPhone: res.newOrder.customerPhone || '',
        orderType: stNow.posOrderType || 'dine-in',
        tableNumber: stNow.posTableNumber || '',
        paymentMethod: res.newOrder.paymentMethod,
        paymentStatus: res.newOrder.paymentStatus,
        status: res.newOrder.status,
        subtotal: res.newOrder.subtotal,
        discount: res.newOrder.discount,
        tax: res.newOrder.tax,
        grandTotal: res.newOrder.grandTotal,
        cashReceived: paidAmt,
        changeAmount: res.change || 0,
        pointsEarned: res.pointsEarned || 0,
        pointsRedeemed: stNow.posPointsRedeemed || 0,
        stampSlot: res.newStampSlot || 0,
        claimedSlots: res.newOrder.paymentStatus === 'Paid' ? claimedSlots : [],
        items: res.newOrder.items || []
      });
      U.closeModal();
      hydratePOSDom();
      var isPaid = !options || options.paymentStatus !== 'Unpaid';
      var stampText = res.newStampSlot ? ' · Stamp #' + res.newStampSlot + ' tercatat!' : '';
      var giftText = res.unlockedMilestone ? ' Hadiah: ' + res.unlockedMilestone.reward : '';
      U.showToast({
        title: isPaid ? 'Pembayaran Sukses!' : 'Menunggu Pembayaran Midtrans',
        message: 'Order #' + res.newOrder.orderNumber + (isPaid ? ' lunas. +' + res.pointsEarned + ' Poin' + stampText + giftText : ' disimpan (status Pending).'),
        type: isPaid ? 'success' : 'info',
        duration: 4500
      });
      if (isPaid) {
        openPosThermalReceiptModal(res.newOrder, res.pointsEarned, res.change, res.newStampSlot, res.unlockedMilestone);
      }
    };

    var refreshPosMidtransBanner = function () {
      var $banner = $('#pos-midtrans-conn-banner');
      if (!$banner.length) return Promise.resolve(null);
      $banner.html('Memeriksa koneksi Midtrans API dari server...');
      return fetchMidtransConfig().then(function (cfg) {
        if (!$banner.length) return cfg;
        if (cfg.configured) {
          $banner.html(
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex items-center gap-2">' +
                '<span class="badge badge-success">Midtrans Snap Siap</span>' +
                '<span class="font-semibold text-text">Mode: ' + U.escapeHtml(cfg.modeLabel) + '</span>' +
              '</div>' +
              '<span class="text-[11px] text-emerald-600 font-medium">Token dibuat aman via server</span>' +
            '</div>'
          );
        } else {
          var issueNote = cfg.keyLooksLikeLabel
            ? 'Nilai Server Key masih berupa nama/ID key (<code>...-DEFAULT-PAYMENT-CLIENT</code>). Masukkan token <code>Mid-server-...</code> atau <code>SB-Mid-server-...</code>.'
            : 'Kunci Midtrans PHP belum diatur di <code>backend/midtrans_config.php</code> atau menu <b>Settings → Payment Gateway</b>.';
          $banner.html(
            '<div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 space-y-2">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<span class="font-bold">Konfigurasi Midtrans PHP Belum Aktif</span>' +
                '<button type="button" id="btn-pos-mt-recheck-cfg" class="btn btn-secondary btn-sm text-[10px] px-2 py-1">🔄 Cek Ulang</button>' +
              '</div>' +
              '<div class="text-[11px] leading-relaxed">' + issueNote + ' Atur <b>Server Key</b> &amp; <b>Client Key</b> melalui menu <b>Settings → Payment Gateway</b> atau file <code>backend/midtrans_config.php</code>. Untuk pembayaran tunai, pilih tab <b>Tunai</b>.</div>' +
            '</div>'
          );
          $('#btn-pos-mt-recheck-cfg').off('click').on('click', refreshPosMidtransBanner);
        }
        return cfg;
      }).catch(function () {
        if ($banner.length) {
          $banner.html('<span class="text-rose-500">Gagal memeriksa endpoint <code>api/midtrans.php?action=config</code>.</span>');
        }
        return null;
      });
    };

    refreshPosMidtransBanner();

    var ensureEmbedIframeLoaded = function () {
      if (!currentSnapData || !isSafeMidtransUrl(currentSnapData.redirectUrl)) return;
      var $iframe = $('#pos-mt-embed-iframe');
      if ($iframe.attr('src') !== currentSnapData.redirectUrl) {
        $iframe.attr('src', currentSnapData.redirectUrl);
      }
    };

    var startMtAutoPolling = function (snapRes) {
      stopMtPolling();
      mtPollTimer = setInterval(function () {
        if (mtCompleted || !$('#pos-midtrans-active-session').length) {
          stopMtPolling();
          return;
        }
        checkMidtransOrderStatus(snapRes.orderId).then(function (st) {
          if (!st || !st.ok || mtCompleted) return;
          if (st.isPaid) {
            var payMethod = 'Midtrans (' + String(st.paymentType || 'SNAP').toUpperCase().replace(/_/g, ' ') + ')';
            completeCheckout(payMethod, grandTotal, {
              orderNumber: snapRes.orderId,
              paymentStatus: 'Paid',
              status: 'Completed',
              midtransMeta: {
                orderId: snapRes.orderId,
                snapToken: snapRes.token,
                redirectUrl: snapRes.redirectUrl,
                transactionId: st.transactionId || '',
                paymentType: st.paymentType || '',
                transactionStatus: st.transactionStatus
              }
            });
          } else if (st.isFailed) {
            stopMtPolling();
            $('#pos-mt-sess-status').text('Status: ' + st.transactionStatus).removeClass('badge-warning').addClass('badge-danger');
          }
        }).catch(function () {});
      }, 5000);
    };

    var launchSnapPopup = function (snapRes, cfg) {
      $('#pos-midtrans-active-session').removeClass('hidden');
      $('#pos-mt-sess-id').text(snapRes.orderId);
      $('#pos-save-pending-mt-btn').removeClass('hidden');

      var $diag = $('#pos-mt-channels-diagnostic');
      if (Array.isArray(snapRes.activeChannels) && snapRes.activeChannels.length === 0) {
        $diag.html(
          '<div class="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed space-y-1">' +
            '<div class="font-bold">⚠️ Belum Ada Metode Pembayaran Aktif di Akun Midtrans Anda (' + U.escapeHtml(snapRes.modeLabel || cfg.modeLabel) + ')</div>' +
            '<div>Merchant <b>' + U.escapeHtml(snapRes.merchantName || snapRes.merchantId || '-') + '</b> mengembalikan daftar channel kosong (<code>enabled_payments: []</code>), sehingga QRIS / Virtual Account belum tampil di halaman Snap.</div>' +
            '<div>• <b>Untuk testing sekarang:</b> ubah Midtrans Dashboard ke mode <b>Sandbox</b>, lalu pakai Server Key <code>SB-Mid-server-...</code> &amp; Client Key <code>SB-Mid-client-...</code>.<br/>• <b>Untuk Live Production:</b> selesaikan verifikasi &amp; aktifkan QRIS / VA di <b>Midtrans Dashboard → Settings → Snap Preferences / Payment Channels</b>.</div>' +
          '</div>'
        );
      } else if (Array.isArray(snapRes.activeChannels) && snapRes.activeChannels.length > 0) {
        $diag.html(
          '<div class="flex flex-wrap items-center gap-1 text-[10px]">' +
            '<span class="text-muted font-semibold mr-1">Channel aktif dari Midtrans:</span>' +
            snapRes.activeChannels.map(function (ch) {
              return '<span class="badge badge-success text-[10px] uppercase">' + U.escapeHtml(String(ch).replace(/_/g, ' ')) + '</span>';
            }).join('') +
          '</div>'
        );
      } else {
        $diag.empty();
      }

      if (isSafeMidtransUrl(snapRes.redirectUrl)) {
        $('#btn-pos-mt-open-tab').attr('href', snapRes.redirectUrl).removeClass('hidden');
      } else {
        $('#btn-pos-mt-open-tab').attr('href', '#').addClass('hidden');
      }

      startMtAutoPolling(snapRes);

      loadMidtransSnapSdk(cfg.snapJsUrl, cfg.clientKey)
        .then(function (snap) {
          snap.pay(snapRes.token, {
            onSuccess: function (result) {
              var payMethod = 'Midtrans (' + String(result.payment_type || 'SNAP').toUpperCase().replace(/_/g, ' ') + ')';
              completeCheckout(payMethod, grandTotal, {
                orderNumber: snapRes.orderId,
                paymentStatus: 'Paid',
                status: 'Completed',
                midtransMeta: {
                  orderId: snapRes.orderId,
                  snapToken: snapRes.token,
                  redirectUrl: snapRes.redirectUrl,
                  transactionId: result.transaction_id || '',
                  paymentType: result.payment_type || '',
                  transactionStatus: result.transaction_status || 'settlement'
                }
              });
            },
            onPending: function (result) {
              $('#pos-mt-sess-status').text('Pending (' + (result.payment_type || 'Menunggu') + ')').removeClass('badge-warning').addClass('badge-info');
              U.showToast({
                title: 'Menunggu Pembayaran Pelanggan',
                message: 'Status akan dicek otomatis atau klik Cek Status Pembayaran setelah pelanggan membayar.',
                type: 'info'
              });
            },
            onError: function (result) {
              $('#pos-mt-sess-status').text('Gagal / Error').removeClass('badge-warning').addClass('badge-danger');
              U.showToast({
                title: 'Pembayaran Midtrans Gagal',
                message: (result && result.status_message) || 'Transaksi ditolak atau dibatalkan.',
                type: 'danger'
              });
            },
            onClose: function () {
              U.showToast({
                title: 'Popup Snap Ditutup',
                message: 'Anda dapat membuka popup lagi, buka di tab baru, atau cek status transaksi.',
                type: 'info',
                duration: 2500
              });
            }
          });
        })
        .catch(function (err) {
          ensureEmbedIframeLoaded();
          $('#pos-mt-embed-frame-wrap').removeClass('hidden');
          U.showToast({
            title: 'Popup Snap Dialihkan ke Embed',
            message: err.message + ' Gunakan halaman Snap di bawah atau tombol Buka Tab Baru.',
            type: 'warning'
          });
        });
    };

    $('#btn-pos-midtrans-pay').off('click').on('click', function () {
      var $btn = $(this);
      if (grandTotal <= 0) {
        U.showToast({ title: 'Keranjang Kosong', message: 'Tambahkan produk terlebih dahulu.', type: 'warning' });
        return;
      }
      $btn.prop('disabled', true).text('Menghubungkan ke Midtrans...');

      fetchMidtransConfig().then(function (cfg) {
        if (!cfg || !cfg.configured) {
          $btn.prop('disabled', false).text('🚀 Bayar Sekarang via Midtrans Snap');
          refreshPosMidtransBanner();
          U.showToast({
            title: 'Konfigurasi Midtrans Diperlukan',
            message: 'Atur Server Key & Client Key Midtrans di menu Settings → Payment Gateway.',
            type: 'warning'
          });
          return;
        }

        var itemsPayload = state.posCart.map(function (c) {
          return {
            id: c.product.sku || c.product.id,
            name: c.product.name,
            price: c.product.price,
            quantity: c.quantity
          };
        });

        requestMidtransJson('snap', {
          method: 'POST',
          body: {
            orderId: pendingOrderRef,
            grossAmount: grandTotal,
            items: itemsPayload,
            enabledPayments: activeChannels,
            customer: state.posCustomer ? {
              name: state.posCustomer.name,
              email: state.posCustomer.email,
              phone: state.posCustomer.phone
            } : { name: 'Walk-in Customer' }
          }
        })
          .then(function (snapRes) {
            $btn.prop('disabled', false).text('🚀 Bayar Sekarang via Midtrans Snap');
            if (!snapRes.ok || !snapRes.token) {
              U.showToast({ title: 'Midtrans Error', message: snapRes.error || 'Gagal membuat transaksi Snap.', type: 'danger', duration: 5000 });
              return;
            }
            currentSnapData = snapRes;
            launchSnapPopup(snapRes, cfg);
          })
          .catch(function (err) {
            $btn.prop('disabled', false).text('🚀 Bayar Sekarang via Midtrans Snap');
            U.showToast({ title: 'Network Error', message: err.message, type: 'danger' });
          });
      }).catch(function (err) {
        $btn.prop('disabled', false).text('🚀 Bayar Sekarang via Midtrans Snap');
        U.showToast({ title: 'Server Error', message: err.message, type: 'danger' });
      });
    });

    $('#btn-pos-mt-reopen-snap').off('click').on('click', function () {
      if (currentSnapData && cachedMidtransConfig) {
        launchSnapPopup(currentSnapData, cachedMidtransConfig);
      }
    });

    $('#btn-pos-mt-embed-toggle').off('click').on('click', function () {
      ensureEmbedIframeLoaded();
      $('#pos-mt-embed-frame-wrap').toggleClass('hidden');
    });

    $('#btn-pos-mt-check-status').off('click').on('click', function () {
      if (!currentSnapData) return;
      var $chkBtn = $(this).prop('disabled', true).text('Mengecek...');
      checkMidtransOrderStatus(currentSnapData.orderId)
        .then(function (st) {
          $chkBtn.prop('disabled', false).text('🔄 Cek Status Pembayaran');
          if (!st.ok) {
            U.showToast({ title: 'Status Midtrans', message: st.error || 'Belum ada status.', type: 'warning' });
            return;
          }
          if (st.isPaid) {
            var payMethod = 'Midtrans (' + String(st.paymentType || 'SNAP').toUpperCase().replace(/_/g, ' ') + ')';
            completeCheckout(payMethod, grandTotal, {
              orderNumber: currentSnapData.orderId,
              paymentStatus: 'Paid',
              status: 'Completed',
              midtransMeta: {
                orderId: currentSnapData.orderId,
                snapToken: currentSnapData.token,
                redirectUrl: currentSnapData.redirectUrl,
                transactionId: st.transactionId || '',
                paymentType: st.paymentType || '',
                transactionStatus: st.transactionStatus
              }
            });
          } else {
            $('#pos-mt-sess-status').text('Status: ' + st.transactionStatus);
            U.showToast({ title: 'Status: ' + st.transactionStatus, message: 'Pelanggan belum menyelesaikan pembayaran.', type: 'info' });
          }
        })
        .catch(function () {
          $chkBtn.prop('disabled', false).text('🔄 Cek Status Pembayaran');
        });
    });

    $('#pos-save-pending-mt-btn').off('click').on('click', function () {
      if (!currentSnapData) return;
      completeCheckout('Midtrans (Pending)', 0, {
        orderNumber: currentSnapData.orderId,
        paymentStatus: 'Unpaid',
        status: 'Pending',
        midtransMeta: {
          orderId: currentSnapData.orderId,
          snapToken: currentSnapData.token,
          redirectUrl: currentSnapData.redirectUrl,
          transactionStatus: 'pending'
        }
      });
    });

    $('.pay-method-tab').on('click', function () {
      stopMtPolling();
      posSelectedPayment = $(this).data('method');
      openPosPaymentGatewayModal();
    });
    $('.cash-suggestion-btn').on('click', function () {
      posCashReceived = Number($(this).data('val'));
      $('#cash-rec-inp').val(posCashReceived);
      $('#cash-change-lbl').text(U.formatCurrency(Math.max(0, posCashReceived - grandTotal), symbol));
    });
    $('#cash-rec-inp').on('input', function () {
      posCashReceived = Number($(this).val()) || 0;
      $('#cash-change-lbl').text(U.formatCurrency(Math.max(0, posCashReceived - grandTotal), symbol));
    });
    $('#pos-confirm-pay-btn').on('click', function () {
      if (posSelectedPayment === 'COD' && posCashReceived < grandTotal) {
        U.showToast({ title: 'Pembayaran Kurang', message: 'Uang tunai kurang dari total tagihan.', type: 'danger' });
        return;
      }
      completeCheckout('Tunai (Cash)', posCashReceived >= grandTotal ? posCashReceived : grandTotal, { paymentStatus: 'Paid' });
    });
  }

  global.AuraViews.handlers.pos = function () {
    hydratePOSDom();
    bootstrapPosFromPhp();

    if (posClockTimer) clearInterval(posClockTimer);
    var updateClock = function () {
      var $c = $('#pos-live-clock');
      if ($c.length) $c.text(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateClock();
    posClockTimer = setInterval(updateClock, 1000);

    $('#pos-exit-to-admin-btn').off('click').on('click', function () {
      Store.togglePosFullscreen(false);
      Store.navigate('dashboard');
    });
    $('#pos-toggle-fullscreen-btn').off('click').on('click', function () {
      Store.togglePosFullscreen();
    });
    $('#pos-search-input').off('input').on('input', function () {
      posSearchQuery = String($(this).val() || '');
      hydratePOSDom();
    });
    $('#pos-clear-search-btn').off('click').on('click', function () {
      posSearchQuery = '';
      $('#pos-search-input').val('');
      hydratePOSDom();
    });
    $('#pos-category-pills').off('click').on('click', '.pos-category-pill', function () {
      posActiveCategory = $(this).data('category') || 'All';
      hydratePOSDom();
    });
    $('#pos-product-grid').off('click').on('click', '.pos-product-card', function () {
      var prodId = String($(this).data('product-id'));
      var prod = Store.getState().products.find(function (p) { return String(p.id) === prodId; });
      if (prod) {
        Store.addToCart(prod, 1);
        U.showToast({ title: 'Ditambahkan', message: prod.name + ' masuk keranjang.', type: 'success', duration: 1500 });
      }
    });
    $('#pos-cart-items').off('click')
      .on('click', '.pos-qty-btn', function () {
        var id = String($(this).attr('data-id') || '');
        var act = String($(this).attr('data-action') || '');
        var item = Store.getState().posCart.find(function (i) { return String(i.product.id) === id; });
        if (item) {
          Store.updateCartItemQty(id, act === 'plus' ? item.quantity + 1 : item.quantity - 1);
          hydratePOSDom();
        }
      })
      .on('click', '.pos-remove-item', function () {
        var id = String($(this).attr('data-id') || '');
        Store.removeCartItem(id);
        hydratePOSDom();
      })
      .on('click', '.pos-edit-note-btn', function () {
        var pid = String($(this).attr('data-id') || '');
        var item = Store.getState().posCart.find(function (i) { return String(i.product.id) === pid; });
        var note = (item && item.notes) || $(this).attr('data-note') || '';
        U.openModal({
          title: 'Catatan Khusus Pesanan',
          size: 'sm',
          bodyHtml: '<textarea id="pos-item-note-inp" rows="3" class="form-textarea text-xs" placeholder="Contoh: Less ice, extra bubble wrap...">' + U.escapeHtml(note) + '</textarea>',
          footerHtml: '<button type="button" id="pos-save-note-btn" class="btn btn-primary btn-sm">Simpan Catatan</button>'
        });
        $('#pos-save-note-btn').on('click', function () {
          Store.updateCartItemNotes(pid, String($('#pos-item-note-inp').val() || ''));
          U.closeModal();
          hydratePOSDom();
        });
      });

    $('.pos-order-type-btn').off('click').on('click', function () {
      Store.setPosOrderType($(this).data('type'));
    });
    $('#pos-table-input').off('change').on('change', function () {
      Store.setPosTableNumber(String($(this).val() || ''));
    });
    $('#pos-clear-cart-btn').off('click').on('click', function () {
      U.confirmAction({
        title: 'Kosongkan Keranjang?',
        message: 'Yakin ingin membatalkan semua item dalam keranjang kasir ini?',
        confirmText: 'Ya, Kosongkan',
        isDanger: true,
        onConfirm: function () { Store.clearCart(); }
      });
    });
    $('#pos-hold-bill-btn').off('click').on('click', function () {
      var ref = Store.holdCurrentOrder(String($('#pos-table-input').val() || ''));
      if (ref) U.showToast({ title: 'Bill Tersimpan', message: 'Disimpan dengan kode ' + ref, type: 'success' });
    });
    $('#pos-open-held-btn').off('click').on('click', openPosHeldOrdersModal);
    $('#pos-select-customer-btn').off('click').on('click', openPosCustomerModal);
    $('#pos-view-loyalty-card-btn').off('click').on('click', function () {
      var activeCust = Store.getState().posCustomer;
      if (activeCust) openCustomerLoyaltyPopup(activeCust.id);
    });
    $('#pos-add-discount-btn').off('click').on('click', openPosDiscountModal);
    $('#pos-checkout-btn').off('click').on('click', openPosPaymentGatewayModal);
    var findProductByScannedCode = function (rawCode) {
      var candidates = typeof U.extractSkuCandidates === 'function'
        ? U.extractSkuCandidates(rawCode)
        : [String(rawCode || '').trim()];
      if (!candidates.length) return null;
      var prods = Store.getState().products || [];
      for (var i = 0; i < candidates.length; i++) {
        var norm = String(candidates[i] || '').trim().toLowerCase();
        if (!norm) continue;
        var hit = prods.find(function (p) {
          return String(p.sku || '').toLowerCase() === norm || String(p.id || '').toLowerCase() === norm;
        });
        if (hit) return hit;
      }
      return null;
    };

    var parseQrOrderPayload = function (rawCode) {
      var raw = String(rawCode || '').trim();
      if (!raw) return { orderCode: '', inlineOrder: null };

      if (raw.charAt(0) === '{') {
        try {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && (parsed.orderNumber || parsed.order_number || parsed.orderRef || Array.isArray(parsed.items))) {
            return {
              orderCode: String(parsed.orderNumber || parsed.order_number || parsed.orderRef || ''),
              inlineOrder: Array.isArray(parsed.items) ? {
                id: String(parsed.orderRef || parsed.orderNumber || ('ORD-' + Date.now())),
                orderNumber: String(parsed.orderNumber || parsed.order_number || ('ORD-' + Date.now())),
                customerName: String(parsed.customerName || parsed.customer_name || 'Walk-in Customer'),
                customerPhone: String(parsed.customerPhone || ''),
                paymentStatus: String(parsed.paymentStatus || 'Unpaid'),
                paymentMethod: String(parsed.paymentMethod || 'Tunai (Cash)'),
                tableNumber: String(parsed.tableNumber || ''),
                items: parsed.items
              } : null
            };
          }
        } catch (e) {}
      }

      var prefixMatch = raw.match(/^(?:order|ord|trx)\s*[:=#]\s*(.+)$/i);
      if (prefixMatch && prefixMatch[1]) {
        return { orderCode: prefixMatch[1].trim(), inlineOrder: null };
      }

      if (/^(https?:\/\/|\/|#)/i.test(raw) || raw.indexOf('?') !== -1) {
        try {
          var uObj = new URL(raw, 'https://auramaster.local');
          var qp = uObj.searchParams.get('order_number') || uObj.searchParams.get('order') || uObj.searchParams.get('order_id');
          if (qp) return { orderCode: qp.trim(), inlineOrder: null };
        } catch (e) {}
      }

      if (/^(ORD|POS|TRX)-/i.test(raw)) {
        return { orderCode: raw, inlineOrder: null };
      }

      return { orderCode: '', inlineOrder: null };
    };

    var loadOrderToPosCart = function (order) {
      if (!order) return;
      var prods = Store.getState().products || [];
      var items = Array.isArray(order.items) ? order.items : [];
      var newCart = [];

      items.forEach(function (it, idx) {
        var pid = String(it.productId || it.id || '');
        var sku = String(it.sku || '').toLowerCase();
        var pname = String(it.name || it.productName || 'Produk').toLowerCase();
        var catalogProd = prods.find(function (p) {
          return (pid && String(p.id) === pid) ||
            (sku && String(p.sku || '').toLowerCase() === sku) ||
            (pname && String(p.name || '').toLowerCase() === pname);
        });
        var prodObj = catalogProd || {
          id: pid || ('qr-item-' + idx + '-' + Date.now()),
          sku: it.sku || ('QR-' + (idx + 1)),
          name: it.name || it.productName || 'Produk Order',
          category: 'Order QR',
          price: Number(it.price) || 0,
          stock: 99,
          image: Data.ASSET_IMAGES.skincareSerum
        };
        newCart.push({
          product: prodObj,
          quantity: Math.max(1, Number(it.quantity) || 1),
          notes: String(it.notes || '')
        });
      });

      var matchedCust = null;
      var custs = Store.getState().customers || [];
      if (order.customerRef) {
        matchedCust = custs.find(function (c) { return String(c.id) === String(order.customerRef); }) || null;
      }
      if (!matchedCust && order.customerName && order.customerName !== 'Walk-in Customer' && order.customerName !== 'Pelanggan Umum') {
        matchedCust = custs.find(function (c) {
          return String(c.name || '').toLowerCase() === String(order.customerName || '').toLowerCase() ||
            (order.customerPhone && String(c.phone || '') === String(order.customerPhone));
        }) || null;
      }

      var updates = { posCart: newCart };
      if (matchedCust) updates.posCustomer = matchedCust;
      if (order.tableNumber) updates.posTableNumber = order.tableNumber;
      Store.setState(updates);
      hydratePOSDom();
      U.showToast({
        title: 'Order QR Dimuat',
        message: (order.orderNumber || 'Order') + ' (' + newCart.length + ' item) siap dibayar di kasir.',
        type: 'success',
        duration: 3000
      });
    };

    var lookupOrderByCode = function (rawCode) {
      var parsed = parseQrOrderPayload(rawCode);
      if (parsed.inlineOrder) {
        return Promise.resolve(parsed.inlineOrder);
      }
      var codeToFind = parsed.orderCode || String(rawCode || '').trim();
      if (!codeToFind) return Promise.resolve(null);

      var state = Store.getState();
      var localOrder = (state.orders || []).find(function (o) {
        return String(o.orderNumber || '').toLowerCase() === codeToFind.toLowerCase() ||
          String(o.id || '').toLowerCase() === codeToFind.toLowerCase();
      });
      if (localOrder) return Promise.resolve(localOrder);

      var url = U.resolveAppUrl('backend/pos-actions.php?action=get_order&code=' + encodeURIComponent(codeToFind));
      return new Promise(function (resolve) {
        $.ajax({ url: url, method: 'GET', dataType: 'json', cache: false })
          .done(function (res) { resolve(res && res.success && res.order ? res.order : null); })
          .fail(function () { resolve(null); });
      });
    };

    $('#pos-search-input').off('keydown.possku').on('keydown.possku', function (e) {
      if (e.key !== 'Enter') return;
      var q = String($(this).val() || '').trim();
      if (!q) return;
      var matched = findProductByScannedCode(q);
      if (matched) {
        e.preventDefault();
        U.playScannerBeep();
        Store.addToCart(matched, 1);
        $(this).val('');
        posSearchQuery = '';
        hydratePOSDom();
        U.showToast({ title: 'SKU / QR Ditambahkan', message: matched.sku + ' - ' + matched.name, type: 'success', duration: 1500 });
        return;
      }
      var parsedOrder = parseQrOrderPayload(q);
      if (parsedOrder.orderCode || parsedOrder.inlineOrder) {
        e.preventDefault();
        lookupOrderByCode(q).then(function (ord) {
          if (ord) {
            U.playScannerBeep();
            loadOrderToPosCart(ord);
            $('#pos-search-input').val('');
            posSearchQuery = '';
          }
        });
      }
    });

    function openPosCameraScannerModal() {
      var camCtrl = null;

      var renderOrderFoundFeedback = function ($fb, ord) {
        var symbol = Store.getState().currentClient.currencySymbol || 'Rp';
        var itemsList = Array.isArray(ord.items) ? ord.items : [];
        var totalOrd = Number(ord.grandTotal) || itemsList.reduce(function (s, i) { return s + ((Number(i.price) || 0) * (Number(i.quantity) || 1)); }, 0);
        var itemsHtml = itemsList.map(function (it) {
          return '<div class="flex justify-between gap-2 text-[11px] py-0.5 border-b border-border/50 last:border-0">' +
            '<span class="truncate">' + U.escapeHtml(it.name || it.productName || 'Item') + ' <strong class="font-mono">x' + (it.quantity || 1) + '</strong></span>' +
            '<span class="font-mono shrink-0">' + U.formatCurrency((Number(it.price) || 0) * (Number(it.quantity) || 1), symbol) + '</span>' +
          '</div>';
        }).join('');

        $fb.html(
          '<div class="p-3 rounded-xl bg-primary/5 border border-primary/30 space-y-2">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<div>' +
                '<div class="font-bold text-xs text-primary">QR Order Ditemukan: ' + U.escapeHtml(ord.orderNumber || ord.id) + '</div>' +
                '<div class="text-[11px] text-muted">Pelanggan: <strong class="text-text">' + U.escapeHtml(ord.customerName || 'Walk-in') + '</strong> · Status: ' + U.escapeHtml(ord.paymentStatus || 'Unpaid') + '</div>' +
              '</div>' +
              '<span class="badge badge-info shrink-0">' + itemsList.length + ' item</span>' +
            '</div>' +
            '<div class="max-h-28 overflow-y-auto bg-surface rounded-lg p-2 border border-border">' + (itemsHtml || '<div class="text-[11px] text-muted">Tidak ada item</div>') + '</div>' +
            '<div class="flex items-center justify-between pt-1">' +
              '<div class="text-xs font-bold text-text">Total: <span class="text-primary font-mono">' + U.formatCurrency(totalOrd, symbol) + '</span></div>' +
              '<button type="button" id="pos-scan-load-order-btn" class="btn btn-primary btn-sm text-xs">Muat ke Keranjang Kasir →</button>' +
            '</div>' +
          '</div>'
        );

        $('#pos-scan-load-order-btn').off('click').on('click', function () {
          loadOrderToPosCart(ord);
          U.closeModal();
        });
      };

      var processScannedSku = function (rawCode, fromManual) {
        var code = String(rawCode || '').trim();
        if (!code) return;
        var found = findProductByScannedCode(code);
        var $fb = $('#pos-scan-feedback');
        var keepOpen = $('#pos-scan-continuous').is(':checked');

        if (found) {
          Store.addToCart(found, 1);
          $fb.html(
            '<div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">' +
              '<div class="min-w-0">' +
                '<div class="font-bold text-xs truncate">✓ ' + U.escapeHtml(found.name) + '</div>' +
                '<div class="text-[11px] font-mono">SKU: ' + U.escapeHtml(found.sku) + ' · Ditambahkan ke keranjang' +
                  (found.stock <= 0 ? ' · <span class="text-amber-600 font-semibold">(Stok 0)</span>' : '') +
                '</div>' +
              '</div>' +
              '<span class="badge badge-success shrink-0">+1 Qty</span>' +
            '</div>'
          );
          U.showToast({ title: 'QR / SKU Terbaca', message: found.sku + ' - ' + found.name + ' ditambahkan.', type: 'success', duration: 1800 });
          if (!keepOpen && !fromManual) {
            setTimeout(function () { U.closeModal(); }, 350);
          } else if (fromManual) {
            $('#pos-scan-manual-sku').val('').trigger('focus');
          }
          return;
        }

        $fb.html('<div class="p-2.5 rounded-lg bg-surface-subtle border border-border text-xs text-muted">Memeriksa apakah kode merupakan QR Order...</div>');
        lookupOrderByCode(code).then(function (ord) {
          if (ord) {
            renderOrderFoundFeedback($fb, ord);
            U.showToast({ title: 'QR Order Terbaca', message: 'Order ' + (ord.orderNumber || '') + ' siap dimuat ke kasir.', type: 'success' });
            return;
          }
          $fb.html(
            '<div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">' +
              '<div class="min-w-0">' +
                '<div class="font-bold text-xs truncate">Kode Terbaca: <span class="font-mono">' + U.escapeHtml(code) + '</span></div>' +
                '<div class="text-[11px]">Tidak cocok dengan SKU produk maupun nomor order.</div>' +
              '</div>' +
              '<button type="button" id="pos-scan-apply-search-btn" class="btn btn-secondary btn-sm text-[11px] shrink-0" data-code="' + U.escapeHtml(code) + '">Cari di POS</button>' +
            '</div>'
          );
          $('#pos-scan-apply-search-btn').off('click').on('click', function () {
            var cands = typeof U.extractSkuCandidates === 'function' ? U.extractSkuCandidates($(this).data('code')) : [];
            var q = String((cands.length > 1 ? cands[1] : $(this).data('code')) || '');
            posSearchQuery = q;
            $('#pos-search-input').val(q);
            U.closeModal();
            hydratePOSDom();
          });
        });
      };

      var prods = Store.getState().products || [];
      var qrProductOpts = prods.map(function (p) {
        return '<option value="' + U.escapeHtml(p.sku) + '">' + U.escapeHtml(p.sku + ' — ' + p.name) + '</option>';
      }).join('');

      U.openModal({
        title: 'Scan QR Code / Barcode SKU',
        size: 'md',
        onClose: function () {
          if (camCtrl && typeof camCtrl.stop === 'function') {
            camCtrl.stop();
          }
          camCtrl = null;
        },
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            '<div id="pos-camera-scanner-mount"></div>' +
            '<div id="pos-scan-feedback"></div>' +
            '<div class="p-3 rounded-xl bg-surface-subtle border border-border space-y-2">' +
              '<label class="form-label text-[11px] mb-1">Input SKU / Payload QR Manual / USB 2D Scanner</label>' +
              '<div class="flex items-center gap-2">' +
                '<input id="pos-scan-manual-sku" type="text" class="form-input font-mono text-xs flex-1" placeholder="Ketik SKU, URL, JSON, atau scan USB lalu Enter..." />' +
                '<button type="button" id="pos-scan-manual-submit" class="btn btn-primary btn-sm text-xs shrink-0">Tambah</button>' +
              '</div>' +
              '<div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
                '<label class="inline-flex items-center gap-2 text-[11px] text-muted cursor-pointer">' +
                  '<input type="checkbox" id="pos-scan-continuous" class="rounded text-primary" />' +
                  '<span>Mode scan berulang (tetap buka kamera)</span>' +
                '</label>' +
                '<button type="button" id="pos-toggle-qr-gen-btn" class="text-[11px] font-semibold text-primary hover:underline">📱 Buat / Test QR SKU</button>' +
              '</div>' +
            '</div>' +
            '<div id="pos-qr-gen-panel" class="hidden p-3 rounded-xl bg-surface border border-border space-y-2.5">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="font-bold text-xs text-text">Generator QR Code SKU Produk</span>' +
                '<span class="text-[10px] text-muted">Format: Teks SKU / JSON</span>' +
              '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
                '<select id="pos-qr-gen-product" class="form-select text-xs sm:col-span-2">' + qrProductOpts + '</select>' +
                '<select id="pos-qr-gen-format" class="form-select text-xs">' +
                  '<option value="sku">Plain SKU</option>' +
                  '<option value="json">JSON {"sku":...}</option>' +
                  '<option value="label">SKU: ...</option>' +
                  '<option value="order">QR Order Cash</option>' +
                '</select>' +
              '</div>' +
              '<div class="flex flex-col sm:flex-row items-center gap-3 pt-1">' +
                '<div class="p-2 bg-white rounded-xl border border-border shrink-0">' +
                  '<img id="pos-qr-gen-img" src="" alt="QR SKU Preview" class="w-28 h-28 object-contain" />' +
                '</div>' +
                '<div class="flex-1 min-w-0 space-y-2 w-full">' +
                  '<div class="text-[11px] text-muted">Isi QR Code:</div>' +
                  '<code id="pos-qr-gen-payload" class="block p-1.5 rounded bg-surface-subtle border border-border font-mono text-[11px] text-text break-all"></code>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    '<a id="pos-qr-gen-download" href="#" download="qr-sku.png" class="btn btn-secondary btn-sm text-[11px]">⬇️ Download PNG</a>' +
                    '<button type="button" id="pos-qr-gen-test-btn" class="btn btn-primary btn-sm text-[11px]">⚡ Test Scan QR Ini</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>',
        footerHtml:
          '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Tutup Kamera</button>'
      });

      camCtrl = U.mountBarcodeScanner('#pos-camera-scanner-mount', {
        defaultMode: 'auto',
        cooldownMs: 1600,
        onDetected: function (code) {
          processScannedSku(code, false);
        }
      });

      var renderQrPreview = function () {
        var sku = String($('#pos-qr-gen-product').val() || '');
        var fmt = String($('#pos-qr-gen-format').val() || 'sku');
        var payload = sku;
        if (fmt === 'json') payload = JSON.stringify({ sku: sku });
        else if (fmt === 'label') payload = 'SKU: ' + sku;
        else if (fmt === 'order') {
          var selProd = prods.find(function (p) { return String(p.sku) === sku; }) || prods[0];
          payload = JSON.stringify({
            orderNumber: 'ORD-CASH-' + String(Date.now()).slice(-4),
            customerName: 'Walk-in Customer',
            paymentStatus: 'Unpaid',
            items: selProd ? [{ sku: selProd.sku, name: selProd.name, price: selProd.price, quantity: 2 }] : []
          });
        }
        $('#pos-qr-gen-payload').text(payload);
        var dataUrl = typeof U.generateQrCodeDataUrl === 'function' ? U.generateQrCodeDataUrl(payload, 220) : '';
        if (dataUrl) {
          $('#pos-qr-gen-img').attr('src', dataUrl);
          $('#pos-qr-gen-download').attr('href', dataUrl).attr('download', 'qr-' + sku.toLowerCase() + '.png');
        }
      };

      $('#pos-toggle-qr-gen-btn').on('click', function () {
        var $panel = $('#pos-qr-gen-panel');
        $panel.toggleClass('hidden');
        if (!$panel.hasClass('hidden')) {
          renderQrPreview();
        }
      });
      $('#pos-qr-gen-product, #pos-qr-gen-format').on('change', renderQrPreview);
      $('#pos-qr-gen-test-btn').on('click', function () {
        var payload = String($('#pos-qr-gen-payload').text() || '').trim();
        if (!payload) return;
        U.playScannerBeep();
        processScannedSku(payload, true);
      });

      $('#pos-scan-manual-submit').on('click', function () {
        var val = String($('#pos-scan-manual-sku').val() || '').trim();
        if (val) {
          U.playScannerBeep();
          processScannedSku(val, true);
        }
      });
      $('#pos-scan-manual-sku').on('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          $('#pos-scan-manual-submit').trigger('click');
        }
      });
    }

    $('#pos-barcode-scan-btn').off('click').on('click', openPosCameraScannerModal);

    $(window).off('keydown.posshortcuts').on('keydown.posshortcuts', function (e) {
      if (Store.getState().currentView !== 'pos') return;
      if (e.key === 'F2') {
        e.preventDefault();
        openPosCameraScannerModal();
      } else if (e.key === 'F4' && !$('#app-modal-backdrop').length) {
        e.preventDefault();
        openPosPaymentGatewayModal();
      }
    });
  };

  /* ========================================================================
     3. TIERED LOYALTY PROGRAM
     ======================================================================== */
  var loyaltyTierFilter = 'All';

  function hydrateLoyaltyDom() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var customers = state.customers;
    var tiers = state.loyaltyTiers;
    var rewards = state.loyaltyRewards;

    var totalPts = customers.reduce(function (s, c) { return s + c.loyaltyPoints; }, 0);
    var totalPtsRp = totalPts * (state.loyaltyRules.pointValueInRupiah || 100);
    var totalClaimed = rewards.reduce(function (s, r) { return s + r.claimedCount; }, 0);

    $('#loyalty-kpi-members').text(customers.length + ' Member');
    $('#loyalty-kpi-points').text(U.formatNumber(totalPts) + ' Pts');
    $('#loyalty-kpi-points-rp').text('Nilai aset: ' + U.formatCurrency(totalPtsRp, symbol));
    $('#loyalty-kpi-claimed').text(U.formatNumber(totalClaimed) + ' Voucher');

    var icons = { Bronze: '🥉', Silver: '🥈', Gold: '🥇', Platinum: '💎' };
    $('#loyalty-tiers-grid').html(tiers.map(function (t) {
      var count = customers.filter(function (c) { return c.tier === t.name; }).length;
      var pct = Math.round((count / Math.max(1, customers.length)) * 100);
      return (
        '<div class="card p-5 flex flex-col justify-between border-2 ' + t.borderClass + '">' +
          '<div class="flex items-center gap-2.5 mb-3"><span class="text-2xl">' + (icons[t.name] || '⭐') + '</span>' +
            '<div><div class="flex items-center gap-1.5"><h4 class="font-extrabold text-sm text-text">' + t.name + '</h4>' +
            '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + t.badgeBg + ' ' + t.badgeColor + '">' + t.multiplier + 'x Poin</span></div>' +
            '<span class="text-[11px] text-muted">Min: ' + (t.minSpend === 0 ? 'Gratis' : U.formatCurrency(t.minSpend, symbol)) + '</span></div>' +
          '</div>' +
          '<p class="text-xs text-muted mb-3">' + U.escapeHtml(t.description) + '</p>' +
          '<div class="space-y-1 text-[11px] py-3 border-t border-border flex-1">' +
            t.perks.map(function (p) { return '<div class="flex gap-1.5"><span class="text-emerald-500 font-bold">✓</span><span>' + U.escapeHtml(p) + '</span></div>'; }).join('') +
          '</div>' +
          '<div class="pt-3 border-t border-border mt-2"><div class="flex justify-between text-xs mb-1"><span class="text-muted">Populasi</span><span class="font-bold">' + count + ' (' + pct + '%)</span></div>' +
          '<div class="w-full bg-surface-subtle h-2 rounded-full overflow-hidden border border-border"><div class="h-full bg-primary rounded-full" style="width:' + pct + '%"></div></div></div>' +
        '</div>'
      );
    }).join(''));

    $('#loyalty-rewards-grid').html(rewards.map(function (r) {
      var imgUrl = r.image || Data.ASSET_IMAGES.skincareSerum;
      return (
        '<div class="bg-surface border border-border rounded-xl overflow-hidden flex flex-col justify-between shadow-sm">' +
          '<div>' +
            '<div class="relative w-full h-28 bg-surface-subtle overflow-hidden border-b border-border">' +
              '<img src="' + U.escapeHtml(imgUrl) + '" alt="' + U.escapeHtml(r.title) + '" class="w-full h-full object-cover" referrerPolicy="no-referrer" />' +
              '<span class="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900/75 text-white backdrop-blur-sm">' + U.escapeHtml(r.category.toUpperCase()) + '</span>' +
              '<span class="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-primary text-white shadow-sm">' + r.pointsCost + ' Pts</span>' +
            '</div>' +
            '<div class="p-3">' +
              '<h5 class="font-bold text-xs text-text mb-1 line-clamp-2">' + U.escapeHtml(r.title) + '</h5>' +
              '<p class="text-[11px] text-muted line-clamp-2">' + U.escapeHtml(r.description) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="px-3 py-2 border-t border-border bg-surface-subtle/50 flex justify-between text-[11px] text-muted"><span>Klaim: <strong>' + r.claimedCount + 'x</strong></span><span>Stok: <strong>' + r.stock + '</strong></span></div>' +
        '</div>'
      );
    }).join(''));

    var filtered = customers.filter(function (c) { return loyaltyTierFilter === 'All' || c.tier === loyaltyTierFilter; });
    var rows = filtered.map(function (m) {
      var tierObj = tiers.find(function (t) { return t.name === m.tier; });
      var target = m.tier === 'Bronze' ? 1000000 : m.tier === 'Silver' ? 5000000 : 15000000;
      var nextName = m.tier === 'Bronze' ? 'Silver' : m.tier === 'Silver' ? 'Gold' : 'Platinum';
      var pct = m.tier === 'Platinum' ? 100 : Math.min(100, Math.round((m.totalSpending / target) * 100));
      return (
        '<tr>' +
          '<td><div class="flex items-center gap-2.5"><img src="' + (m.avatar || Data.ASSET_IMAGES.adminAvatar) + '" class="w-9 h-9 rounded-full object-cover border border-border" />' +
          '<div><div class="font-bold text-xs text-text">' + U.escapeHtml(m.name) + '</div><div class="text-[11px] text-muted">' + U.escapeHtml(m.phone) + ' · Order: ' + U.escapeHtml(m.lastOrderDate || '-') + '</div></div></div></td>' +
          '<td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ' + (tierObj ? tierObj.badgeBg + ' ' + tierObj.badgeColor : '') + '">' + m.tier + '</span></td>' +
          '<td data-order="' + m.loyaltyPoints + '"><div class="font-black text-xs text-primary font-mono">' + U.formatNumber(m.loyaltyPoints) + ' Pts</div></td>' +
          '<td data-order="' + m.totalSpending + '" class="font-bold text-xs tabular-nums">' + U.formatCurrency(m.totalSpending, symbol) + '</td>' +
          '<td><div class="w-32"><div class="flex justify-between text-[10px] text-muted mb-1"><span>Ke ' + nextName + '</span><span>' + pct + '%</span></div><div class="w-full bg-surface-subtle h-1.5 rounded-full overflow-hidden"><div class="h-full bg-primary" style="width:' + pct + '%"></div></div></div></td>' +
          '<td class="text-right"><button type="button" class="loyalty-adjust-btn btn btn-sm btn-secondary text-xs text-primary" data-id="' + m.id + '" data-name="' + U.escapeHtml(m.name) + '" data-points="' + m.loyaltyPoints + '">± Poin</button></td>' +
        '</tr>'
      );
    }).join('');

    U.destroyDataTable('#table-loyalty-members');
    $('#loyalty-members-tbody').html(rows);
    U.initDataTable('#table-loyalty-members', { order: [[2, 'desc']], columnDefs: [{ orderable: false, targets: [4, 5] }] });
  }

  global.AuraViews.handlers.loyalty = function () {
    hydrateLoyaltyDom();

    $('.loyalty-filter-btn').off('click').on('click', function () {
      loyaltyTierFilter = String($(this).data('tier'));
      $('.loyalty-filter-btn').removeClass('bg-primary text-white').addClass('bg-surface text-muted border border-border');
      $(this).addClass('bg-primary text-white').removeClass('bg-surface text-muted border border-border');
      hydrateLoyaltyDom();
    });

    $('#table-loyalty-members').off('click', '.loyalty-adjust-btn').on('click', '.loyalty-adjust-btn', function () {
      var id = $(this).data('id');
      var name = $(this).data('name');
      var pts = $(this).data('points');
      U.openModal({
        title: 'Sesuaikan Poin: ' + name,
        size: 'sm',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            '<div class="p-3 bg-surface-subtle rounded-lg border border-border flex justify-between"><span>Saldo Saat Ini:</span><strong class="text-primary font-mono">' + pts + ' Pts</strong></div>' +
            '<div><label class="form-label">Jumlah Poin (+/-)</label><input id="loy-delta-inp" type="number" value="100" class="form-input font-bold" /></div>' +
            '<div><label class="form-label">Catatan / Alasan</label><input id="loy-reason-inp" type="text" value="Bonus Member Loyalty" class="form-input" /></div>' +
          '</div>',
        footerHtml: '<button type="button" id="loy-save-adj-btn" class="btn btn-primary btn-sm">Simpan Perubahan</button>'
      });
      $('#loy-save-adj-btn').on('click', function () {
        var delta = Number($('#loy-delta-inp').val()) || 0;
        var reason = String($('#loy-reason-inp').val() || 'Manual Adjustment');
        Store.adjustCustomerPoints(id, delta, reason);
        syncCommerceToPhp('customer_adjust_points', { customerRef: id, delta: delta });
        U.closeModal();
        hydrateLoyaltyDom();
        U.showToast({ title: 'Poin Diperbarui', message: 'Poin ' + name + ' diperbarui (' + (delta > 0 ? '+' : '') + delta + ' Pts).', type: 'success' });
      });
    });

    $('#btn-loyalty-add-reward').off('click').on('click', function () {
      U.openModal({
        title: 'Tambah Katalog Reward Poin',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            U.renderImageUploadField({ id: 'rew-img', label: 'Gambar Produk / Reward', value: Data.ASSET_IMAGES.artisanCoffee, square: true }) +
            '<div><label class="form-label">Nama Reward / Voucher</label><input id="rew-title-inp" type="text" class="form-input" placeholder="Contoh: Voucher Potongan Rp 100.000" /></div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="form-label">Poin Dibutuhkan</label><input id="rew-pts-inp" type="number" class="form-input" value="1000" /></div>' +
              '<div><label class="form-label">Stok Tersedia</label><input id="rew-stk-inp" type="number" class="form-input" value="100" /></div>' +
            '</div>' +
            '<div><label class="form-label">Deskripsi</label><textarea id="rew-desc-inp" class="form-textarea h-20" placeholder="Syarat & ketentuan penukaran..."></textarea></div>' +
          '</div>',
        footerHtml: '<button type="button" id="rew-save-btn" class="btn btn-primary btn-sm">Simpan Reward</button>'
      });
      var rewUploader = U.bindImageUploadField('rew-img');
      $('#rew-save-btn').on('click', function () {
        var title = String($('#rew-title-inp').val() || '').trim();
        if (!title) return;
        var newRew = {
          id: 'rew-' + Date.now(),
          title: title,
          pointsCost: Number($('#rew-pts-inp').val()) || 500,
          category: 'voucher',
          discountAmount: 50000,
          image: rewUploader.getValue() || Data.ASSET_IMAGES.artisanCoffee,
          description: String($('#rew-desc-inp').val() || 'Penukaran reward loyalty member.'),
          claimedCount: 0,
          stock: Number($('#rew-stk-inp').val()) || 50,
          active: true
        };
        Store.setState({ loyaltyRewards: [newRew].concat(Store.getState().loyaltyRewards) });
        U.closeModal();
        hydrateLoyaltyDom();
        U.showToast({ title: 'Reward Ditambahkan', message: title + ' aktif di katalog loyalty.', type: 'success' });
      });
    });
  };

  /* ========================================================================
     3B. LOYALTY V2 (30-BOX STAMP CALENDAR)
     ======================================================================== */
  var lv2SelectedCustId = null;

  function hydrateLoyaltyV2Dom() {
    var state = Store.getState();
    var client = state.currentClient;
    var customers = state.customers || [];
    var v2 = state.loyaltyV2 || { cardTitle: 'Loyalty Stamp Calendar (30 Kotak)', totalSlots: 30, milestones: [] };
    var totalSlots = Number(v2.totalSlots) || 30;
    var milestones = (v2.milestones || []).slice().sort(function (a, b) { return a.slot - b.slot; });

    if (!lv2SelectedCustId || !customers.some(function (c) { return c.id === lv2SelectedCustId; })) {
      lv2SelectedCustId = customers[0] ? customers[0].id : null;
    }
    var cust = customers.find(function (c) { return c.id === lv2SelectedCustId; }) || customers[0] || null;
    var totalStamps = cust && typeof cust.stampsCount === 'number' ? cust.stampsCount : 0;
    var stampsInCycle = totalStamps === 0 ? 0 : ((totalStamps - 1) % totalSlots) + 1;
    var cycleNum = totalStamps === 0 ? 1 : Math.floor((totalStamps - 1) / totalSlots) + 1;
    var unlockedCount = milestones.filter(function (m) { return Number(m.slot) <= stampsInCycle; }).length;
    var pct = Math.min(100, Math.round((stampsInCycle / totalSlots) * 100));

    $('#lv2-kpi-slots').text(totalSlots + ' Kotak');
    $('#lv2-kpi-milestones').text(milestones.length + ' Hadiah');
    $('#lv2-kpi-member-stamps').text(stampsInCycle + ' / ' + totalSlots);
    $('#lv2-kpi-member-name').text(cust ? cust.name + ' (' + totalStamps + ' total order)' : '-');
    $('#lv2-kpi-unlocked').text(unlockedCount + ' Hadiah');

    $('#lv2-select-customer').html(customers.map(function (c) {
      return '<option value="' + c.id + '" ' + (cust && c.id === cust.id ? 'selected' : '') + '>' +
        U.escapeHtml(c.name) + ' (' + (c.stampsCount || 0) + ' stamp · ' + c.tier + ')</option>';
    }).join(''));
    $('#lv2-select-slots').val(String(totalSlots));
    $('#lv2-inp-title').val(v2.cardTitle || 'Loyalty Stamp Calendar (30 Kotak)');

    if (client.logoImage) {
      $('#lv2-store-badge').html('<img src="' + U.escapeHtml(client.logoImage) + '" alt="' + U.escapeHtml(client.name) + '" class="w-full h-full object-cover rounded-xl" />');
    } else {
      $('#lv2-store-badge').text(client.name.charAt(0));
    }
    $('#lv2-card-heading').text(v2.cardTitle || 'Loyalty Stamp Calendar');
    $('#lv2-cycle-info').text('Putaran #' + cycleNum + ' · ' + (cust ? cust.name : ''));
    $('#lv2-progress-label').text(stampsInCycle + ' / ' + totalSlots + ' Stamp');
    $('#lv2-progress-bar').css('width', pct + '%');

    $('#lv2-milestones-list').html(
      milestones.length === 0
        ? '<div class="col-span-full p-4 rounded-xl border border-dashed border-border text-center text-xs text-muted">Belum ada hadiah milestone. Input nomor kotak &amp; hadiah di form atas.</div>'
        : milestones.map(function (m) {
            var msImg = m.image || Data.ASSET_IMAGES.artisanCoffee;
            return (
              '<div class="p-2.5 rounded-xl bg-surface-subtle border border-border flex items-center justify-between gap-2.5">' +
                '<div class="flex items-center gap-2.5 min-w-0">' +
                  '<img src="' + U.escapeHtml(msImg) + '" alt="' + U.escapeHtml(m.reward) + '" class="w-10 h-10 rounded-lg object-cover border border-border shrink-0" referrerPolicy="no-referrer" />' +
                  '<div class="min-w-0">' +
                    '<div class="flex items-center gap-1.5">' +
                      '<span class="font-mono font-black text-xs text-primary">#' + m.slot + '</span>' +
                      '<span class="font-bold text-xs text-text truncate">' + U.escapeHtml(m.reward) + '</span>' +
                    '</div>' +
                    (m.note ? '<div class="text-[11px] text-muted truncate mt-0.5">' + U.escapeHtml(m.note) + '</div>' : '') +
                  '</div>' +
                '</div>' +
                '<div class="flex items-center gap-1 shrink-0">' +
                  '<button type="button" class="lv2-edit-ms-btn text-[11px] text-primary hover:underline font-semibold px-1" data-slot="' + m.slot + '">Edit</button>' +
                  '<button type="button" class="lv2-del-ms-btn text-[11px] text-rose-500 hover:underline font-semibold px-1" data-slot="' + m.slot + '">Hapus</button>' +
                '</div>' +
              '</div>'
            );
          }).join('')
    );

    $('#lv2-calendar-grid').html(buildLoyaltyStampCalendarHtml(cust, { allowAdminClick: true, allowClaimToggle: true }));
  }

  global.AuraViews.handlers['loyalty-v2'] = function () {
    $('#lv2-milestone-img-host').html(
      U.renderImageUploadField({
        id: 'lv2-ms-img',
        label: 'Gambar Produk / Hadiah Kotak',
        value: Data.ASSET_IMAGES.artisanCoffee,
        square: true,
        hint: 'Upload foto menu/produk hadiah untuk ditampilkan di kotak kalender'
      })
    );
    var msImgUploader = U.bindImageUploadField('lv2-ms-img');

    hydrateLoyaltyV2Dom();
    bootstrapLoyaltyV2FromPhp();

    $('#lv2-milestone-form').off('submit').on('submit', function (e) {
      e.preventDefault();
      var slot = Number($('#lv2-inp-slot').val());
      var reward = String($('#lv2-inp-reward').val() || '').trim();
      var note = String($('#lv2-inp-note').val() || '').trim();
      var imgUrl = msImgUploader.getValue() || Data.ASSET_IMAGES.artisanCoffee;
      var maxSlots = (Store.getState().loyaltyV2 && Store.getState().loyaltyV2.totalSlots) || 30;
      if (!slot || slot < 1 || slot > maxSlots || !reward) {
        U.showToast({ title: 'Input Tidak Valid', message: 'Masukkan nomor kotak 1-' + maxSlots + ' dan nama hadiah.', type: 'warning' });
        return;
      }
      Store.upsertLoyaltyV2Milestone(slot, reward, note, imgUrl);
      syncLoyaltyToPhp('milestone_save', { slot: slot, reward: reward, note: note, image: imgUrl });
      $('#lv2-inp-reward, #lv2-inp-note').val('');
      hydrateLoyaltyV2Dom();
      U.showToast({ title: 'Hadiah Tersimpan', message: 'Kotak #' + slot + ': ' + reward, type: 'success' });
    });

    $('#lv2-milestones-list').off('click')
      .on('click', '.lv2-edit-ms-btn', function () {
        var slot = Number($(this).data('slot'));
        var ms = (Store.getState().loyaltyV2.milestones || []).find(function (m) { return Number(m.slot) === slot; });
        if (ms) {
          $('#lv2-inp-slot').val(ms.slot);
          $('#lv2-inp-reward').val(ms.reward).trigger('focus');
          $('#lv2-inp-note').val(ms.note || '');
          msImgUploader.setValue(ms.image || Data.ASSET_IMAGES.artisanCoffee);
        }
      })
      .on('click', '.lv2-del-ms-btn', function () {
        var slot = Number($(this).data('slot'));
        Store.removeLoyaltyV2Milestone(slot);
        syncLoyaltyToPhp('milestone_delete', { slot: slot });
        hydrateLoyaltyV2Dom();
        U.showToast({ title: 'Hadiah Dihapus', message: 'Milestone kotak #' + slot + ' dihapus.', type: 'info' });
      });

    $('#lv2-select-customer').off('change').on('change', function () {
      lv2SelectedCustId = String($(this).val());
      hydrateLoyaltyV2Dom();
    });

    $('#lv2-select-slots').off('change').on('change', function () {
      var nextSlots = Number($(this).val()) || 30;
      Store.setLoyaltyV2Config({ totalSlots: nextSlots });
      syncLoyaltyToPhp('config_save', {
        cardTitle: (Store.getState().loyaltyV2 && Store.getState().loyaltyV2.cardTitle) || 'Loyalty Stamp Calendar',
        totalSlots: nextSlots
      });
      hydrateLoyaltyV2Dom();
    });

    $('#lv2-inp-title').off('change').on('change', function () {
      var nextTitle = String($(this).val() || 'Loyalty Stamp Calendar');
      Store.setLoyaltyV2Config({ cardTitle: nextTitle });
      syncLoyaltyToPhp('config_save', {
        cardTitle: nextTitle,
        totalSlots: (Store.getState().loyaltyV2 && Store.getState().loyaltyV2.totalSlots) || 30
      });
      hydrateLoyaltyV2Dom();
    });

    $('#lv2-btn-add-stamp').off('click').on('click', function () {
      if (!lv2SelectedCustId) return;
      Store.addCustomerStamp(lv2SelectedCustId, 1, 'POS-TEST-STAMP');
      hydrateLoyaltyV2Dom();
      U.showToast({ title: 'Stamp Ditambahkan', message: 'Stempel logo toko berhasil dicetak pada kotak berikutnya.', type: 'success', duration: 2000 });
    });

    $('#lv2-btn-remove-stamp').off('click').on('click', function () {
      if (!lv2SelectedCustId) return;
      Store.addCustomerStamp(lv2SelectedCustId, -1);
      hydrateLoyaltyV2Dom();
    });

    $('#lv2-calendar-grid').off('click')
      .on('click', '.lv2-claim-toggle-btn', function (e) {
        e.stopPropagation();
        var cid = String($(this).attr('data-cust-id') || '');
        var slot = Number($(this).data('slot'));
        Store.toggleClaimCustomerMilestone(cid, slot);
        syncLoyaltyToPhp('claim_toggle', { customerRef: cid, slot: slot });
        hydrateLoyaltyV2Dom();
        U.showToast({ title: 'Status Hadiah Diperbarui', message: 'Status klaim kotak #' + slot + ' disimpan.', type: 'success', duration: 1800 });
      })
      .on('click', '.loyalty-stamp-cell', function () {
        var slot = Number($(this).data('slot'));
        var ms = (Store.getState().loyaltyV2.milestones || []).find(function (m) { return Number(m.slot) === slot; });
        $('#lv2-inp-slot').val(slot);
        $('#lv2-inp-reward').val(ms ? ms.reward : '').trigger('focus');
        $('#lv2-inp-note').val(ms ? (ms.note || '') : '');
        msImgUploader.setValue((ms && ms.image) || Data.ASSET_IMAGES.artisanCoffee);
      });
  };

  /* ========================================================================
     4. PRODUCTS MANAGEMENT
     ======================================================================== */
  var prodCatFilter = 'All';
  var prodStatusFilter = 'All';

  function openProductFormModal(product) {
    var isEdit = !!product;
    var p = product || { name: '', sku: 'AUR-NEW-' + Math.floor(100 + Math.random() * 900), category: 'Face Treatment', price: 250000, costPrice: 80000, stock: 50, status: 'In Stock', image: Data.ASSET_IMAGES.skincareSerum };
    var skuCamCtrl = null;
    var stopProductSkuCam = function () {
      if (skuCamCtrl && typeof skuCamCtrl.stop === 'function') {
        skuCamCtrl.stop();
      }
      skuCamCtrl = null;
    };

    U.openModal({
      title: isEdit ? 'Edit Product: ' + p.name : 'Add New Product',
      size: 'md',
      onClose: stopProductSkuCam,
      bodyHtml:
        '<div class="space-y-3 text-xs">' +
          U.renderImageUploadField({ id: 'pf-img', label: 'Foto Produk', value: p.image || Data.ASSET_IMAGES.skincareSerum, square: true, hint: 'Upload foto produk dari perangkat Anda' }) +
          '<div><label class="form-label">Product Name</label><input id="pf-name" type="text" class="form-input" value="' + U.escapeHtml(p.name) + '" required /></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div>' +
              '<label class="form-label">SKU Code</label>' +
              '<div class="flex items-center gap-1.5">' +
                '<input id="pf-sku" type="text" class="form-input font-mono flex-1" value="' + U.escapeHtml(p.sku) + '" />' +
                '<button type="button" id="pf-sku-cam-btn" class="btn btn-secondary btn-sm text-xs px-2.5 shrink-0" title="Scan Barcode SKU dengan Kamera">📷 Scan</button>' +
              '</div>' +
            '</div>' +
            '<div><label class="form-label">Category</label><input id="pf-cat" type="text" class="form-input" value="' + U.escapeHtml(p.category) + '" /></div>' +
          '</div>' +
          '<div id="pf-sku-scanner-panel" class="hidden p-2.5 rounded-xl border border-border bg-surface-subtle space-y-2">' +
            '<div class="flex items-center justify-between text-[11px]">' +
              '<span class="font-bold text-primary">Kamera Scanner SKU Produk</span>' +
              '<button type="button" id="pf-sku-cam-close" class="text-muted hover:text-rose-500 font-semibold">Tutup Kamera</button>' +
            '</div>' +
            '<div id="pf-sku-scanner-mount"></div>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-3">' +
            '<div><label class="form-label">Price (Rp)</label><input id="pf-price" type="number" class="form-input font-mono" value="' + p.price + '" /></div>' +
            '<div><label class="form-label">Stock Qty</label><input id="pf-stock" type="number" class="form-input font-mono" value="' + p.stock + '" /></div>' +
            '<div><label class="form-label">Status</label><select id="pf-status" class="form-select">' +
              '<option ' + (p.status === 'In Stock' ? 'selected' : '') + '>In Stock</option>' +
              '<option ' + (p.status === 'Low Stock' ? 'selected' : '') + '>Low Stock</option>' +
              '<option ' + (p.status === 'Out of Stock' ? 'selected' : '') + '>Out of Stock</option>' +
            '</select></div>' +
          '</div>' +
        '</div>',
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Cancel</button><button type="button" id="pf-save-btn" class="btn btn-primary btn-sm">' + (isEdit ? 'Save Changes' : 'Create Product') + '</button>'
    });

    $('#pf-sku-cam-btn').on('click', function () {
      var $panel = $('#pf-sku-scanner-panel');
      if (!$panel.hasClass('hidden')) {
        stopProductSkuCam();
        $panel.addClass('hidden');
        return;
      }
      $panel.removeClass('hidden');
      skuCamCtrl = U.mountBarcodeScanner('#pf-sku-scanner-mount', {
        compact: true,
        onDetected: function (code) {
          var cands = typeof U.extractSkuCandidates === 'function' ? U.extractSkuCandidates(code) : [code];
          var resolved = (cands.length > 1 ? cands[1] : cands[0]) || code;
          $('#pf-sku').val(resolved);
          stopProductSkuCam();
          $panel.addClass('hidden');
          U.showToast({ title: 'SKU Terbaca', message: 'Kode SKU diisi: ' + resolved, type: 'success', duration: 1800 });
        }
      });
    });

    $('#pf-sku-cam-close').on('click', function () {
      stopProductSkuCam();
      $('#pf-sku-scanner-panel').addClass('hidden');
    });

    var prodImgUploader = U.bindImageUploadField('pf-img');

    $('#pf-save-btn').on('click', function () {
      var name = String($('#pf-name').val() || '').trim();
      if (!name) return;
      var payload = Object.assign({}, p, {
        id: isEdit ? p.id : 'prod-' + Date.now(),
        name: name,
        sku: String($('#pf-sku').val() || 'SKU-NEW'),
        category: String($('#pf-cat').val() || 'General'),
        price: Number($('#pf-price').val()) || 0,
        stock: Number($('#pf-stock').val()) || 0,
        status: String($('#pf-status').val() || 'In Stock'),
        image: prodImgUploader.getValue() || p.image || Data.ASSET_IMAGES.skincareSerum,
        lowStockThreshold: p.lowStockThreshold || 15,
        soldCount: p.soldCount || 0
      });
      if (isEdit) Store.updateProduct(payload);
      else Store.addProduct(payload);
      U.closeModal();
      hydrateProductsDom();
      U.showToast({ title: isEdit ? 'Product Updated' : 'Product Added', message: payload.name + ' saved.', type: 'success' });
    });
  }

  function hydrateProductsDom() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var cats = ['All'];
    state.products.forEach(function (p) { if (cats.indexOf(p.category) === -1) cats.push(p.category); });

    $('#prod-filter-category').html(cats.map(function (c) {
      return '<option value="' + U.escapeHtml(c) + '" ' + (prodCatFilter === c ? 'selected' : '') + '>' + (c === 'All' ? 'All Categories' : U.escapeHtml(c)) + '</option>';
    }).join(''));
    $('#prod-filter-status').val(prodStatusFilter);

    var filtered = state.products.filter(function (p) {
      return (prodCatFilter === 'All' || p.category === prodCatFilter) && (prodStatusFilter === 'All' || p.status === prodStatusFilter);
    });

    var statusCls = { 'In Stock': 'badge-success', 'Low Stock': 'badge-warning', 'Out of Stock': 'badge-danger' };
    U.destroyDataTable('#table-products');
    $('#products-tbody').html(filtered.map(function (p) {
      return (
        '<tr>' +
          '<td><input type="checkbox" class="prod-row-check rounded text-primary cursor-pointer" value="' + p.id + '" /></td>' +
          '<td><div class="flex items-center gap-3"><img src="' + (p.image || Data.ASSET_IMAGES.skincareSerum) + '" class="w-10 h-10 rounded-lg object-cover border border-border shrink-0" />' +
          '<div><div class="font-semibold text-xs text-text">' + U.escapeHtml(p.name) + '</div><div class="text-[11px] text-muted">' + p.soldCount + ' sold</div></div></div></td>' +
          '<td class="font-mono text-xs text-muted">' + U.escapeHtml(p.sku) + '</td>' +
          '<td><span class="badge badge-neutral">' + U.escapeHtml(p.category) + '</span></td>' +
          '<td data-order="' + p.price + '" class="font-bold text-xs tabular-nums">' + U.formatCurrency(p.price, symbol) + '</td>' +
          '<td data-order="' + p.stock + '" class="font-mono text-xs font-bold">' + p.stock + '</td>' +
          '<td><span class="badge ' + (statusCls[p.status] || 'badge-neutral') + '"><span class="badge-dot"></span>' + U.escapeHtml(p.status) + '</span></td>' +
          '<td class="text-right space-x-1"><button type="button" class="prod-edit-btn btn btn-secondary btn-sm text-xs" data-id="' + p.id + '">Edit</button>' +
          '<button type="button" class="prod-del-btn btn btn-ghost btn-sm text-rose-500 text-xs" data-id="' + p.id + '">Delete</button></td>' +
        '</tr>'
      );
    }).join(''));

    U.initDataTable('#table-products', { order: [[4, 'desc']], columnDefs: [{ orderable: false, targets: [0, 7] }] });
  }

  global.AuraViews.handlers.products = function () {
    hydrateProductsDom();

    $('#prod-filter-category').off('change').on('change', function () { prodCatFilter = $(this).val(); hydrateProductsDom(); });
    $('#prod-filter-status').off('change').on('change', function () { prodStatusFilter = $(this).val(); hydrateProductsDom(); });
    $('#btn-open-add-product').off('click').on('click', function () { openProductFormModal(null); });
    $('#btn-export-products-csv').off('click').on('click', function () {
      var rows = Store.getState().products.map(function (p) { return [p.sku, p.name, p.category, p.price, p.stock, p.status]; });
      U.downloadCSV('auramaster_products.csv', ['SKU', 'Product Name', 'Category', 'Price', 'Stock', 'Status'], rows);
      U.showToast({ title: 'CSV Exported', message: 'Products catalog exported.', type: 'success' });
    });

    $('#table-products').off('click').on('click', '.prod-edit-btn', function () {
      var id = $(this).data('id');
      var prod = Store.getState().products.find(function (p) { return p.id === id; });
      if (prod) openProductFormModal(prod);
    }).on('click', '.prod-del-btn', function () {
      var id = $(this).data('id');
      U.confirmAction({
        title: 'Delete Product?',
        message: 'Are you sure you want to remove this SKU from catalog?',
        confirmText: 'Delete',
        isDanger: true,
        onConfirm: function () { Store.deleteProduct(id); hydrateProductsDom(); }
      });
    });

    var updateBulk = function () {
      var checked = $('.prod-row-check:checked').map(function () { return $(this).val(); }).get();
      if (checked.length > 0) {
        $('#prod-bulk-bar').removeClass('hidden').addClass('flex');
        $('#prod-bulk-count').text(checked.length + ' selected');
      } else {
        $('#prod-bulk-bar').addClass('hidden').removeClass('flex');
      }
    };
    $('#prod-select-all').off('change').on('change', function () {
      $('.prod-row-check').prop('checked', $(this).is(':checked'));
      updateBulk();
    });
    $('#table-products').off('change', '.prod-row-check').on('change', '.prod-row-check', updateBulk);
    $('#btn-bulk-delete-prod').off('click').on('click', function () {
      var ids = $('.prod-row-check:checked').map(function () { return $(this).val(); }).get();
      U.confirmAction({
        title: 'Bulk Delete?',
        message: 'Delete ' + ids.length + ' selected products?',
        confirmText: 'Delete All',
        isDanger: true,
        onConfirm: function () { Store.deleteProductsBulk(ids); hydrateProductsDom(); $('#prod-bulk-bar').addClass('hidden'); }
      });
    });
  };

  /* ========================================================================
     5. ORDERS MANAGEMENT
     ======================================================================== */
  var ordStatusFilter = 'All';
  var ordPayFilter = 'All';

  function hydrateOrdersDom() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    $('#ord-filter-status').val(ordStatusFilter);
    $('#ord-filter-payment').val(ordPayFilter);

    var filtered = state.orders.filter(function (o) {
      return (ordStatusFilter === 'All' || o.status === ordStatusFilter) && (ordPayFilter === 'All' || o.paymentStatus === ordPayFilter);
    });

    var statusCls = { Completed: 'badge-success', Shipped: 'badge-info', Processing: 'badge-warning', Pending: 'badge-neutral', Cancelled: 'badge-danger' };
    U.destroyDataTable('#table-orders');
    $('#orders-tbody').html(filtered.map(function (o) {
      var isPendingMidtrans = o.midtransMeta && o.paymentStatus !== 'Paid';
      return (
        '<tr>' +
          '<td class="font-mono font-bold text-xs text-primary">' + U.escapeHtml(o.orderNumber) + '</td>' +
          '<td><div class="font-semibold text-xs text-text">' + U.escapeHtml(o.customerName) + '</div><div class="text-[11px] text-muted">' + U.escapeHtml(o.customerPhone) + '</div></td>' +
          '<td class="text-xs text-muted tabular-nums">' + U.escapeHtml(o.date) + '</td>' +
          '<td class="text-xs">' + U.escapeHtml(o.paymentMethod) + '</td>' +
          '<td data-order="' + o.grandTotal + '" class="font-bold text-xs tabular-nums">' + U.formatCurrency(o.grandTotal, symbol) + '</td>' +
          '<td><span class="badge ' + (o.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning') + '">' + U.escapeHtml(o.paymentStatus) + '</span></td>' +
          '<td><span class="badge ' + (statusCls[o.status] || 'badge-neutral') + '"><span class="badge-dot"></span>' + U.escapeHtml(o.status) + '</span></td>' +
          '<td class="text-right space-x-1 whitespace-nowrap">' +
            (isPendingMidtrans ? '<button type="button" class="ord-sync-mt-btn btn btn-outline-primary btn-sm text-xs" data-order-id="' + U.escapeHtml(o.midtransMeta.orderId || o.orderNumber) + '">Sync Midtrans</button>' : '') +
            '<button type="button" class="ord-detail-btn btn btn-secondary btn-sm text-xs" data-id="' + o.id + '">Details</button>' +
          '</td>' +
        '</tr>'
      );
    }).join(''));

    U.initDataTable('#table-orders', { order: [[2, 'desc']], columnDefs: [{ orderable: false, targets: [7] }] });
  }

  global.AuraViews.handlers.orders = function () {
    hydrateOrdersDom();
    $('#ord-filter-status').off('change').on('change', function () { ordStatusFilter = $(this).val(); hydrateOrdersDom(); });
    $('#ord-filter-payment').off('change').on('change', function () { ordPayFilter = $(this).val(); hydrateOrdersDom(); });
    $('#btn-export-orders-csv').off('click').on('click', function () {
      var rows = Store.getState().orders.map(function (o) { return [o.orderNumber, o.customerName, o.date, o.paymentMethod, o.grandTotal, o.status]; });
      U.downloadCSV('auramaster_orders.csv', ['Order #', 'Customer', 'Date', 'Payment', 'Total', 'Status'], rows);
      U.showToast({ title: 'Orders Exported', message: 'Orders exported to CSV.', type: 'success' });
    });

    $('#table-orders').off('click', '.ord-sync-mt-btn').on('click', '.ord-sync-mt-btn', function () {
      var mtId = String($(this).data('order-id'));
      var $btn = $(this).prop('disabled', true).text('Syncing...');
      checkMidtransOrderStatus(mtId)
        .then(function (st) {
          $btn.prop('disabled', false).text('Sync Midtrans');
          if (!st.ok) {
            U.showToast({ title: 'Sync Midtrans', message: st.error || 'Gagal cek status.', type: 'warning' });
            return;
          }
          if (st.isPaid) {
            var res = Store.settlePendingMidtransOrder(mtId, st);
            hydrateOrdersDom();
            U.showToast({
              title: 'Pembayaran Terkonfirmasi!',
              message: 'Order ' + mtId + ' lunas via ' + (st.paymentType || 'Midtrans') + (res && res.newStampSlot ? ' · Stamp #' + res.newStampSlot : ''),
              type: 'success'
            });
          } else {
            U.showToast({ title: 'Status Midtrans: ' + st.transactionStatus, message: st.statusMessage || 'Menunggu pelunasan.', type: 'info' });
          }
        })
        .catch(function () {
          $btn.prop('disabled', false).text('Sync Midtrans');
        });
    });

    $('#table-orders').off('click', '.ord-detail-btn').on('click', '.ord-detail-btn', function () {
      var id = $(this).data('id');
      var o = Store.getState().orders.find(function (ord) { return ord.id === id; });
      if (!o) return;
      var symbol = Store.getState().currentClient.currencySymbol;
      var itemsHtml = o.items.map(function (it) {
        return '<div class="flex justify-between py-1.5 border-b border-border text-xs"><span>' + it.quantity + 'x ' + U.escapeHtml(it.name) + '</span><strong class="tabular-nums">' + U.formatCurrency(it.total, symbol) + '</strong></div>';
      }).join('');
      var mtInfoHtml = o.midtransMeta
        ? '<div class="p-3 rounded-lg border border-primary/30 bg-primary/5 space-y-1">' +
            '<div class="flex items-center justify-between"><span class="font-bold text-primary">Detail Midtrans Snap</span><span class="badge badge-neutral font-mono text-[10px]">' + U.escapeHtml(o.midtransMeta.transactionStatus || 'pending') + '</span></div>' +
            '<div class="text-[11px] text-muted font-mono">Order ID: ' + U.escapeHtml(o.midtransMeta.orderId || o.orderNumber) + (o.midtransMeta.transactionId ? ' · Tx: ' + U.escapeHtml(o.midtransMeta.transactionId) : '') + '</div>' +
            (isSafeMidtransUrl(o.midtransMeta.redirectUrl) ? '<div class="text-[11px] truncate"><a href="' + U.escapeHtml(o.midtransMeta.redirectUrl) + '" target="_blank" rel="noopener noreferrer" class="text-primary underline">Buka Link Pembayaran Snap</a></div>' : '') +
          '</div>'
        : '';

      U.openModal({
        title: 'Order Breakdown: ' + o.orderNumber,
        size: 'md',
        bodyHtml:
          '<div class="space-y-4 text-xs">' +
            '<div class="p-3 bg-surface-subtle rounded-lg border border-border space-y-1">' +
              '<div class="font-bold text-text">' + U.escapeHtml(o.customerName) + ' (' + U.escapeHtml(o.customerPhone) + ')</div>' +
              '<div class="text-muted">' + U.escapeHtml(o.shippingAddress) + '</div>' +
            '</div>' +
            mtInfoHtml +
            '<div>' + itemsHtml + '</div>' +
            '<div class="flex justify-between font-bold text-sm pt-2"><span>Grand Total</span><span class="text-primary tabular-nums">' + U.formatCurrency(o.grandTotal, symbol) + '</span></div>' +
            '<div class="grid grid-cols-2 gap-3 pt-2 border-t border-border">' +
              '<div><label class="form-label">Update Status</label><select id="ord-modal-status" class="form-select text-xs">' +
                ['Pending', 'Processing', 'Shipped', 'Completed', 'Cancelled'].map(function (s) { return '<option ' + (o.status === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
              '</select></div>' +
              '<div><label class="form-label">Payment Status</label><select id="ord-modal-pay" class="form-select text-xs">' +
                '<option ' + (o.paymentStatus === 'Paid' ? 'selected' : '') + '>Paid</option><option ' + (o.paymentStatus === 'Unpaid' ? 'selected' : '') + '>Unpaid</option>' +
              '</select></div>' +
            '</div>' +
          '</div>',
        footerHtml:
          '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Close</button>' +
          (o.midtransMeta ? '<button type="button" id="ord-modal-sync-mt-btn" class="btn btn-outline-primary btn-sm">Sync Midtrans</button>' : '') +
          '<button type="button" id="ord-save-status-btn" class="btn btn-primary btn-sm">Save Status</button>'
      });
      $('#ord-modal-sync-mt-btn').on('click', function () {
        var mtId = (o.midtransMeta && o.midtransMeta.orderId) || o.orderNumber;
        checkMidtransOrderStatus(mtId).then(function (st) {
          if (st.ok && st.isPaid) {
            Store.settlePendingMidtransOrder(mtId, st);
            U.closeModal();
            hydrateOrdersDom();
            U.showToast({ title: 'Midtrans Lunas', message: 'Status transaksi berhasil disinkronkan.', type: 'success' });
          } else {
            U.showToast({ title: 'Status Midtrans', message: st.error || ('Status saat ini: ' + st.transactionStatus), type: 'info' });
          }
        });
      });
      $('#ord-save-status-btn').on('click', function () {
        var nextStatus = String($('#ord-modal-status').val());
        var nextPay = String($('#ord-modal-pay').val());
        Store.updateOrderStatus(o.id, nextStatus, nextPay);
        syncCommerceToPhp('order_update_status', { orderRef: o.orderNumber || o.id, status: nextStatus, paymentStatus: nextPay });
        U.closeModal();
        hydrateOrdersDom();
        U.showToast({ title: 'Order Updated', message: o.orderNumber + ' status saved.', type: 'success' });
      });
    });
  };

  /* ========================================================================
     6. CUSTOMERS CRM
     ======================================================================== */
  function hydrateCustomersDom() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var custs = state.customers;
    var ltv = custs.reduce(function (s, c) { return s + c.totalSpending; }, 0);
    var totalOrders = custs.reduce(function (s, c) { return s + c.ordersCount; }, 0) || 1;
    var vip = custs.filter(function (c) { return c.tier === 'Platinum' || c.tier === 'Gold'; }).length;

    $('#cust-kpi-total').text(String(custs.length));
    $('#cust-kpi-vip').text(String(vip));
    $('#cust-kpi-ltv').text(U.formatCurrency(ltv, symbol));
    $('#cust-kpi-aov').text(U.formatCurrency(Math.round(ltv / totalOrders), symbol));

    U.destroyDataTable('#table-customers');
    $('#customers-tbody').html(custs.map(function (c) {
      var tObj = state.loyaltyTiers.find(function (t) { return t.name === c.tier; });
      return (
        '<tr>' +
          '<td><div class="flex items-center gap-2.5"><img src="' + (c.avatar || Data.ASSET_IMAGES.adminAvatar) + '" class="w-9 h-9 rounded-full object-cover border border-border" />' +
          '<div><div class="font-bold text-xs text-text">' + U.escapeHtml(c.name) + '</div><div class="text-[11px] text-muted">' + U.escapeHtml(c.email) + '</div></div></div></td>' +
          '<td class="font-mono text-xs text-muted">' + U.escapeHtml(c.phone) + '</td>' +
          '<td><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ' + (tObj ? tObj.badgeBg + ' ' + tObj.badgeColor : '') + '">' + c.tier + '</span></td>' +
          '<td class="tabular-nums font-semibold text-xs">' + c.ordersCount + '</td>' +
          '<td data-order="' + c.totalSpending + '" class="tabular-nums font-bold text-xs">' + U.formatCurrency(c.totalSpending, symbol) + '</td>' +
          '<td class="text-xs text-muted">' + U.escapeHtml(c.lastOrderDate) + '</td>' +
          '<td class="text-right"><button type="button" class="cust-view-btn btn btn-secondary btn-sm text-xs" data-id="' + c.id + '">Profile</button></td>' +
        '</tr>'
      );
    }).join(''));

    U.initDataTable('#table-customers', { order: [[4, 'desc']], columnDefs: [{ orderable: false, targets: [6] }] });
  }

  global.AuraViews.handlers.customers = function () {
    hydrateCustomersDom();

    $('#btn-add-customer').off('click').on('click', function () {
      U.openModal({
        title: 'Add New Loyalty Customer',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            U.renderImageUploadField({ id: 'nc-avatar', label: 'Foto Profil Member', value: Data.ASSET_IMAGES.adminAvatar, square: true, hint: 'Upload foto pelanggan (opsional)' }) +
            '<div><label class="form-label">Full Name</label><input id="nc-name" type="text" class="form-input" placeholder="Contoh: Rina Kartika" /></div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="form-label">Email</label><input id="nc-email" type="email" class="form-input" placeholder="rina@mail.com" /></div>' +
              '<div><label class="form-label">Phone</label><input id="nc-phone" type="text" class="form-input" placeholder="+62 812..." /></div>' +
            '</div>' +
          '</div>',
        footerHtml: '<button type="button" id="nc-save-btn" class="btn btn-primary btn-sm">Create Member</button>'
      });
      var custAvatarUp = U.bindImageUploadField('nc-avatar');
      $('#nc-save-btn').on('click', function () {
        var name = String($('#nc-name').val() || '').trim();
        if (!name) return;
        var newC = {
          id: 'cust-' + Date.now(),
          name: name,
          email: String($('#nc-email').val() || 'member@store.id'),
          phone: String($('#nc-phone').val() || '+62 812-0000-0000'),
          avatar: custAvatarUp.getValue() || Data.ASSET_IMAGES.adminAvatar,
          ordersCount: 0,
          totalSpending: 0,
          lastOrderDate: new Date().toISOString().slice(0, 10),
          status: 'Active',
          tier: 'Bronze',
          loyaltyPoints: 50,
          stampsCount: 0,
          stampHistory: [],
          claimedMilestones: [],
          joinDate: new Date().toISOString().slice(0, 10)
        };
        Store.setState({ customers: [newC].concat(Store.getState().customers) });
        U.closeModal();
        hydrateCustomersDom();
        U.showToast({ title: 'Member Created', message: name + ' (+50 Welcome Points) added.', type: 'success' });
      });
    });

    function openCustomerProfileModal(customerId, initialTab) {
      var state = Store.getState();
      var c = state.customers.find(function (x) { return x.id === customerId; });
      if (!c) return;
      var activeTab = initialTab || 'info';
      var symbol = state.currentClient.currencySymbol;
      var totalSlots = (state.loyaltyV2 && state.loyaltyV2.totalSlots) || 30;
      var totalStamps = typeof c.stampsCount === 'number' ? c.stampsCount : (c.ordersCount || 0);
      var stampsInCycle = totalStamps === 0 ? 0 : ((totalStamps - 1) % totalSlots) + 1;

      var tiers = state.loyaltyTiers || [];
      var curTier = tiers.find(function (t) { return t.name === c.tier; }) || tiers[0] || { name: c.tier, minPoints: 0 };
      var curTierIdx = tiers.findIndex(function (t) { return t.name === curTier.name; });
      var nextTier = curTierIdx >= 0 && curTierIdx < tiers.length - 1 ? tiers[curTierIdx + 1] : null;
      var tierPct = nextTier
        ? Math.min(100, Math.round(((c.loyaltyPoints - curTier.minPoints) / Math.max(1, nextTier.minPoints - curTier.minPoints)) * 100))
        : 100;

      var custOrders = state.orders.filter(function (o) {
        return o.customerEmail === c.email || o.customerName === c.name;
      });
      var statusCls = { Completed: 'badge-success', Shipped: 'badge-info', Processing: 'badge-warning', Pending: 'badge-neutral', Cancelled: 'badge-danger' };

      var ordersSectionHtml = custOrders.length === 0
        ? '<div class="p-8 text-center rounded-xl border border-dashed border-border text-xs text-muted">Pelanggan ini belum memiliki riwayat pesanan di sistem.</div>'
        : '<div class="card overflow-hidden"><div class="table-container">' +
            '<table id="table-customer-orders" class="data-table w-full">' +
              '<thead>' +
                '<tr>' +
                  '<th>Order #</th>' +
                  '<th>Tanggal</th>' +
                  '<th>Metode</th>' +
                  '<th>Item</th>' +
                  '<th>Total</th>' +
                  '<th>Status</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                custOrders.map(function (o) {
                  return (
                    '<tr>' +
                      '<td class="font-mono font-bold text-xs text-primary">' + U.escapeHtml(o.orderNumber) + '</td>' +
                      '<td class="text-xs text-muted tabular-nums">' + U.escapeHtml(o.date) + '</td>' +
                      '<td class="text-xs">' + U.escapeHtml(o.paymentMethod) + '</td>' +
                      '<td class="text-xs tabular-nums">' + o.itemsCount + ' item</td>' +
                      '<td data-order="' + o.grandTotal + '" class="font-bold text-xs tabular-nums">' + U.formatCurrency(o.grandTotal, symbol) + '</td>' +
                      '<td><span class="badge ' + (statusCls[o.status] || 'badge-neutral') + '">' + U.escapeHtml(o.status) + '</span></td>' +
                    '</tr>'
                  );
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div></div>';

      var tabBtnHtml = function (tabKey, label, badgeText) {
        var isOn = activeTab === tabKey;
        return (
          '<button type="button" class="cust-prof-tab-btn inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ' +
            (isOn ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-muted hover:text-text hover:bg-surface-hover') + '" data-tab="' + tabKey + '">' +
            '<span>' + label + '</span>' +
            (badgeText !== undefined && badgeText !== '' ? '<span class="px-1.5 py-0.5 rounded bg-surface-subtle border border-border text-[10px] font-mono">' + U.escapeHtml(String(badgeText)) + '</span>' : '') +
          '</button>'
        );
      };

      U.destroyDataTable('#table-customer-orders');
      U.openModal({
        title: 'Customer Profile: ' + c.name,
        size: 'xl',
        bodyHtml:
          '<div id="cust-profile-modal-body" class="space-y-4 text-xs">' +
            '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border">' +
              '<div class="flex items-center gap-4">' +
                '<div class="relative shrink-0">' +
                  '<img id="cust-prof-avatar-img" src="' + (c.avatar || Data.ASSET_IMAGES.adminAvatar) + '" class="w-16 h-16 rounded-full object-cover border-2 border-primary cursor-pointer" />' +
                  '<input type="file" id="cust-prof-avatar-file" accept="image/*" class="hidden" />' +
                  '<button type="button" id="cust-prof-avatar-btn" class="mt-1 block w-full text-center text-[10px] font-semibold text-primary hover:underline">Ganti Foto</button>' +
                '</div>' +
                '<div>' +
                  '<div class="flex items-center gap-2 flex-wrap">' +
                    '<h4 class="font-bold text-base text-text">' + U.escapeHtml(c.name) + '</h4>' +
                    '<span class="badge badge-primary">' + U.escapeHtml(c.tier) + '</span>' +
                    '<span class="badge ' + (c.status === 'Active' ? 'badge-success' : 'badge-neutral') + '">' + U.escapeHtml(c.status || 'Active') + '</span>' +
                  '</div>' +
                  '<p class="text-muted mt-0.5">' + U.escapeHtml(c.email) + ' · ' + U.escapeHtml(c.phone) + '</p>' +
                  '<p class="text-[11px] text-muted mt-0.5">Member sejak ' + U.escapeHtml(c.joinDate || '-') + ' · Order terakhir ' + U.escapeHtml(c.lastOrderDate || '-') + '</p>' +
                '</div>' +
              '</div>' +
              '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center shrink-0">' +
                '<div class="p-2 px-3 bg-surface-subtle rounded-lg border border-border"><div class="text-[10px] text-muted uppercase">Order</div><div class="font-bold text-sm font-mono">' + custOrders.length + '</div></div>' +
                '<div class="p-2 px-3 bg-surface-subtle rounded-lg border border-border"><div class="text-[10px] text-muted uppercase">Poin</div><div class="font-bold text-sm font-mono">' + U.formatNumber(c.loyaltyPoints) + '</div></div>' +
                '<div class="p-2 px-3 bg-surface-subtle rounded-lg border border-border"><div class="text-[10px] text-muted uppercase">Belanja</div><div class="font-bold text-sm tabular-nums">' + U.formatCurrency(c.totalSpending, symbol) + '</div></div>' +
                '<div class="p-2 px-3 bg-surface-subtle rounded-lg border border-border"><div class="text-[10px] text-muted uppercase">Stamp</div><div class="font-bold text-sm text-emerald-600 font-mono">' + stampsInCycle + '/' + totalSlots + '</div></div>' +
              '</div>' +
            '</div>' +

            '<div id="cust-prof-tabs" class="flex flex-wrap items-center border-b border-border -mx-1">' +
              tabBtnHtml('info', 'Info Customer') +
              tabBtnHtml('orders', 'List Transaksi', custOrders.length) +
              tabBtnHtml('loyalty', 'Loyalty', stampsInCycle + '/' + totalSlots) +
            '</div>' +

            '<div id="cust-tab-info" class="cust-prof-panel space-y-4 ' + (activeTab === 'info' ? '' : 'hidden') + '">' +
              '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
                '<div><label class="form-label text-xs">Nama Lengkap</label><input id="cp-name" type="text" class="form-input text-xs" value="' + U.escapeHtml(c.name) + '" /></div>' +
                '<div><label class="form-label text-xs">Email</label><input id="cp-email" type="email" class="form-input text-xs" value="' + U.escapeHtml(c.email) + '" /></div>' +
                '<div><label class="form-label text-xs">Nomor Telepon / WhatsApp</label><input id="cp-phone" type="text" class="form-input text-xs" value="' + U.escapeHtml(c.phone) + '" /></div>' +
                '<div class="grid grid-cols-2 gap-2">' +
                  '<div><label class="form-label text-xs">Tier Member</label><select id="cp-tier" class="form-select text-xs">' +
                    ['Bronze', 'Silver', 'Gold', 'Platinum'].map(function (tr) {
                      return '<option value="' + tr + '" ' + (c.tier === tr ? 'selected' : '') + '>' + tr + '</option>';
                    }).join('') +
                  '</select></div>' +
                  '<div><label class="form-label text-xs">Status Akun</label><select id="cp-status" class="form-select text-xs">' +
                    '<option value="Active" ' + ((c.status || 'Active') === 'Active' ? 'selected' : '') + '>Active</option>' +
                    '<option value="Inactive" ' + (c.status === 'Inactive' ? 'selected' : '') + '>Inactive</option>' +
                  '</select></div>' +
                '</div>' +
              '</div>' +
              '<div><label class="form-label text-xs">Alamat Lengkap</label><textarea id="cp-address" class="form-textarea h-16 text-xs" placeholder="Alamat pengiriman pelanggan...">' + U.escapeHtml(c.address || '') + '</textarea></div>' +
              '<div><label class="form-label text-xs">Catatan Admin</label><textarea id="cp-notes" class="form-textarea h-14 text-xs" placeholder="Preferensi produk, alergi, atau catatan VIP...">' + U.escapeHtml(c.notes || '') + '</textarea></div>' +
              '<div class="flex items-center justify-end gap-2 pt-1">' +
                '<button type="button" id="cp-save-info-btn" class="btn btn-primary btn-sm text-xs">Simpan Info Customer</button>' +
              '</div>' +
            '</div>' +

            '<div id="cust-tab-orders" class="cust-prof-panel space-y-3 ' + (activeTab === 'orders' ? '' : 'hidden') + '">' +
              '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-surface-subtle border border-border">' +
                '<div>' +
                  '<div class="text-xs font-bold text-text">Riwayat Transaksi Member</div>' +
                  '<div class="text-[11px] text-muted">Menampilkan ' + custOrders.length + ' transaksi dengan total belanja ' + U.formatCurrency(c.totalSpending, symbol) + '.</div>' +
                '</div>' +
                '<span class="badge badge-info self-start sm:self-auto">Synced with POS &amp; Orders</span>' +
              '</div>' +
              ordersSectionHtml +
            '</div>' +

            '<div id="cust-tab-loyalty" class="cust-prof-panel space-y-4 ' + (activeTab === 'loyalty' ? '' : 'hidden') + '">' +
              '<div class="p-4 rounded-xl border border-border bg-surface-subtle space-y-2.5">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div>' +
                    '<div class="text-xs font-bold text-text">Status Tier &amp; Poin Loyalty</div>' +
                    '<div class="text-[11px] text-muted">' +
                      (nextTier
                        ? 'Butuh ' + U.formatNumber(Math.max(0, nextTier.minPoints - c.loyaltyPoints)) + ' poin lagi untuk naik ke tier ' + nextTier.name
                        : 'Sudah berada di tier tertinggi!') +
                    '</div>' +
                  '</div>' +
                  '<div class="flex items-center gap-2">' +
                    '<span class="badge badge-primary">' + U.escapeHtml(c.tier) + '</span>' +
                    '<span class="font-mono font-bold text-xs text-text">' + U.formatNumber(c.loyaltyPoints) + ' pts</span>' +
                  '</div>' +
                '</div>' +
                '<div class="w-full h-2 rounded-full bg-surface border border-border overflow-hidden">' +
                  '<div class="h-full bg-primary rounded-full transition-all duration-300" style="width:' + tierPct + '%"></div>' +
                '</div>' +
              '</div>' +
              '<div class="space-y-2">' +
                '<div class="flex items-center justify-between">' +
                  '<div>' +
                    '<h5 class="text-sm font-bold text-text">Loyalty Card Pencapaian (Kalender Stamp ' + totalSlots + ' Kotak)</h5>' +
                    '<p class="text-[11px] text-muted">Total akumulasi ' + totalStamps + ' order tercatat dengan stempel logo ' + U.escapeHtml(state.currentClient.name) + '.</p>' +
                  '</div>' +
                '</div>' +
                buildLoyaltyStampCalendarHtml(c, { compact: true, allowClaimToggle: true }) +
              '</div>' +
            '</div>' +
          '</div>',
        footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Tutup</button>'
      });

      var ordersTableInited = false;
      var ensureOrdersTableInit = function () {
        if (custOrders.length === 0) return;
        if (!ordersTableInited) {
          ordersTableInited = true;
          U.initDataTable('#table-customer-orders', {
            pageLength: 5,
            lengthMenu: [5, 10, 25],
            order: [[1, 'desc']]
          });
        } else if ($.fn.DataTable && $.fn.DataTable.isDataTable('#table-customer-orders')) {
          $('#table-customer-orders').DataTable().columns.adjust().draw(false);
        }
      };

      if (activeTab === 'orders') {
        ensureOrdersTableInit();
      }

      $('#cust-prof-tabs').off('click', '.cust-prof-tab-btn').on('click', '.cust-prof-tab-btn', function () {
        var nextTab = $(this).data('tab');
        activeTab = nextTab;
        $('#cust-prof-tabs .cust-prof-tab-btn').each(function () {
          var isOn = $(this).data('tab') === nextTab;
          $(this)
            .toggleClass('border-primary text-primary bg-primary/5', isOn)
            .toggleClass('border-transparent text-muted hover:text-text hover:bg-surface-hover', !isOn);
        });
        $('.cust-prof-panel').addClass('hidden');
        $('#cust-tab-' + nextTab).removeClass('hidden');
        if (nextTab === 'orders') {
          ensureOrdersTableInit();
        }
      });

      $('#cp-save-info-btn').off('click').on('click', function () {
        var nextName = String($('#cp-name').val() || '').trim();
        if (!nextName) {
          U.showToast({ title: 'Nama Wajib Diisi', message: 'Mohon isi nama pelanggan.', type: 'warning' });
          return;
        }
        var nextEmail = String($('#cp-email').val() || '').trim();
        var nextPhone = String($('#cp-phone').val() || '').trim();
        var nextTierVal = String($('#cp-tier').val() || c.tier);
        var nextStatusVal = String($('#cp-status').val() || 'Active');
        var nextAddr = String($('#cp-address').val() || '').trim();
        var nextNotes = String($('#cp-notes').val() || '').trim();

        var nextCusts = Store.getState().customers.map(function (item) {
          if (item.id === c.id) {
            return Object.assign({}, item, {
              name: nextName,
              email: nextEmail,
              phone: nextPhone,
              tier: nextTierVal,
              status: nextStatusVal,
              address: nextAddr,
              notes: nextNotes
            });
          }
          return item;
        });
        var posCust = Store.getState().posCustomer;
        var nextPosCust = posCust && posCust.id === c.id
          ? nextCusts.find(function (x) { return x.id === c.id; })
          : posCust;
        Store.setState({ customers: nextCusts, posCustomer: nextPosCust });
        syncCommerceToPhp('customer_save', {
          customerRef: c.id,
          name: nextName,
          email: nextEmail,
          phone: nextPhone,
          tier: nextTierVal,
          loyaltyPoints: c.loyaltyPoints || 0,
          stampsCount: c.stampsCount || 0,
          ordersCount: c.ordersCount || 0,
          totalSpending: c.totalSpending || 0,
          status: nextStatusVal,
          address: nextAddr,
          notes: nextNotes
        });
        hydrateCustomersDom();
        U.showToast({ title: 'Profil Disimpan', message: 'Data ' + nextName + ' berhasil diperbarui.', type: 'success' });
        openCustomerProfileModal(c.id, 'info');
      });

      $('#cust-prof-avatar-btn, #cust-prof-avatar-img').off('click').on('click', function () {
        $('#cust-prof-avatar-file').trigger('click');
      });
      $('#cust-prof-avatar-file').off('change').on('change', function () {
        var file = this.files && this.files[0];
        if (!file) return;
        U.readImageFileAsDataUrl(file, 480, function (dataUrl) {
          var nextCusts = Store.getState().customers.map(function (item) {
            return item.id === c.id ? Object.assign({}, item, { avatar: dataUrl }) : item;
          });
          Store.setState({ customers: nextCusts });
          $('#cust-prof-avatar-img').attr('src', dataUrl);
          hydrateCustomersDom();
          U.showToast({ title: 'Foto Profil Diperbarui', message: 'Foto member ' + c.name + ' disimpan.', type: 'success' });
        });
      });

      $('#cust-profile-modal-body').off('click', '.lv2-claim-toggle-btn').on('click', '.lv2-claim-toggle-btn', function (e) {
        e.stopPropagation();
        var cid = $(this).data('cust-id');
        var slot = Number($(this).data('slot'));
        Store.toggleClaimCustomerMilestone(cid, slot);
        U.showToast({ title: 'Status Hadiah Diperbarui', message: 'Klaim hadiah kotak #' + slot + ' disimpan.', type: 'success', duration: 1800 });
        openCustomerProfileModal(cid, 'loyalty');
      });
    }

    $('#table-customers').off('click', '.cust-view-btn').on('click', '.cust-view-btn', function () {
      openCustomerProfileModal($(this).data('id'), 'info');
    });
  };

  /* ========================================================================
     7. PROMOTIONS
     ======================================================================== */
  function hydratePromotionsDom() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var statusCls = { Active: 'badge-success', Scheduled: 'badge-info', Expired: 'badge-neutral' };
    U.destroyDataTable('#table-promotions');
    $('#promotions-tbody').html(state.promotions.map(function (p) {
      var valText = p.type === 'Percentage' ? p.value + '% OFF' : U.formatCurrency(p.value, symbol);
      return (
        '<tr>' +
          '<td class="font-mono font-bold text-xs text-primary">' + U.escapeHtml(p.code) + '</td>' +
          '<td class="font-bold text-xs">' + valText + ' <span class="text-muted font-normal">(' + p.type + ')</span></td>' +
          '<td class="tabular-nums text-xs">' + U.formatCurrency(p.minSpend, symbol) + '</td>' +
          '<td class="text-xs font-mono">' + p.usageCount + ' / ' + p.usageLimit + '</td>' +
          '<td class="text-xs text-muted">' + p.startDate + ' → ' + p.endDate + '</td>' +
          '<td><span class="badge ' + (statusCls[p.status] || 'badge-neutral') + '">' + p.status + '</span></td>' +
          '<td class="text-right"><button type="button" class="promo-del-btn btn btn-ghost btn-sm text-rose-500 text-xs" data-id="' + p.id + '">Delete</button></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-promotions', { columnDefs: [{ orderable: false, targets: [6] }] });
  }

  global.AuraViews.handlers.promotions = function () {
    hydratePromotionsDom();
    $('#btn-create-promo').off('click').on('click', function () {
      U.openModal({
        title: 'Create Discount Coupon',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="form-label">Coupon Code</label><input id="pr-code" type="text" class="form-input font-mono uppercase" placeholder="PROMO20" /></div>' +
              '<div><label class="form-label">Type</label><select id="pr-type" class="form-select"><option>Percentage</option><option>Fixed Amount</option></select></div>' +
            '</div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="form-label">Discount Value</label><input id="pr-val" type="number" class="form-input" value="15" /></div>' +
              '<div><label class="form-label">Min Spend (Rp)</label><input id="pr-min" type="number" class="form-input" value="250000" /></div>' +
            '</div>' +
          '</div>',
        footerHtml: '<button type="button" id="pr-save-btn" class="btn btn-primary btn-sm">Publish Coupon</button>'
      });
      $('#pr-save-btn').on('click', function () {
        var code = String($('#pr-code').val() || '').trim().toUpperCase();
        if (!code) return;
        var newP = {
          id: 'promo-' + Date.now(),
          code: code,
          type: String($('#pr-type').val()),
          value: Number($('#pr-val').val()) || 10,
          minSpend: Number($('#pr-min').val()) || 0,
          usageCount: 0,
          usageLimit: 500,
          startDate: '2026-10-01',
          endDate: '2026-12-31',
          status: 'Active'
        };
        Store.setState({ promotions: [newP].concat(Store.getState().promotions) });
        syncCommerceToPhp('promotion_save', Object.assign({ promoRef: newP.id }, newP));
        U.closeModal();
        hydratePromotionsDom();
        U.showToast({ title: 'Coupon Created', message: code + ' is now active.', type: 'success' });
      });
    });

    $('#table-promotions').off('click', '.promo-del-btn').on('click', '.promo-del-btn', function () {
      var id = $(this).data('id');
      Store.setState({ promotions: Store.getState().promotions.filter(function (p) { return p.id !== id; }) });
      syncCommerceToPhp('promotion_delete', { promoRef: id });
      hydratePromotionsDom();
      U.showToast({ title: 'Coupon Dihapus', message: 'Kupon promo dihapus.', type: 'info' });
    });
  };

  /* ========================================================================
     8. SALES & DAILY REPORTS
     ======================================================================== */
  global.AuraViews.handlers.reports = function () {
    var symbol = Store.getState().currentClient.currencySymbol;
    var report = Data.MOCK_OCTOBER_REPORT;
    var totalRev = report.reduce(function (s, r) { return s + r.revenue; }, 0);
    var totalOrd = report.reduce(function (s, r) { return s + r.orders; }, 0);
    var totalItems = report.reduce(function (s, r) { return s + r.itemsSold; }, 0);
    var totalCosts = report.reduce(function (s, r) { return s + r.cogs + r.expenses; }, 0);
    var totalProfit = report.reduce(function (s, r) { return s + r.netProfit; }, 0);

    $('#rep-kpi-revenue').text(U.formatCurrency(totalRev, symbol));
    $('#rep-kpi-orders').text(U.formatNumber(totalOrd));
    $('#rep-kpi-items').text(U.formatNumber(totalItems) + ' items sold');
    $('#rep-kpi-costs').text(U.formatCurrency(totalCosts, symbol));
    $('#rep-kpi-profit').text(U.formatCurrency(totalProfit, symbol));

    var rawChannels = $('#rep-payment-channels .rep-channel-card').map(function () {
      var $c = $(this);
      return {
        name: String($c.attr('data-name') || ''),
        pct: String($c.attr('data-pct') || '0%'),
        ratio: Number($c.attr('data-ratio') || 0)
      };
    }).get();
    var channels = rawChannels.map(function (c) {
      return { name: c.name, pct: c.pct, val: totalRev * (Number(c.ratio) || 0) };
    });
    $('#rep-payment-channels').html(channels.map(function (c) {
      return '<div class="rep-channel-card p-3 bg-surface-subtle rounded-xl border border-border" data-name="' + U.escapeHtml(c.name) + '" data-pct="' + U.escapeHtml(c.pct) + '" data-ratio="' + (totalRev ? (c.val / totalRev).toFixed(2) : '0') + '"><div class="text-muted mb-1">' + U.escapeHtml(c.name) + '</div><div class="font-bold text-text tabular-nums">' + U.formatCurrency(Math.round(c.val), symbol) + '</div><div class="text-[11px] text-primary font-semibold mt-0.5">' + U.escapeHtml(c.pct) + ' share</div></div>';
    }).join(''));

    $('#daily-reports-tbody').html(report.map(function (r) {
      return (
        '<tr>' +
          '<td class="font-semibold text-xs" data-order="' + r.dayNumber + '">' + r.date + '</td>' +
          '<td class="tabular-nums text-xs">' + r.orders + '</td>' +
          '<td class="tabular-nums text-xs">' + r.itemsSold + '</td>' +
          '<td class="tabular-nums text-xs font-semibold" data-order="' + r.revenue + '">' + U.formatCurrency(r.revenue, symbol) + '</td>' +
          '<td class="tabular-nums text-xs text-rose-500">-' + U.formatCurrency(r.discount, symbol) + '</td>' +
          '<td class="tabular-nums text-xs text-muted">' + U.formatCurrency(r.cogs, symbol) + '</td>' +
          '<td class="tabular-nums text-xs text-muted">' + U.formatCurrency(r.expenses, symbol) + '</td>' +
          '<td class="text-right tabular-nums text-xs font-bold text-emerald-600" data-order="' + r.netProfit + '">' + U.formatCurrency(r.netProfit, symbol) + '</td>' +
        '</tr>'
      );
    }).join(''));
    $('#daily-reports-tfoot').html(
      '<tr class="bg-surface-subtle font-bold text-xs">' +
        '<td>31-Day Total</td><td>' + U.formatNumber(totalOrd) + '</td><td>' + U.formatNumber(totalItems) + '</td>' +
        '<td>' + U.formatCurrency(totalRev, symbol) + '</td><td>—</td><td>—</td><td>—</td>' +
        '<td class="text-right text-emerald-600">' + U.formatCurrency(totalProfit, symbol) + '</td>' +
      '</tr>'
    );

    U.initDataTable('#table-daily-reports', { pageLength: 10, order: [[0, 'asc']] });

    $('#btn-export-report-csv').off('click').on('click', function () {
      var rows = report.map(function (r) { return [r.date, r.orders, r.itemsSold, r.revenue, r.discount, r.cogs, r.expenses, r.netProfit]; });
      U.downloadCSV('monthly_report_oct_2026.csv', ['Date', 'Orders', 'Items', 'Revenue', 'Discount', 'COGS', 'Expenses', 'Net Profit'], rows);
      U.showToast({ title: 'Report Exported', message: 'Monthly financial CSV downloaded.', type: 'success' });
    });
  };

  /* ========================================================================
     9. PROFIT & LOSS STATEMENT (P&L)
     ======================================================================== */
  global.AuraViews.handlers['profit-loss'] = function () {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var report = Data.MOCK_OCTOBER_REPORT;
    var grossSales = report.reduce(function (s, r) { return s + r.revenue; }, 0);
    var discounts = report.reduce(function (s, r) { return s + r.discount; }, 0);
    var netSales = grossSales - discounts;
    var cogs = report.reduce(function (s, r) { return s + r.cogs; }, 0);
    var grossProfit = netSales - cogs;
    var opex = state.expenses.reduce(function (s, e) { return s + e.amount; }, 0);
    var netIncome = grossProfit - opex;

    $('#pnl-net-sales').text(U.formatCurrency(netSales, symbol));
    $('#pnl-gross-profit').text(U.formatCurrency(grossProfit, symbol));
    $('#pnl-opex-total').text(U.formatCurrency(opex, symbol));
    $('#pnl-net-income').text(U.formatCurrency(netIncome, symbol));

    $('#pnl-ledger-body').html(
      '<div class="space-y-2">' +
        '<div class="font-bold uppercase text-primary text-[11px] tracking-wider">1. Operating Revenue</div>' +
        '<div class="flex justify-between py-1.5 border-b border-border"><span>Gross Omnichannel &amp; POS Sales</span><span class="font-mono font-semibold">' + U.formatCurrency(grossSales, symbol) + '</span></div>' +
        '<div class="flex justify-between py-1.5 border-b border-border text-rose-500"><span>Less: Promotional Coupons &amp; Loyalty Redemptions</span><span class="font-mono">-' + U.formatCurrency(discounts, symbol) + '</span></div>' +
        '<div class="flex justify-between py-2 font-bold text-sm"><span>Net Revenue</span><span class="font-mono">' + U.formatCurrency(netSales, symbol) + '</span></div>' +
      '</div>' +
      '<div class="space-y-2 pt-3">' +
        '<div class="font-bold uppercase text-amber-600 text-[11px] tracking-wider">2. Cost of Goods Sold (COGS)</div>' +
        '<div class="flex justify-between py-1.5 border-b border-border text-rose-500"><span>Direct Product Inventory &amp; Packaging Cost</span><span class="font-mono">-' + U.formatCurrency(cogs, symbol) + '</span></div>' +
        '<div class="flex justify-between py-2 font-bold text-sm"><span>Gross Profit (' + Math.round((grossProfit / netSales) * 100) + '% Margin)</span><span class="font-mono text-amber-600">' + U.formatCurrency(grossProfit, symbol) + '</span></div>' +
      '</div>' +
      '<div class="space-y-2 pt-3">' +
        '<div class="font-bold uppercase text-rose-600 text-[11px] tracking-wider">3. Operating Expenses (OpEx)</div>' +
        state.expenses.map(function (e) {
          return '<div class="flex justify-between py-1 border-b border-border/60 text-muted"><span>' + U.escapeHtml(e.name) + '</span><span class="font-mono">-' + U.formatCurrency(e.amount, symbol) + '</span></div>';
        }).join('') +
        '<div class="flex justify-between py-3 mt-2 bg-emerald-500/10 px-4 rounded-xl border border-emerald-500/20 font-black text-base text-emerald-600"><span>Net Income (EBITDA / Bottom Line)</span><span class="font-mono">' + U.formatCurrency(netIncome, symbol) + '</span></div>' +
      '</div>'
    );

    $('#btn-export-pnl-csv').off('click').on('click', function () {
      U.downloadCSV('auramaster_pnl_oct_2026.csv', ['Line Item', 'Amount (IDR)'], [
        ['Gross Sales', grossSales], ['Discounts', -discounts], ['Net Revenue', netSales],
        ['COGS', -cogs], ['Gross Profit', grossProfit], ['Operating Expenses', -opex], ['Net Income', netIncome]
      ]);
      U.showToast({ title: 'P&L Exported', message: 'Income statement CSV downloaded.', type: 'success' });
    });
  };

  /* ========================================================================
     10. EXPENSE MANAGER
     ======================================================================== */
  function hydrateExpensesDom() {
    var state = Store.getState();
    var symbol = state.currentClient.currencySymbol;
    var exps = state.expenses;
    var total = exps.reduce(function (s, e) { return s + e.amount; }, 0);
    $('#exp-kpi-total').text(U.formatCurrency(total, symbol));
    $('#exp-kpi-count').text(String(exps.length));

    U.destroyDataTable('#table-expenses');
    $('#expenses-tbody').html(exps.map(function (e) {
      return (
        '<tr>' +
          '<td><div class="font-semibold text-xs text-text">' + U.escapeHtml(e.name) + '</div><div class="text-[11px] text-muted">' + U.escapeHtml(e.notes) + '</div></td>' +
          '<td><span class="badge badge-neutral">' + U.escapeHtml(e.category) + '</span></td>' +
          '<td class="text-xs text-muted tabular-nums">' + U.escapeHtml(e.date) + '</td>' +
          '<td data-order="' + e.amount + '" class="font-bold text-xs text-rose-600 tabular-nums">' + U.formatCurrency(e.amount, symbol) + '</td>' +
          '<td><span class="badge badge-success">' + U.escapeHtml(e.status) + '</span></td>' +
          '<td class="text-right"><button type="button" class="exp-del-btn btn btn-ghost btn-sm text-rose-500 text-xs" data-id="' + e.id + '">Delete</button></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-expenses', { order: [[2, 'desc']], columnDefs: [{ orderable: false, targets: [5] }] });
  }

  global.AuraViews.handlers.expenses = function () {
    hydrateExpensesDom();
    $('#btn-log-expense').off('click').on('click', function () {
      U.openModal({
        title: 'Log Operational Expense',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            '<div><label class="form-label">Description</label><input id="ex-name" type="text" class="form-input" placeholder="e.g. TikTok Ads Campaign" /></div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="form-label">Category</label><select id="ex-cat" class="form-select"><option>Marketing</option><option>Hosting</option><option>Packaging</option><option>Shipping</option><option>Operational</option></select></div>' +
              '<div><label class="form-label">Amount (Rp)</label><input id="ex-amt" type="number" class="form-input" value="1500000" /></div>' +
            '</div>' +
            '<div><label class="form-label">Notes</label><input id="ex-notes" type="text" class="form-input" placeholder="Optional approval notes" /></div>' +
          '</div>',
        footerHtml: '<button type="button" id="ex-save-btn" class="btn btn-primary btn-sm">Log Expense</button>'
      });
      $('#ex-save-btn').on('click', function () {
        var name = String($('#ex-name').val() || '').trim();
        if (!name) return;
        var newE = {
          id: 'exp-' + Date.now(),
          name: name,
          category: String($('#ex-cat').val()),
          amount: Number($('#ex-amt').val()) || 0,
          date: new Date().toISOString().slice(0, 10),
          notes: String($('#ex-notes').val() || 'Logged via Expense Manager.'),
          status: 'Approved'
        };
        Store.setState({ expenses: [newE].concat(Store.getState().expenses) });
        syncCommerceToPhp('expense_save', Object.assign({ expenseRef: newE.id }, newE));
        U.closeModal();
        hydrateExpensesDom();
        U.showToast({ title: 'Expense Logged', message: name + ' added to ledger.', type: 'success' });
      });
    });

    $('#table-expenses').off('click', '.exp-del-btn').on('click', '.exp-del-btn', function () {
      var id = $(this).data('id');
      Store.setState({ expenses: Store.getState().expenses.filter(function (e) { return e.id !== id; }) });
      syncCommerceToPhp('expense_delete', { expenseRef: id });
      hydrateExpensesDom();
      U.showToast({ title: 'Expense Dihapus', message: 'Data pengeluaran dihapus.', type: 'info' });
    });
  };
})(window, window.jQuery);
