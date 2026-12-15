/**
 * AuraMaster - Pure HTML5 DOM Extractor
 * Membaca seluruh data awal & konfigurasi langsung dari elemen HTML nyata
 * (components/*.html & pages/*.html) menggunakan DOMParser tanpa hardcoded JSON di JS.
 */
(function (global) {
  'use strict';

  function parseDoc(htmlStr) {
    if (!htmlStr || typeof DOMParser === 'undefined') return null;
    try {
      return new DOMParser().parseFromString(String(htmlStr), 'text/html');
    } catch (err) {
      return null;
    }
  }

  function parseJsonAttr(val, fallback) {
    if (!val) return fallback;
    try {
      return JSON.parse(val);
    } catch (err) {
      return fallback;
    }
  }

  function attr(el, name, defVal) {
    if (!el || !el.getAttribute) return defVal;
    var v = el.getAttribute(name);
    return v === null ? defVal : v;
  }

  function numAttr(el, name, defVal) {
    var v = attr(el, name, '');
    if (v === '') return defVal;
    var n = Number(v);
    return isNaN(n) ? defVal : n;
  }

  function optNumAttr(el, name) {
    var v = attr(el, name, '');
    if (v === '') return undefined;
    var n = Number(v);
    return isNaN(n) ? undefined : n;
  }

  function textOf(el, selector, defVal) {
    if (!el || !el.querySelector) return defVal || '';
    var target = selector ? el.querySelector(selector) : el;
    return target ? String(target.textContent || '').trim() : (defVal || '');
  }

  function resolveProductItems(items, productsById) {
    return (items || []).map(function (entry) {
      var prod = entry.product || (entry.productId ? productsById[entry.productId] : null);
      if (!prod) return null;
      var resolved = {
        product: prod,
        quantity: Number(entry.quantity) || 1
      };
      if (entry.notes !== undefined) resolved.notes = entry.notes;
      return resolved;
    }).filter(Boolean);
  }

  function parseAdminUsers(rootEl) {
    var scope = rootEl || document;
    if (!scope || !scope.querySelectorAll) return [];
    var rows = scope.querySelectorAll('#admin-users-tbody tr[data-id]');
    return Array.prototype.map.call(rows, function (tr) {
      return {
        id: attr(tr, 'data-id', ''),
        name: attr(tr, 'data-name', ''),
        email: attr(tr, 'data-email', ''),
        role: attr(tr, 'data-role', 'Staff'),
        twoFa: attr(tr, 'data-two-fa', 'Enabled'),
        active: attr(tr, 'data-active', 'Active'),
        status: attr(tr, 'data-status', 'Active'),
        avatar: attr(tr, 'data-avatar', '')
      };
    });
  }

  var Data = {
    ASSET_IMAGES: {},
    CLIENT_PRESETS: [],
    MOCK_PRODUCTS: [],
    MOCK_ORDERS: [],
    MOCK_CUSTOMERS: [],
    MOCK_ARTICLES: [],
    MOCK_PROMOTIONS: [],
    MOCK_OCTOBER_REPORT: [],
    MOCK_EXPENSES: [],
    MOCK_BACKUPS: [],
    MOCK_LOGS: [],
    MOCK_MESSAGES: [],
    MOCK_FAQS: [],
    MOCK_LOYALTY_TIERS: [],
    MOCK_LOYALTY_REWARDS: [],
    MOCK_LOYALTY_RULES: {},
    MOCK_LOYALTY_V2: { cardTitle: 'Loyalty Stamp Calendar (30 Kotak)', totalSlots: 30, milestones: [] },
    MOCK_MEDIA_ASSETS: [],
    MOCK_CMS_PAGES: [],
    MOCK_HELD_ORDERS: [],
    DEFAULT_POS_CART: [],
    MIDTRANS_CHANNEL_OPTIONS: [],
    parseAdminUsers: parseAdminUsers
  };

  function hydrateFromHtmlMap(htmlMap) {
    htmlMap = htmlMap || {};
    var docTopbar = parseDoc(htmlMap['components/topbar.php'] || htmlMap['components/topbar.html']);
    var docProducts = parseDoc(htmlMap['pages/products.php'] || htmlMap['pages/products.html']);
    var docOrders = parseDoc(htmlMap['pages/orders.html']);
    var docCustomers = parseDoc(htmlMap['pages/customers.html']);
    var docPromos = parseDoc(htmlMap['pages/promotions.html']);
    var docLoyalty = parseDoc(htmlMap['pages/loyalty.html']);
    var docLoyaltyV2 = parseDoc(htmlMap['pages/loyalty-v2.html']);
    var docPos = parseDoc(htmlMap['pages/pos.html']);
    var docReports = parseDoc(htmlMap['pages/reports.html']);
    var docExpenses = parseDoc(htmlMap['pages/expenses.html']);
    var docArticles = parseDoc(htmlMap['pages/articles.html']);
    var docCms = parseDoc(htmlMap['pages/cms-pages.html']);
    var docFaq = parseDoc(htmlMap['pages/faq.html']);
    var docMedia = parseDoc(htmlMap['pages/media.html']);
    var docBackup = parseDoc(htmlMap['pages/backup.html']);
    var docContact = parseDoc(htmlMap['pages/contact-inbox.html']);
    var docLogs = parseDoc(htmlMap['pages/activity-logs.html']);
    var docSettings = parseDoc(htmlMap['pages/settings.php'] || htmlMap['pages/settings.html']);

    var assetImages = {};
    if (docTopbar) {
      var avatarEl = docTopbar.querySelector('#topbar-user-avatar');
      if (avatarEl && avatarEl.getAttribute('src')) {
        assetImages.adminAvatar = avatarEl.getAttribute('src');
      }
      var presetBtns = docTopbar.querySelectorAll('#topbar-client-options .client-switch-item');
      Data.CLIENT_PRESETS = Array.prototype.map.call(presetBtns, function (btn) {
        return {
          id: attr(btn, 'data-preset-id', ''),
          name: attr(btn, 'data-name', ''),
          category: attr(btn, 'data-category', ''),
          tagline: attr(btn, 'data-tagline', ''),
          primaryColor: attr(btn, 'data-primary-color', '#e11d48'),
          secondaryColor: attr(btn, 'data-secondary-color', '#fda4af'),
          currency: attr(btn, 'data-currency', 'IDR'),
          currencySymbol: attr(btn, 'data-currency-symbol', 'Rp'),
          logoIcon: attr(btn, 'data-logo-icon', 'sparkles'),
          adminName: attr(btn, 'data-admin-name', ''),
          adminEmail: attr(btn, 'data-admin-email', ''),
          adminRole: attr(btn, 'data-admin-role', '')
        };
      });
    }

    if (docMedia) {
      var mediaCards = docMedia.querySelectorAll('#media-grid .media-asset-card');
      Data.MOCK_MEDIA_ASSETS = Array.prototype.map.call(mediaCards, function (card) {
        var name = attr(card, 'data-name', '');
        var url = attr(card, 'data-url', '');
        if (name.indexOf('skincare') !== -1) assetImages.skincareSerum = url;
        else if (name.indexOf('fashion') !== -1) assetImages.fashionJacket = url;
        else if (name.indexOf('coffee') !== -1) assetImages.artisanCoffee = url;
        else if (name.indexOf('avatar') !== -1 && !assetImages.adminAvatar) assetImages.adminAvatar = url;
        return {
          id: attr(card, 'data-id', ''),
          name: name,
          size: attr(card, 'data-size', ''),
          url: url
        };
      });
    }
    Data.ASSET_IMAGES = assetImages;

    if (docProducts) {
      var prodRows = docProducts.querySelectorAll('#products-tbody tr[data-id]');
      Data.MOCK_PRODUCTS = Array.prototype.map.call(prodRows, function (tr) {
        var item = {
          id: attr(tr, 'data-id', ''),
          name: attr(tr, 'data-name', ''),
          sku: attr(tr, 'data-sku', ''),
          category: attr(tr, 'data-category', ''),
          price: numAttr(tr, 'data-price', 0),
          costPrice: numAttr(tr, 'data-cost-price', 0),
          stock: numAttr(tr, 'data-stock', 0),
          lowStockThreshold: numAttr(tr, 'data-low-stock', 10),
          status: attr(tr, 'data-status', 'In Stock'),
          image: attr(tr, 'data-image', assetImages.skincareSerum || ''),
          soldCount: numAttr(tr, 'data-sold-count', 0),
          featured: attr(tr, 'data-featured', 'false') === 'true',
          bestseller: attr(tr, 'data-bestseller', 'false') === 'true',
          createdDate: attr(tr, 'data-created-date', '')
        };
        var sp = optNumAttr(tr, 'data-sale-price');
        if (sp !== undefined) item.salePrice = sp;
        return item;
      });
    }

    var productsById = {};
    Data.MOCK_PRODUCTS.forEach(function (p) {
      if (p && p.id) productsById[p.id] = p;
    });

    if (docOrders) {
      var ordRows = docOrders.querySelectorAll('#orders-tbody tr[data-id]');
      Data.MOCK_ORDERS = Array.prototype.map.call(ordRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          orderNumber: attr(tr, 'data-order-number', ''),
          customerName: attr(tr, 'data-customer-name', ''),
          customerEmail: attr(tr, 'data-customer-email', ''),
          customerPhone: attr(tr, 'data-customer-phone', ''),
          date: attr(tr, 'data-date', ''),
          status: attr(tr, 'data-status', 'Pending'),
          paymentStatus: attr(tr, 'data-payment-status', 'Unpaid'),
          paymentMethod: attr(tr, 'data-payment-method', ''),
          itemsCount: numAttr(tr, 'data-items-count', 0),
          subtotal: numAttr(tr, 'data-subtotal', 0),
          discount: numAttr(tr, 'data-discount', 0),
          shippingFee: numAttr(tr, 'data-shipping-fee', 0),
          tax: numAttr(tr, 'data-tax', 0),
          grandTotal: numAttr(tr, 'data-grand-total', 0),
          shippingAddress: attr(tr, 'data-shipping-address', ''),
          courier: attr(tr, 'data-courier', ''),
          trackingNumber: attr(tr, 'data-tracking-number', ''),
          items: parseJsonAttr(attr(tr, 'data-items', '[]'), [])
        };
      });
    }

    if (docCustomers) {
      var custRows = docCustomers.querySelectorAll('#customers-tbody tr[data-id]');
      Data.MOCK_CUSTOMERS = Array.prototype.map.call(custRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          name: attr(tr, 'data-name', ''),
          email: attr(tr, 'data-email', ''),
          phone: attr(tr, 'data-phone', ''),
          avatar: attr(tr, 'data-avatar', assetImages.adminAvatar || ''),
          ordersCount: numAttr(tr, 'data-orders-count', 0),
          totalSpending: numAttr(tr, 'data-total-spending', 0),
          lastOrderDate: attr(tr, 'data-last-order-date', ''),
          status: attr(tr, 'data-status', 'Active'),
          tier: attr(tr, 'data-tier', 'Bronze'),
          loyaltyPoints: numAttr(tr, 'data-loyalty-points', 0),
          joinDate: attr(tr, 'data-join-date', '')
        };
      });
    }

    if (docPromos) {
      var promoRows = docPromos.querySelectorAll('#promotions-tbody tr[data-id]');
      Data.MOCK_PROMOTIONS = Array.prototype.map.call(promoRows, function (tr) {
        var promo = {
          id: attr(tr, 'data-id', ''),
          code: attr(tr, 'data-code', ''),
          type: attr(tr, 'data-type', 'Percentage'),
          value: numAttr(tr, 'data-value', 0),
          minSpend: numAttr(tr, 'data-min-spend', 0),
          usageCount: numAttr(tr, 'data-usage-count', 0),
          usageLimit: numAttr(tr, 'data-usage-limit', 0),
          startDate: attr(tr, 'data-start-date', ''),
          endDate: attr(tr, 'data-end-date', ''),
          status: attr(tr, 'data-status', 'Active')
        };
        var md = optNumAttr(tr, 'data-max-discount');
        if (md !== undefined) promo.maxDiscount = md;
        return promo;
      });
    }

    if (docReports) {
      var repRows = docReports.querySelectorAll('#daily-reports-tbody tr[data-day-number]');
      Data.MOCK_OCTOBER_REPORT = Array.prototype.map.call(repRows, function (tr) {
        return {
          dayNumber: numAttr(tr, 'data-day-number', 1),
          date: attr(tr, 'data-date', ''),
          orders: numAttr(tr, 'data-orders', 0),
          itemsSold: numAttr(tr, 'data-items-sold', 0),
          revenue: numAttr(tr, 'data-revenue', 0),
          discount: numAttr(tr, 'data-discount', 0),
          shipping: numAttr(tr, 'data-shipping', 0),
          cogs: numAttr(tr, 'data-cogs', 0),
          expenses: numAttr(tr, 'data-expenses', 0),
          netProfit: numAttr(tr, 'data-net-profit', 0)
        };
      });
    }

    if (docExpenses) {
      var expRows = docExpenses.querySelectorAll('#expenses-tbody tr[data-id]');
      Data.MOCK_EXPENSES = Array.prototype.map.call(expRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          name: attr(tr, 'data-name', ''),
          category: attr(tr, 'data-category', ''),
          amount: numAttr(tr, 'data-amount', 0),
          date: attr(tr, 'data-date', ''),
          notes: attr(tr, 'data-notes', ''),
          status: attr(tr, 'data-status', 'Approved')
        };
      });
    }

    if (docArticles) {
      var artRows = docArticles.querySelectorAll('#articles-tbody tr[data-id]');
      Data.MOCK_ARTICLES = Array.prototype.map.call(artRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          title: attr(tr, 'data-title', ''),
          slug: attr(tr, 'data-slug', ''),
          category: attr(tr, 'data-category', ''),
          author: attr(tr, 'data-author', ''),
          views: numAttr(tr, 'data-views', 0),
          status: attr(tr, 'data-status', 'Published'),
          publishedDate: attr(tr, 'data-published-date', ''),
          coverImage: attr(tr, 'data-cover-image', assetImages.skincareSerum || ''),
          excerpt: attr(tr, 'data-excerpt', ''),
          content: attr(tr, 'data-content', '')
        };
      });
    }

    if (docCms) {
      var cmsRows = docCms.querySelectorAll('#cms-pages-tbody tr[data-id]');
      Data.MOCK_CMS_PAGES = Array.prototype.map.call(cmsRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          title: attr(tr, 'data-title', ''),
          slug: attr(tr, 'data-slug', ''),
          template: attr(tr, 'data-template', 'Landing Page'),
          status: attr(tr, 'data-status', 'Draft'),
          author: attr(tr, 'data-author', ''),
          updated: attr(tr, 'data-updated', ''),
          featuredImage: attr(tr, 'data-featured-image', assetImages.skincareSerum || ''),
          seoTitle: attr(tr, 'data-seo-title', ''),
          seoDescription: attr(tr, 'data-seo-description', ''),
          sections: parseJsonAttr(attr(tr, 'data-sections', '[]'), [])
        };
      });
    }

    if (docFaq) {
      var faqCards = docFaq.querySelectorAll('#faq-accordion-list .faq-item-card');
      Data.MOCK_FAQS = Array.prototype.map.call(faqCards, function (card) {
        return {
          id: attr(card, 'data-id', ''),
          order: numAttr(card, 'data-order', 1),
          status: attr(card, 'data-status', 'Published'),
          category: attr(card, 'data-category', 'General'),
          question: textOf(card, '.faq-question', ''),
          answer: textOf(card, '.faq-answer', '')
        };
      });
    }

    if (docBackup) {
      var bkRows = docBackup.querySelectorAll('#backups-tbody tr[data-id]');
      Data.MOCK_BACKUPS = Array.prototype.map.call(bkRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          filename: attr(tr, 'data-filename', ''),
          date: attr(tr, 'data-date', ''),
          size: attr(tr, 'data-size', ''),
          tablesCount: numAttr(tr, 'data-tables-count', 0),
          type: attr(tr, 'data-type', 'Manual'),
          status: attr(tr, 'data-status', 'Completed')
        };
      });
    }

    if (docContact) {
      var msgRows = docContact.querySelectorAll('#contact-inbox-tbody tr[data-id]');
      Data.MOCK_MESSAGES = Array.prototype.map.call(msgRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          sender: attr(tr, 'data-sender', ''),
          email: attr(tr, 'data-email', ''),
          phone: attr(tr, 'data-phone', ''),
          subject: attr(tr, 'data-subject', ''),
          date: attr(tr, 'data-date', ''),
          status: attr(tr, 'data-status', 'Unread'),
          message: attr(tr, 'data-message', '')
        };
      });
    }

    if (docLogs) {
      var logRows = docLogs.querySelectorAll('#activity-logs-tbody tr[data-id]');
      Data.MOCK_LOGS = Array.prototype.map.call(logRows, function (tr) {
        return {
          id: attr(tr, 'data-id', ''),
          user: attr(tr, 'data-user', ''),
          action: attr(tr, 'data-action', ''),
          module: attr(tr, 'data-module', ''),
          ip: attr(tr, 'data-ip', ''),
          date: attr(tr, 'data-date', ''),
          status: attr(tr, 'data-status', 'Success')
        };
      });
    }

    if (docLoyalty) {
      var rulesEl = docLoyalty.querySelector('#loyalty-rules-kpi-grid');
      if (rulesEl) {
        Data.MOCK_LOYALTY_RULES = {
          spendPerPoint: numAttr(rulesEl, 'data-spend-per-point', 10000),
          pointValueRp: numAttr(rulesEl, 'data-point-value', 100),
          expiryMonths: numAttr(rulesEl, 'data-expiry-months', 12),
          tierEvaluationMonths: numAttr(rulesEl, 'data-eval-months', 12),
          allowPosRedemption: attr(rulesEl, 'data-allow-pos', 'true') === 'true'
        };
      }
      var tierCards = docLoyalty.querySelectorAll('#loyalty-tiers-grid .loyalty-tier-card');
      Data.MOCK_LOYALTY_TIERS = Array.prototype.map.call(tierCards, function (card) {
        var perkNodes = card.querySelectorAll('.tier-perks-list .tier-perk-text');
        return {
          id: attr(card, 'data-id', ''),
          name: attr(card, 'data-name', ''),
          minSpend: numAttr(card, 'data-min-spend', 0),
          pointsMultiplier: numAttr(card, 'data-multiplier', 1),
          badgeColor: attr(card, 'data-badge-color', ''),
          badgeBg: attr(card, 'data-badge-bg', ''),
          borderClass: attr(card, 'data-border-class', ''),
          membersCount: numAttr(card, 'data-members-count', 0),
          description: textOf(card, '.tier-desc', ''),
          perks: Array.prototype.map.call(perkNodes, function (p) {
            return String(p.textContent || '').trim();
          })
        };
      });

      var rewCards = docLoyalty.querySelectorAll('#loyalty-rewards-grid .loyalty-reward-card');
      Data.MOCK_LOYALTY_REWARDS = Array.prototype.map.call(rewCards, function (card) {
        return {
          id: attr(card, 'data-id', ''),
          title: attr(card, 'data-title', ''),
          pointsCost: numAttr(card, 'data-points-cost', 0),
          category: attr(card, 'data-category', 'voucher'),
          discountAmount: numAttr(card, 'data-discount-amount', 0),
          image: attr(card, 'data-image', assetImages.artisanCoffee || ''),
          description: textOf(card, '.rew-desc', ''),
          claimedCount: numAttr(card, 'data-claimed-count', 0),
          stock: numAttr(card, 'data-stock', 0),
          active: attr(card, 'data-active', 'true') === 'true'
        };
      });
    }

    if (docLoyaltyV2) {
      var titleInp = docLoyaltyV2.querySelector('#lv2-inp-title');
      var slotSel = docLoyaltyV2.querySelector('#lv2-select-slots option[selected]') || docLoyaltyV2.querySelector('#lv2-select-slots');
      var msCards = docLoyaltyV2.querySelectorAll('#lv2-milestones-list .lv2-milestone-card');
      Data.MOCK_LOYALTY_V2 = {
        cardTitle: titleInp ? attr(titleInp, 'value', 'Loyalty Stamp Calendar (30 Kotak)') : 'Loyalty Stamp Calendar (30 Kotak)',
        totalSlots: slotSel ? (Number(attr(slotSel, 'value', '') || slotSel.value) || 30) : 30,
        milestones: Array.prototype.map.call(msCards, function (card) {
          return {
            slot: numAttr(card, 'data-slot', 1),
            reward: attr(card, 'data-reward', ''),
            note: attr(card, 'data-note', ''),
            image: attr(card, 'data-image', assetImages.artisanCoffee || '')
          };
        })
      };
    }

    if (docPos) {
      var cartSeeds = docPos.querySelectorAll('#pos-cart-items .pos-cart-seed-item');
      var rawCart = Array.prototype.map.call(cartSeeds, function (item) {
        var entry = {
          productId: attr(item, 'data-product-id', ''),
          quantity: numAttr(item, 'data-quantity', 1)
        };
        var notes = attr(item, 'data-notes', '');
        if (notes) entry.notes = notes;
        return entry;
      });
      Data.DEFAULT_POS_CART = resolveProductItems(rawCart, productsById);

      var holdSeeds = docPos.querySelectorAll('#pos-held-orders-seed .pos-held-seed-item');
      Data.MOCK_HELD_ORDERS = Array.prototype.map.call(holdSeeds, function (el) {
        return {
          id: attr(el, 'data-id', ''),
          orderNumber: attr(el, 'data-order-number', ''),
          customerName: attr(el, 'data-customer-name', ''),
          customerPhone: attr(el, 'data-customer-phone', ''),
          orderType: attr(el, 'data-order-type', 'dine-in'),
          tableNumber: attr(el, 'data-table-number', ''),
          subtotal: numAttr(el, 'data-subtotal', 0),
          discount: numAttr(el, 'data-discount', 0),
          tax: numAttr(el, 'data-tax', 0),
          total: numAttr(el, 'data-total', 0),
          timestamp: attr(el, 'data-timestamp', ''),
          items: resolveProductItems(parseJsonAttr(attr(el, 'data-items', '[]'), []), productsById)
        };
      });
    }

    if (docSettings) {
      var chBoxes = docSettings.querySelectorAll('#settings-midtrans-channels .midtrans-channel-cb');
      Data.MIDTRANS_CHANNEL_OPTIONS = Array.prototype.map.call(chBoxes, function (cb) {
        return {
          id: attr(cb, 'value', cb.value || ''),
          label: attr(cb, 'data-label', '')
        };
      });
    }

    return Data;
  }

  Data.hydrateFromHtmlMap = hydrateFromHtmlMap;
  global.AuraData = Data;
})(window);
