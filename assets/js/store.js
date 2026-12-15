/**
 * AuraMaster Utilities & Reactive LocalStorage Store (Pure HTML5 + jQuery)
 * Exposes window.AuraUtils and window.AuraStore globally.
 */
(function (global, $) {
  'use strict';

  var Data = global.AuraData;
  var STORAGE_KEY = 'auramaster_pure_html_v2';
  var chartInstances = new WeakMap();

  /* ========================================================================
     1. FORMATTERS & EXPORT HELPERS
     ======================================================================== */
  function formatCurrency(amount, symbol) {
    if (symbol === undefined) symbol = 'Rp';
    var num = Number(amount);
    if (isNaN(num)) return symbol + ' 0';
    var formattedNumber = new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 0
    }).format(num);
    return symbol + ' ' + formattedNumber;
  }

  function formatNumber(num) {
    var val = Number(num);
    if (isNaN(val)) return '0';
    return new Intl.NumberFormat('id-ID').format(val);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function downloadCSV(filename, headers, rows) {
    var escapeCell = function (val) {
      return '"' + String(val === undefined || val === null ? '' : val).replace(/"/g, '""') + '"';
    };
    var csvContent = [
      headers.map(escapeCell).join(','),
      ...rows.map(function (r) {
        return r.map(escapeCell).join(',');
      })
    ].join('\n');

    var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function downloadJSON(filename, dataObj) {
    var jsonStr = JSON.stringify(dataObj, null, 2);
    var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function debounce(fn, delay) {
    var timeoutId = null;
    return function () {
      var args = arguments;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(function () {
        fn.apply(null, args);
      }, delay);
    };
  }

  function readImageFileAsDataUrl(file, maxDim, callback) {
    if (typeof maxDim === 'function') {
      callback = maxDim;
      maxDim = 640;
    }
    maxDim = maxDim || 640;
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      showToast({ title: 'Format Tidak Didukung', message: 'Pilih file gambar JPG, PNG, WebP, atau SVG.', type: 'warning' });
      return;
    }
    var reader = new FileReader();
    reader.onload = function (ev) {
      var rawUrl = ev.target.result;
      if (file.type === 'image/svg+xml' || file.size <= 90000) {
        if (typeof callback === 'function') callback(rawUrl, file);
        return;
      }
      var img = new Image();
      img.onload = function () {
        var w = img.width;
        var h = img.height;
        if (w > maxDim || h > maxDim) {
          var ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        try {
          var compressed = canvas.toDataURL('image/jpeg', 0.82);
          if (typeof callback === 'function') callback(compressed, file);
        } catch (err) {
          if (typeof callback === 'function') callback(rawUrl, file);
        }
      };
      img.onerror = function () {
        if (typeof callback === 'function') callback(rawUrl, file);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  function renderImageUploadField(opts) {
    opts = opts || {};
    var id = opts.id || 'img-up-' + Date.now();
    var label = opts.label || 'Gambar / Foto';
    var value = opts.value || Data.ASSET_IMAGES.skincareSerum || 'assets/images/skincare_serum.jpg';
    var hint = opts.hint || 'Upload file JPG/PNG/WebP atau pilih cepat dari aset toko';
    var previewShape = opts.square ? 'w-16 h-16 rounded-xl' : 'w-20 h-14 rounded-xl';
    var presets = [
      { label: 'Produk Skincare', url: Data.ASSET_IMAGES.skincareSerum || 'assets/images/skincare_serum.jpg' },
      { label: 'Kopi & Menu', url: Data.ASSET_IMAGES.artisanCoffee || 'assets/images/artisan_coffee.jpg' },
      { label: 'Fashion', url: Data.ASSET_IMAGES.fashionJacket || 'assets/images/fashion_jacket.jpg' },
      { label: 'Profil', url: Data.ASSET_IMAGES.adminAvatar || 'assets/images/admin_avatar.jpg' }
    ];
    return (
      '<div class="space-y-2" id="' + id + '-wrap">' +
        '<label class="form-label text-xs">' + escapeHtml(label) + '</label>' +
        '<div class="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl border border-border bg-surface-subtle">' +
          '<img id="' + id + '-preview" src="' + escapeHtml(value) + '" alt="Preview" class="' + previewShape + ' object-cover border border-border bg-surface shrink-0" referrerPolicy="no-referrer" />' +
          '<div class="flex-1 min-w-0 space-y-2">' +
            '<input type="hidden" id="' + id + '-val" value="' + escapeHtml(value) + '" />' +
            '<input type="file" id="' + id + '-file" accept="image/*" class="hidden" />' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<button type="button" id="' + id + '-btn" class="btn btn-secondary btn-sm text-xs px-3 py-1.5">Upload Gambar</button>' +
              '<span class="text-[11px] text-muted">' + escapeHtml(hint) + '</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              presets.map(function (p) {
                return '<button type="button" class="' + id + '-preset-btn inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-surface hover:border-primary text-[10px] font-medium text-text transition-colors" data-url="' + escapeHtml(p.url) + '">' +
                  '<img src="' + escapeHtml(p.url) + '" alt="' + escapeHtml(p.label) + '" class="w-3.5 h-3.5 rounded object-cover" />' +
                  '<span>' + escapeHtml(p.label) + '</span>' +
                '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function bindImageUploadField(id, onChange) {
    var $file = $('#' + id + '-file');
    var $val = $('#' + id + '-val');
    var $prev = $('#' + id + '-preview');
    var setImgUrl = function (url) {
      $val.val(url);
      $prev.attr('src', url);
      if (typeof onChange === 'function') onChange(url);
    };

    $('#' + id + '-btn, #' + id + '-preview').off('click').on('click', function () {
      $file.trigger('click');
    });

    $file.off('change').on('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      readImageFileAsDataUrl(file, 640, function (dataUrl) {
        setImgUrl(dataUrl);
        if (global.AuraStore) {
          global.AuraStore.addMediaAsset({
            id: 'med-' + Date.now(),
            name: file.name,
            size: Math.max(1, Math.round(file.size / 1024)) + ' KB',
            url: dataUrl
          });
        }
        showToast({ title: 'Gambar Terunggah', message: file.name + ' siap digunakan.', type: 'success', duration: 2000 });
      });
    });

    $('#' + id + '-wrap').off('click', '.' + id + '-preset-btn').on('click', '.' + id + '-preset-btn', function () {
      setImgUrl(String($(this).data('url')));
    });

    return {
      getValue: function () { return String($val.val() || ''); },
      setValue: setImgUrl
    };
  }

  /* ========================================================================
     1B. RICH TEXT WYSIWYG EDITOR HELPER (Pure JS + contenteditable)
     ======================================================================== */
  function renderRichTextEditor(opts) {
    opts = opts || {};
    var id = opts.id || 'rte-' + Date.now();
    var label = opts.label || '';
    var value = opts.value || '';
    var placeholder = opts.placeholder || 'Tulis konten artikel atau halaman di sini...';
    var minHeight = opts.minHeight || 190;

    return (
      '<div class="space-y-1.5" id="' + id + '-wrap">' +
        (label ? '<label class="form-label text-xs">' + escapeHtml(label) + '</label>' : '') +
        '<div class="rte-wrapper">' +
          '<div class="rte-toolbar">' +
            '<button type="button" class="rte-btn" data-cmd="bold" title="Bold"><b>B</b></button>' +
            '<button type="button" class="rte-btn" data-cmd="italic" title="Italic"><i>I</i></button>' +
            '<button type="button" class="rte-btn" data-cmd="underline" title="Underline"><u>U</u></button>' +
            '<span class="rte-sep"></span>' +
            '<button type="button" class="rte-btn" data-block="H2" title="Heading 2">H2</button>' +
            '<button type="button" class="rte-btn" data-block="H3" title="Heading 3">H3</button>' +
            '<button type="button" class="rte-btn" data-block="P" title="Paragraph">P</button>' +
            '<button type="button" class="rte-btn" data-block="BLOCKQUOTE" title="Quote">&ldquo;Quote</button>' +
            '<span class="rte-sep"></span>' +
            '<button type="button" class="rte-btn" data-cmd="insertUnorderedList" title="Bullet List">&bull; List</button>' +
            '<button type="button" class="rte-btn" data-cmd="insertOrderedList" title="Numbered List">1. List</button>' +
            '<span class="rte-sep"></span>' +
            '<button type="button" class="rte-btn" data-cmd="justifyLeft" title="Align Left">Left</button>' +
            '<button type="button" class="rte-btn" data-cmd="justifyCenter" title="Align Center">Center</button>' +
            '<span class="rte-sep"></span>' +
            '<button type="button" id="' + id + '-link-toggle" class="rte-btn" title="Tambah Link">Link</button>' +
            '<button type="button" id="' + id + '-img-btn" class="rte-btn" title="Sisipkan Gambar Upload">Gambar</button>' +
            '<input type="file" id="' + id + '-img-file" accept="image/*" class="hidden" />' +
            '<button type="button" class="rte-btn" data-cmd="removeFormat" title="Bersihkan Format">Clear</button>' +
            '<button type="button" id="' + id + '-source-btn" class="rte-btn ml-auto" title="Mode Kode HTML">&lt;/&gt; HTML</button>' +
          '</div>' +
          '<div id="' + id + '-link-bar" class="hidden flex items-center gap-2 px-2.5 py-2 border-b border-border bg-surface-subtle">' +
            '<input id="' + id + '-link-url" type="text" class="form-input text-xs py-1 flex-1" placeholder="https://contoh-link.id" />' +
            '<button type="button" id="' + id + '-link-apply" class="btn btn-primary btn-sm text-[11px] py-1">Sisipkan</button>' +
            '<button type="button" id="' + id + '-link-cancel" class="btn btn-secondary btn-sm text-[11px] py-1">Batal</button>' +
          '</div>' +
          '<div id="' + id + '-editor" class="rte-editor" contenteditable="true" data-placeholder="' + escapeHtml(placeholder) + '" style="min-height:' + Number(minHeight) + 'px;">' + (value || '') + '</div>' +
          '<textarea id="' + id + '-source" class="rte-source hidden" style="min-height:' + Number(minHeight) + 'px;"></textarea>' +
          '<div class="rte-footer">' +
            '<span>Rich Text Editor (WYSIWYG)</span>' +
            '<span id="' + id + '-stats" class="font-mono">0 kata · 0 karakter</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function bindRichTextEditor(id, opts) {
    opts = opts || {};
    var $wrap = $('#' + id + '-wrap');
    var $editor = $('#' + id + '-editor');
    var $source = $('#' + id + '-source');
    var $stats = $('#' + id + '-stats');
    var $linkBar = $('#' + id + '-link-bar');
    var isSourceMode = false;
    var savedRange = null;

    var saveSelection = function () {
      var sel = window.getSelection && window.getSelection();
      if (sel && sel.rangeCount > 0 && $editor[0] && $editor[0].contains(sel.anchorNode)) {
        savedRange = sel.getRangeAt(0).cloneRange();
      }
    };

    var restoreSelection = function () {
      if (!savedRange || !window.getSelection) return;
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange);
    };

    var updateStatsAndNotify = function () {
      var html = isSourceMode ? String($source.val() || '') : String($editor.html() || '');
      if (!isSourceMode) {
        $source.val(html);
      } else {
        $editor.html(html);
      }
      var plain = ($editor.text() || '').trim();
      var words = plain ? plain.split(/\s+/).length : 0;
      $stats.text(words + ' kata · ' + plain.length + ' karakter');
      if (typeof opts.onChange === 'function') {
        opts.onChange(html);
      }
    };

    $editor.off('keyup mouseup input blur').on('keyup mouseup input blur', function () {
      saveSelection();
      updateStatsAndNotify();
    });
    $source.off('input').on('input', function () {
      updateStatsAndNotify();
    });

    $wrap.off('click', '.rte-btn[data-cmd]').on('click', '.rte-btn[data-cmd]', function (e) {
      e.preventDefault();
      if (isSourceMode) return;
      $editor.focus();
      restoreSelection();
      document.execCommand($(this).data('cmd'), false, null);
      updateStatsAndNotify();
    });

    $wrap.off('click', '.rte-btn[data-block]').on('click', '.rte-btn[data-block]', function (e) {
      e.preventDefault();
      if (isSourceMode) return;
      var tag = $(this).data('block');
      $editor.focus();
      restoreSelection();
      document.execCommand('formatBlock', false, '<' + tag + '>');
      updateStatsAndNotify();
    });

    $('#' + id + '-link-toggle').off('click').on('click', function (e) {
      e.preventDefault();
      if (isSourceMode) return;
      saveSelection();
      $linkBar.toggleClass('hidden');
      if (!$linkBar.hasClass('hidden')) {
        $('#' + id + '-link-url').val('https://').focus();
      }
    });
    $('#' + id + '-link-cancel').off('click').on('click', function () {
      $linkBar.addClass('hidden');
    });
    $('#' + id + '-link-apply').off('click').on('click', function () {
      var url = String($('#' + id + '-link-url').val() || '').trim();
      if (!url) return;
      $linkBar.addClass('hidden');
      $editor.focus();
      restoreSelection();
      document.execCommand('createLink', false, url);
      updateStatsAndNotify();
    });

    $('#' + id + '-img-btn').off('click').on('click', function (e) {
      e.preventDefault();
      if (isSourceMode) return;
      saveSelection();
      $('#' + id + '-img-file').trigger('click');
    });
    $('#' + id + '-img-file').off('change').on('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      readImageFileAsDataUrl(file, 720, function (dataUrl) {
        if (global.AuraStore) {
          global.AuraStore.addMediaAsset({
            id: 'med-' + Date.now(),
            name: file.name,
            size: Math.max(1, Math.round(file.size / 1024)) + ' KB',
            url: dataUrl
          });
        }
        $editor.focus();
        restoreSelection();
        document.execCommand('insertHTML', false, '<img src="' + escapeHtml(dataUrl) + '" alt="' + escapeHtml(file.name) + '" />');
        updateStatsAndNotify();
        showToast({ title: 'Gambar Disisipkan', message: file.name + ' masuk ke editor.', type: 'success', duration: 1800 });
      });
    });

    $('#' + id + '-source-btn').off('click').on('click', function (e) {
      e.preventDefault();
      isSourceMode = !isSourceMode;
      $(this).toggleClass('is-active', isSourceMode);
      if (isSourceMode) {
        $source.val($editor.html()).removeClass('hidden');
        $editor.addClass('hidden');
      } else {
        $editor.html($source.val()).removeClass('hidden');
        $source.addClass('hidden');
      }
      updateStatsAndNotify();
    });

    updateStatsAndNotify();

    return {
      getValue: function () {
        return isSourceMode ? String($source.val() || '') : String($editor.html() || '');
      },
      setValue: function (html) {
        $editor.html(html || '');
        $source.val(html || '');
        updateStatsAndNotify();
      },
      focus: function () {
        if (isSourceMode) $source.focus();
        else $editor.focus();
      }
    };
  }

  /* ========================================================================
     2. TOAST NOTIFICATION SYSTEM
     ======================================================================== */
  function showToast(options) {
    var title = options.title || '';
    var message = options.message || '';
    var type = options.type || 'info';
    var duration = options.duration || 3500;

    var $container = $('#toast-container');
    if ($container.length === 0) {
      $('body').append('<div id="toast-container"></div>');
      $container = $('#toast-container');
    }

    var colors = {
      success: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
      warning: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
      danger: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
      info: 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
    };

    var icons = {
      success: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>',
      warning: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>',
      danger: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
      info: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
    };

    var $toast = $(
      '<div class="toast-item">' +
        '<div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ' + (colors[type] || colors.info) + '">' +
          (icons[type] || icons.info) +
        '</div>' +
        '<div class="flex-1 min-w-0">' +
          '<div class="text-xs font-bold text-text leading-snug">' + escapeHtml(title) + '</div>' +
          (message ? '<div class="text-[11px] text-muted mt-0.5 leading-snug">' + escapeHtml(message) + '</div>' : '') +
        '</div>' +
        '<button type="button" class="toast-close-btn text-muted hover:text-text p-0.5 shrink-0 text-xs">✕</button>' +
      '</div>'
    );

    $container.append($toast);

    var dismiss = function () {
      $toast.css({ opacity: 0, transform: 'translateX(20px)' });
      setTimeout(function () {
        $toast.remove();
      }, 220);
    };

    $toast.find('.toast-close-btn').on('click', dismiss);
    setTimeout(dismiss, duration);
  }

  /* ========================================================================
     3. REUSABLE JQUERY MODAL SYSTEM
     ======================================================================== */
  var activeModalOnClose = null;

  function closeModal() {
    if (typeof activeModalOnClose === 'function') {
      var fn = activeModalOnClose;
      activeModalOnClose = null;
      try { fn(); } catch (e) {}
    }
    $('#app-modal-host').empty();
    $(document).off('keydown.auramodal');
  }

  function openModal(options) {
    if (typeof activeModalOnClose === 'function') {
      var prevFn = activeModalOnClose;
      activeModalOnClose = null;
      try { prevFn(); } catch (e) {}
    }
    activeModalOnClose = typeof options.onClose === 'function' ? options.onClose : null;
    var title = options.title || '';
    var size = options.size || 'md';
    var bodyHtml = options.bodyHtml || '';
    var footerHtml = options.footerHtml || '';

    var $host = $('#app-modal-host');
    if ($host.length === 0) {
      $('body').append('<div id="app-modal-host"></div>');
      $host = $('#app-modal-host');
    }

    var sizeClass = 'modal-' + size;
    $host.html(
      '<div class="modal-backdrop" id="app-modal-backdrop">' +
        '<div class="modal-dialog ' + sizeClass + '">' +
          '<div class="px-5 py-4 border-b border-border bg-surface-subtle flex items-center justify-between shrink-0">' +
            '<h3 class="font-bold text-sm text-text">' + escapeHtml(title) + '</h3>' +
            '<button type="button" class="modal-close-btn text-muted hover:text-text p-1 rounded-lg">✕</button>' +
          '</div>' +
          '<div class="p-5 flex-1 overflow-y-auto">' + bodyHtml + '</div>' +
          (footerHtml
            ? '<div class="px-5 py-3.5 border-t border-border bg-surface-subtle flex items-center justify-end gap-2 shrink-0">' + footerHtml + '</div>'
            : '') +
        '</div>' +
      '</div>'
    );

    $host.find('.modal-close-btn, .modal-cancel-btn').on('click', closeModal);
    $('#app-modal-backdrop').on('click', function (e) {
      if (e.target === this) closeModal();
    });

    $(document).off('keydown.auramodal').on('keydown.auramodal', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  function confirmAction(options) {
    var title = options.title || 'Konfirmasi';
    var message = options.message || '';
    var confirmText = options.confirmText || 'Ya, Lanjutkan';
    var isDanger = !!options.isDanger;
    var onConfirm = options.onConfirm;

    openModal({
      title: title,
      size: 'sm',
      bodyHtml: '<p class="text-xs text-text-secondary leading-relaxed">' + escapeHtml(message) + '</p>',
      footerHtml:
        '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Batal</button>' +
        '<button type="button" id="modal-confirm-submit-btn" class="btn ' + (isDanger ? 'btn-danger' : 'btn-primary') + ' btn-sm">' +
          escapeHtml(confirmText) +
        '</button>'
    });

    $('#modal-confirm-submit-btn').on('click', function () {
      closeModal();
      if (typeof onConfirm === 'function') onConfirm();
    });
  }

  /* ========================================================================
     4. JQUERY DATATABLES WRAPPER
     ======================================================================== */
  function destroyDataTable(selector) {
    var $table = $(selector);
    if ($table.length && typeof global.DataTable !== 'undefined' && global.DataTable.isDataTable($table[0])) {
      $table.DataTable().destroy();
    }
  }

  function initDataTable(selector, customOptions) {
    if (!customOptions) customOptions = {};
    var $table = $(selector);
    if ($table.length === 0 || typeof global.DataTable === 'undefined') return null;

    destroyDataTable(selector);

    var defaultOptions = {
      pageLength: 10,
      lengthMenu: [5, 10, 25, 50],
      responsive: false,
      autoWidth: false,
      ordering: true,
      searching: true,
      language: {
        search: 'Cari:',
        lengthMenu: 'Tampilkan _MENU_ data',
        info: 'Menampilkan _START_ - _END_ dari _TOTAL_ data',
        infoEmpty: 'Tidak ada data',
        infoFiltered: '(disaring dari _MAX_ total data)',
        zeroRecords: 'Tidak ada data yang cocok ditemukan',
        paginate: {
          first: '«',
          last: '»',
          next: '›',
          previous: '‹'
        }
      }
    };

    var merged = $.extend(true, {}, defaultOptions, customOptions);
    return new global.DataTable($table[0], merged);
  }

  /* ========================================================================
     5. CHART ENGINE (Chart.js UMD + SVG Donut)
     ======================================================================== */
  function renderAreaSplineChart(container, data, options) {
    if (!container || !data || data.length === 0) return;
    if (!options) options = {};
    var height = options.height || 260;
    var valuePrefix = options.valuePrefix || 'Rp ';
    var $container = $(container);

    var primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#4f46e5';
    var primaryRgb = getComputedStyle(document.documentElement).getPropertyValue('--primary-rgb').trim() || '79, 70, 229';
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    $container.html('<div class="relative w-full" style="height: ' + height + 'px;"><canvas></canvas></div>');
    var canvas = $container.find('canvas')[0];
    if (!canvas || typeof global.Chart === 'undefined') return;

    var existing = chartInstances.get(container);
    if (existing) existing.destroy();

    var ctx = canvas.getContext('2d');
    var gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(' + primaryRgb + ', 0.28)');
    gradient.addColorStop(1, 'rgba(' + primaryRgb + ', 0.0)');

    var chart = new global.Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(function (d) { return d.label; }),
        datasets: [
          {
            label: 'Revenue',
            data: data.map(function (d) { return d.value; }),
            borderColor: primaryColor,
            backgroundColor: gradient,
            borderWidth: 2.5,
            fill: true,
            tension: 0.4,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: primaryColor,
            pointBorderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0f172a',
            titleColor: '#94a3b8',
            bodyColor: '#ffffff',
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label: function (context) {
                return valuePrefix + new Intl.NumberFormat('id-ID').format(context.parsed.y);
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: isDark ? '#94a3b8' : '#64748b',
              font: { size: 11 }
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)'
            },
            ticks: {
              color: isDark ? '#94a3b8' : '#64748b',
              font: { size: 11 },
              callback: function (val) { return Math.round(Number(val) / 1000000) + 'M'; }
            }
          }
        }
      }
    });

    chartInstances.set(container, chart);
  }

  function renderDonutChart(container, data, centerTitle) {
    if (!container || !data || data.length === 0) return;
    if (!centerTitle) centerTitle = 'Total';

    var total = data.reduce(function (sum, d) { return sum + d.value; }, 0) || 1;
    var size = 180;
    var strokeWidth = 24;
    var radius = (size - strokeWidth) / 2;
    var circumference = 2 * Math.PI * radius;

    var primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#4f46e5';

    var currentOffset = 0;
    var slicesHtml = data.map(function (d) {
      var color = d.color === 'var(--primary)' ? primaryColor : d.color;
      var pct = d.value / total;
      var strokeDash = pct * circumference;
      var strokeDashoffset = -currentOffset;
      currentOffset += strokeDash;

      return (
        '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + radius + '"' +
        ' fill="transparent" stroke="' + color + '" stroke-width="' + strokeWidth + '"' +
        ' stroke-dasharray="' + strokeDash + ' ' + (circumference - strokeDash) + '"' +
        ' stroke-dashoffset="' + strokeDashoffset + '"' +
        ' class="transition-all duration-300 hover:opacity-85" />'
      );
    }).join('');

    var legendHtml = data.map(function (d) {
      var color = d.color === 'var(--primary)' ? primaryColor : d.color;
      return (
        '<div class="flex items-center justify-between text-xs py-1">' +
          '<div class="flex items-center gap-2">' +
            '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ' + color + ';"></span>' +
            '<span class="text-slate-600 dark:text-slate-400 truncate max-w-[130px]">' + escapeHtml(d.label) + '</span>' +
          '</div>' +
          '<span class="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">' + Math.round((d.value / total) * 100) + '%</span>' +
        '</div>'
      );
    }).join('');

    $(container).html(
      '<div class="flex flex-col items-center gap-5 justify-center w-full py-1">' +
        '<div class="relative w-[160px] h-[160px] shrink-0 mx-auto">' +
          '<svg width="100%" height="100%" viewBox="0 0 ' + size + ' ' + size + '" class="-rotate-90">' +
            '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + radius + '" fill="transparent" stroke="currentColor" stroke-opacity="0.08" stroke-width="' + strokeWidth + '" />' +
            slicesHtml +
          '</svg>' +
          '<div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">' +
            '<span class="text-[10px] uppercase tracking-wider text-slate-400 font-medium">' + escapeHtml(centerTitle) + '</span>' +
            '<span class="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">' + new Intl.NumberFormat('id-ID').format(total) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="w-full max-w-[280px] flex flex-col justify-center divide-y divide-slate-100 dark:divide-slate-800/80 pt-1">' +
          legendHtml +
        '</div>' +
      '</div>'
    );
  }

  /* ========================================================================
     6. LOCALSTORAGE REACTIVE STORE
     ======================================================================== */
  function buildSeedStampHistory(count, lastOrderDate, orders) {
    var list = [];
    var total = Math.max(0, Number(count) || 0);
    for (var i = 1; i <= total; i++) {
      var matchOrd = orders && orders[i - 1];
      list.push({
        slot: ((i - 1) % 30) + 1,
        cycle: Math.floor((i - 1) / 30) + 1,
        orderNumber: matchOrd ? matchOrd.orderNumber : 'ORD-STAMP-' + String(100 + i),
        date: matchOrd ? matchOrd.date : (lastOrderDate || '2026-10-01') + ' 12:00'
      });
    }
    return list;
  }

  function normalizeCustomer(cust, allOrders) {
    var matchingOrders = (allOrders || []).filter(function (o) {
      return o.customerEmail === cust.email || o.customerName === cust.name;
    });
    var baseCount = typeof cust.stampsCount === 'number' ? cust.stampsCount : Math.max(cust.ordersCount || 0, matchingOrders.length);
    var history = Array.isArray(cust.stampHistory)
      ? cust.stampHistory
      : buildSeedStampHistory(baseCount, cust.lastOrderDate, matchingOrders);
    var claimed = Array.isArray(cust.claimedMilestones) ? cust.claimedMilestones : [];
    return Object.assign({}, cust, {
      stampsCount: baseCount,
      stampHistory: history,
      claimedMilestones: claimed
    });
  }

  function createDefaultState() {
    var baseOrders = Data.MOCK_ORDERS.slice();
    var baseCustomers = Data.MOCK_CUSTOMERS.map(function (c) {
      return normalizeCustomer(c, baseOrders);
    });
    var defaultV2 = Data.MOCK_LOYALTY_V2 || { cardTitle: 'Loyalty Stamp Calendar', totalSlots: 30, milestones: [] };
    var firstClient = Data.CLIENT_PRESETS && Data.CLIENT_PRESETS[0] ? Data.CLIENT_PRESETS[0] : {
      id: 'skincare',
      name: 'AuraGlow Skincare & Clinic',
      category: 'Skincare & Cosmetics',
      tagline: 'Premium Botanical Dermatology & Esthetics',
      primaryColor: '#e11d48',
      secondaryColor: '#fda4af',
      currency: 'IDR',
      currencySymbol: 'Rp',
      logoIcon: 'sparkles',
      adminName: 'dr. Amalia Putri, Sp.KK',
      adminEmail: 'amalia.putri@auraglow.id',
      adminRole: 'Super Admin'
    };

    return {
      currentClient: Object.assign({}, firstClient),
      theme: 'light',
      currentView: 'dashboard',
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      selectedProductId: null,
      selectedOrderId: null,
      selectedCustomerId: null,
      selectedArticleId: null,
      searchModalOpen: false,
      isLocked: false,
      products: Data.MOCK_PRODUCTS.slice(),
      orders: baseOrders,
      customers: baseCustomers,
      articles: Data.MOCK_ARTICLES.slice(),
      promotions: Data.MOCK_PROMOTIONS.slice(),
      expenses: Data.MOCK_EXPENSES.slice(),
      backups: Data.MOCK_BACKUPS.slice(),
      logs: Data.MOCK_LOGS.slice(),
      messages: Data.MOCK_MESSAGES.slice(),
      faqs: Data.MOCK_FAQS.slice(),
      unreadNotificationCount: 4,

      // POS System State
      posFullscreen: false,
      posCart: (Data.DEFAULT_POS_CART || []).map(function (item) {
        return Object.assign({}, item);
      }),
      posCustomer: baseCustomers[0],
      posOrderType: 'dine-in',
      posTableNumber: 'Meja 02',
      posDiscountPercent: 0,
      posPointsRedeemed: 0,
      heldOrders: Data.MOCK_HELD_ORDERS.slice(),

      // Tiered Loyalty State
      loyaltyTiers: Data.MOCK_LOYALTY_TIERS.slice(),
      loyaltyRewards: Data.MOCK_LOYALTY_REWARDS.slice(),
      loyaltyRules: Object.assign({}, Data.MOCK_LOYALTY_RULES),

      mediaAssets: (Data.MOCK_MEDIA_ASSETS || []).slice(),
      cmsPages: (Data.MOCK_CMS_PAGES || []).map(function (p) { return JSON.parse(JSON.stringify(p)); }),
      // Loyalty V2 Calendar Stamp Card State
      loyaltyV2: {
        cardTitle: defaultV2.cardTitle,
        totalSlots: defaultV2.totalSlots || 30,
        milestones: (defaultV2.milestones || []).map(function (m) { return Object.assign({}, m); })
      },
      // Midtrans Channel Preferences (loaded from HTML dataset, no API secrets stored in browser)
      midtransEnabledPayments: (Data.MIDTRANS_CHANNEL_OPTIONS || []).map(function (ch) { return ch.id; })
    };
  }

  function loadPersistedState() {
    var defaults = createDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      var parsed = JSON.parse(raw);
      var mergedOrders = Array.isArray(parsed.orders) ? parsed.orders : defaults.orders;
      var mergedCustomers = (Array.isArray(parsed.customers) ? parsed.customers : defaults.customers).map(function (c) {
        return normalizeCustomer(c, mergedOrders);
      });
      var mergedPosCustomer = parsed.posCustomer
        ? mergedCustomers.find(function (c) { return c.id === parsed.posCustomer.id; }) || normalizeCustomer(parsed.posCustomer, mergedOrders)
        : null;
      var mergedV2 = defaults.loyaltyV2;
      if (parsed.loyaltyV2 && Array.isArray(parsed.loyaltyV2.milestones)) {
        mergedV2 = Object.assign({}, defaults.loyaltyV2, parsed.loyaltyV2, {
          milestones: parsed.loyaltyV2.milestones.map(function (m) {
            var defMs = (defaults.loyaltyV2.milestones || []).find(function (dm) { return Number(dm.slot) === Number(m.slot); });
            return Object.assign({}, m, {
              image: m.image || (defMs && defMs.image) || Data.ASSET_IMAGES.artisanCoffee
            });
          })
        });
      }
      var mergedRewards = (Array.isArray(parsed.loyaltyRewards) ? parsed.loyaltyRewards : defaults.loyaltyRewards).map(function (r) {
        var defRw = (defaults.loyaltyRewards || []).find(function (dr) { return dr.id === r.id; });
        return Object.assign({}, r, {
          image: r.image || (defRw && defRw.image) || Data.ASSET_IMAGES.skincareSerum
        });
      });
      var mergedArticles = (Array.isArray(parsed.articles) ? parsed.articles : defaults.articles).map(function (a) {
        var defAr = (defaults.articles || []).find(function (da) { return da.id === a.id; });
        return Object.assign({}, a, {
          coverImage: a.coverImage || (defAr && defAr.coverImage) || Data.ASSET_IMAGES.skincareSerum
        });
      });
      return Object.assign({}, defaults, parsed, {
        orders: mergedOrders,
        customers: mergedCustomers,
        posCustomer: mergedPosCustomer,
        articles: mergedArticles,
        loyaltyRewards: mergedRewards,
        loyaltyV2: mergedV2,
        mediaAssets: Array.isArray(parsed.mediaAssets) ? parsed.mediaAssets : defaults.mediaAssets,
        cmsPages: Array.isArray(parsed.cmsPages) ? parsed.cmsPages : defaults.cmsPages,
        mobileSidebarOpen: false,
        searchModalOpen: false
      });
    } catch (e) {
      return defaults;
    }
  }

  function StateStore() {
    this.state = createDefaultState();
    this.listeners = new Set();
  }

  StateStore.prototype.initFromData = function () {
    this.state = loadPersistedState();
    this.applyThemeVariables(this.state.currentClient, this.state.theme);
  };

  StateStore.prototype.getState = function () {
    return this.state;
  };

  StateStore.prototype.persist = function () {
    try {
      var toSave = {
        currentClient: this.state.currentClient,
        theme: this.state.theme,
        sidebarCollapsed: this.state.sidebarCollapsed,
        products: this.state.products,
        orders: this.state.orders,
        customers: this.state.customers,
        articles: this.state.articles,
        promotions: this.state.promotions,
        expenses: this.state.expenses,
        backups: this.state.backups,
        logs: this.state.logs,
        messages: this.state.messages,
        faqs: this.state.faqs,
        mediaAssets: this.state.mediaAssets,
        cmsPages: this.state.cmsPages,
        unreadNotificationCount: this.state.unreadNotificationCount,
        posCart: this.state.posCart,
        posCustomer: this.state.posCustomer,
        posOrderType: this.state.posOrderType,
        posTableNumber: this.state.posTableNumber,
        heldOrders: this.state.heldOrders,
        loyaltyTiers: this.state.loyaltyTiers,
        loyaltyRewards: this.state.loyaltyRewards,
        loyaltyRules: this.state.loyaltyRules,
        loyaltyV2: this.state.loyaltyV2,
        midtransEnabledPayments: this.state.midtransEnabledPayments
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      // Ignore quota errors
    }
  };

  StateStore.prototype.setState = function (partial) {
    this.state = Object.assign({}, this.state, partial);
    this.persist();
    this.notify();
  };

  StateStore.prototype.subscribe = function (listener) {
    this.listeners.add(listener);
    var self = this;
    return function () {
      self.listeners.delete(listener);
    };
  };

  StateStore.prototype.notify = function () {
    var self = this;
    this.listeners.forEach(function (listener) {
      listener(self.state);
    });
  };

  StateStore.prototype.resetDemoData = function () {
    localStorage.removeItem(STORAGE_KEY);
    this.state = createDefaultState();
    this.applyThemeVariables(this.state.currentClient, this.state.theme);
    this.persist();
    this.notify();
  };

  StateStore.prototype.exportAllDataPayload = function () {
    return {
      exportedAt: new Date().toISOString(),
      appVersion: 'AuraMaster 3.0 Pure HTML5 (Components & Pages .html)',
      client: this.state.currentClient,
      data: {
        products: this.state.products,
        orders: this.state.orders,
        customers: this.state.customers,
        articles: this.state.articles,
        promotions: this.state.promotions,
        expenses: this.state.expenses,
        messages: this.state.messages,
        faqs: this.state.faqs,
        loyaltyTiers: this.state.loyaltyTiers,
        loyaltyRewards: this.state.loyaltyRewards,
        loyaltyRules: this.state.loyaltyRules,
        loyaltyV2: this.state.loyaltyV2,
        cmsPages: this.state.cmsPages
      }
    };
  };

  StateStore.prototype.importAllDataPayload = function (payload) {
    if (!payload || !payload.data) return false;
    var d = payload.data;
    var patch = {};
    if (payload.client) patch.currentClient = payload.client;
    if (Array.isArray(d.products)) patch.products = d.products;
    if (Array.isArray(d.orders)) patch.orders = d.orders;
    if (Array.isArray(d.customers)) patch.customers = d.customers;
    if (Array.isArray(d.articles)) patch.articles = d.articles;
    if (Array.isArray(d.promotions)) patch.promotions = d.promotions;
    if (Array.isArray(d.expenses)) patch.expenses = d.expenses;
    if (Array.isArray(d.messages)) patch.messages = d.messages;
    if (Array.isArray(d.faqs)) patch.faqs = d.faqs;
    if (Array.isArray(d.loyaltyTiers)) patch.loyaltyTiers = d.loyaltyTiers;
    if (Array.isArray(d.loyaltyRewards)) patch.loyaltyRewards = d.loyaltyRewards;
    if (d.loyaltyRules) patch.loyaltyRules = d.loyaltyRules;
    if (d.loyaltyV2) patch.loyaltyV2 = d.loyaltyV2;
    if (Array.isArray(d.cmsPages)) patch.cmsPages = d.cmsPages;

    this.setState(patch);
    this.applyThemeVariables(this.state.currentClient, this.state.theme);
    return true;
  };

  StateStore.prototype.setClientPreset = function (presetId) {
    var found = Data.CLIENT_PRESETS.find(function (p) { return p.id === presetId; });
    if (found) {
      this.setState({ currentClient: Object.assign({}, found) });
      this.applyThemeVariables(found, this.state.theme);
    }
  };

  StateStore.prototype.toggleTheme = function () {
    var newTheme = this.state.theme === 'light' ? 'dark' : 'light';
    this.setState({ theme: newTheme });
    this.applyThemeVariables(this.state.currentClient, newTheme);
  };

  StateStore.prototype.applyThemeVariables = function (client, theme) {
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.setProperty('--primary', client.primaryColor);
    root.style.setProperty('--secondary', client.secondaryColor);

    var parseHexRgb = function (hexStr) {
      var hex = String(hexStr || '').replace('#', '');
      if (hex.length !== 6) return null;
      return [
        parseInt(hex.substring(0, 2), 16),
        parseInt(hex.substring(2, 4), 16),
        parseInt(hex.substring(4, 6), 16)
      ];
    };

    var pRgb = parseHexRgb(client.primaryColor);
    if (pRgb) {
      root.style.setProperty('--primary-rgb', pRgb.join(', '));
      root.style.setProperty('--primary-ch', pRgb.join(' '));
      root.style.setProperty('--primary-light', 'rgba(' + pRgb.join(', ') + ', ' + (theme === 'dark' ? 0.22 : 0.08) + ')');
    }
    var sRgb = parseHexRgb(client.secondaryColor);
    if (sRgb) {
      root.style.setProperty('--secondary-rgb', sRgb.join(', '));
      root.style.setProperty('--secondary-ch', sRgb.join(' '));
      root.style.setProperty('--secondary-light', 'rgba(' + sRgb.join(', ') + ', ' + (theme === 'dark' ? 0.2 : 0.08) + ')');
    }
  };

  StateStore.prototype.navigate = function (view, entityId) {
    var updates = {
      currentView: view,
      mobileSidebarOpen: false,
      searchModalOpen: false
    };
    if (view === 'order-detail' && entityId) updates.selectedOrderId = entityId;
    else if (view === 'product-form') updates.selectedProductId = entityId || null;
    else if (view === 'customer-detail' && entityId) updates.selectedCustomerId = entityId;
    else if (view === 'article-form') updates.selectedArticleId = entityId || null;

    this.setState(updates);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  StateStore.prototype.addProduct = function (product) {
    this.setState({ products: [product].concat(this.state.products) });
  };

  StateStore.prototype.updateProduct = function (updated) {
    this.setState({
      products: this.state.products.map(function (p) { return p.id === updated.id ? updated : p; })
    });
  };

  StateStore.prototype.deleteProduct = function (id) {
    this.setState({
      products: this.state.products.filter(function (p) { return p.id !== id; })
    });
  };

  StateStore.prototype.deleteProductsBulk = function (ids) {
    this.setState({
      products: this.state.products.filter(function (p) { return ids.indexOf(p.id) === -1; })
    });
  };

  StateStore.prototype.updateOrderStatus = function (orderId, status, paymentStatus) {
    this.setState({
      orders: this.state.orders.map(function (o) {
        if (o.id === orderId) {
          return Object.assign({}, o, { status: status }, paymentStatus ? { paymentStatus: paymentStatus } : {});
        }
        return o;
      })
    });
  };

  // POS System Methods
  StateStore.prototype.togglePosFullscreen = function (force) {
    var nextVal = typeof force === 'boolean' ? force : !this.state.posFullscreen;
    this.setState({ posFullscreen: nextVal });
  };

  StateStore.prototype.addToCart = function (product, quantity, notes) {
    if (quantity === undefined) quantity = 1;
    var pid = String(product.id);
    var existingIndex = this.state.posCart.findIndex(function (item) { return String(item.product.id) === pid; });
    var newCart;
    if (existingIndex >= 0) {
      newCart = this.state.posCart.map(function (item, idx) {
        if (idx === existingIndex) {
          return Object.assign({}, item, {
            quantity: item.quantity + quantity,
            notes: notes !== undefined ? notes : item.notes
          });
        }
        return item;
      });
    } else {
      newCart = this.state.posCart.concat([{ product: product, quantity: quantity, notes: notes }]);
    }
    this.setState({ posCart: newCart });
  };

  StateStore.prototype.updateCartItemQty = function (productId, quantity) {
    if (quantity <= 0) {
      this.removeCartItem(productId);
      return;
    }
    var pid = String(productId);
    var newCart = this.state.posCart.map(function (item) {
      return String(item.product.id) === pid ? Object.assign({}, item, { quantity: quantity }) : item;
    });
    this.setState({ posCart: newCart });
  };

  StateStore.prototype.updateCartItemNotes = function (productId, notes) {
    var pid = String(productId);
    var newCart = this.state.posCart.map(function (item) {
      return String(item.product.id) === pid ? Object.assign({}, item, { notes: notes }) : item;
    });
    this.setState({ posCart: newCart });
  };

  StateStore.prototype.removeCartItem = function (productId) {
    var pid = String(productId);
    this.setState({
      posCart: this.state.posCart.filter(function (item) { return String(item.product.id) !== pid; })
    });
  };

  StateStore.prototype.clearCart = function () {
    this.setState({
      posCart: [],
      posDiscountPercent: 0,
      posPointsRedeemed: 0
    });
  };

  StateStore.prototype.setPosCustomer = function (customer) {
    this.setState({ posCustomer: customer });
  };

  StateStore.prototype.setPosOrderType = function (orderType) {
    this.setState({ posOrderType: orderType });
  };

  StateStore.prototype.setPosTableNumber = function (tableNumber) {
    this.setState({ posTableNumber: tableNumber });
  };

  StateStore.prototype.setPosDiscountPercent = function (percent) {
    this.setState({ posDiscountPercent: Math.max(0, Math.min(100, percent)) });
  };

  StateStore.prototype.setPosPointsRedeemed = function (points) {
    this.setState({ posPointsRedeemed: Math.max(0, points) });
  };

  StateStore.prototype.holdCurrentOrder = function (tableNumber) {
    if (this.state.posCart.length === 0) return '';
    var id = 'hold-' + Date.now();
    var orderNumber = 'POS-HLD-' + Math.floor(100 + Math.random() * 900);
    var subtotal = this.state.posCart.reduce(function (sum, item) {
      return sum + item.product.price * item.quantity;
    }, 0);
    var discount = (subtotal * this.state.posDiscountPercent) / 100;
    var tax = Math.round((subtotal - discount) * 0.11);
    var total = subtotal - discount + tax;

    var newHeld = {
      id: id,
      orderNumber: orderNumber,
      customerName: this.state.posCustomer ? this.state.posCustomer.name : 'Walk-in Guest',
      customerPhone: this.state.posCustomer ? this.state.posCustomer.phone : '',
      orderType: this.state.posOrderType,
      tableNumber: tableNumber || this.state.posTableNumber || 'Meja Umum',
      items: this.state.posCart.slice(),
      subtotal: subtotal,
      discount: discount,
      tax: tax,
      total: total,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    this.setState({
      heldOrders: [newHeld].concat(this.state.heldOrders),
      posCart: [],
      posCustomer: null,
      posDiscountPercent: 0,
      posPointsRedeemed: 0
    });

    return orderNumber;
  };

  StateStore.prototype.restoreHeldOrder = function (orderId) {
    var found = this.state.heldOrders.find(function (h) { return h.id === orderId; });
    if (!found) return;
    var cust = found.customerPhone
      ? this.state.customers.find(function (c) { return c.phone === found.customerPhone; }) || null
      : null;

    this.setState({
      posCart: found.items.slice(),
      posCustomer: cust,
      posOrderType: found.orderType,
      posTableNumber: found.tableNumber || '',
      heldOrders: this.state.heldOrders.filter(function (h) { return h.id !== orderId; })
    });
  };

  StateStore.prototype.deleteHeldOrder = function (orderId) {
    this.setState({
      heldOrders: this.state.heldOrders.filter(function (h) { return h.id !== orderId; })
    });
  };

  function awardDailyStampForCustomer(cust, orderNumber, dateStr, totalSlots, milestones) {
    var todayKey = String(dateStr || '').slice(0, 10);
    var existingHistory = Array.isArray(cust.stampHistory) ? cust.stampHistory.slice() : [];
    var prevStamps = typeof cust.stampsCount === 'number' ? cust.stampsCount : (cust.ordersCount || 0);
    var alreadyStampedToday = (cust.lastStampDate === todayKey) || existingHistory.some(function (h) {
      return String(h.stampDate || h.date || '').slice(0, 10) === todayKey;
    });

    if (alreadyStampedToday) {
      return {
        nextStamps: prevStamps,
        stampHistory: existingHistory,
        lastStampDate: cust.lastStampDate || todayKey,
        newStampSlot: null,
        unlockedMilestone: null
      };
    }

    var nextStamps = prevStamps + 1;
    var slotNum = ((nextStamps - 1) % totalSlots) + 1;
    var cycleNum = Math.floor((nextStamps - 1) / totalSlots) + 1;
    var unlocked = milestones.find(function (m) { return Number(m.slot) === slotNum; }) || null;
    existingHistory.push({
      slot: slotNum,
      cycle: cycleNum,
      orderNumber: orderNumber,
      date: dateStr,
      stampDate: todayKey
    });

    return {
      nextStamps: nextStamps,
      stampHistory: existingHistory,
      lastStampDate: todayKey,
      newStampSlot: slotNum,
      unlockedMilestone: unlocked
    };
  }

  StateStore.prototype.checkoutPos = function (paymentMethod, amountPaid, options) {
    var opts = options || {};
    var now = new Date();
    var dateStr = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);
    var orderNumber = opts.orderNumber ||
      ('POS-' + now.toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000));

    var subtotal = this.state.posCart.reduce(function (sum, item) {
      return sum + item.product.price * item.quantity;
    }, 0);
    var promoDiscount = (subtotal * this.state.posDiscountPercent) / 100;
    var pointsDiscount = this.state.posPointsRedeemed * (this.state.loyaltyRules.pointValueInRupiah || 100);
    var totalDiscount = promoDiscount + pointsDiscount;
    var taxable = Math.max(0, subtotal - totalDiscount);
    var tax = Math.round(taxable * 0.11);
    var grandTotal = taxable + tax;
    var change = Math.max(0, amountPaid - grandTotal);
    var isPaid = (opts.paymentStatus !== 'Unpaid' && opts.status !== 'Cancelled' && opts.status !== 'Failed');

    var multiplier = 1.0;
    var activeCust = this.state.posCustomer;
    if (activeCust) {
      var tierObj = this.state.loyaltyTiers.find(function (t) { return t.name === activeCust.tier; });
      if (tierObj) multiplier = tierObj.multiplier;
    }

    var pointsEarned = Math.floor(
      (grandTotal / (this.state.loyaltyRules.spendPerPoint || 10000)) * multiplier
    );

    var orderItems = this.state.posCart.map(function (c) {
      return {
        productId: c.product.id,
        sku: c.product.sku || '',
        name: c.product.name + (c.notes ? ' (' + c.notes + ')' : ''),
        price: c.product.price,
        quantity: c.quantity,
        total: c.product.price * c.quantity,
        notes: c.notes || ''
      };
    });

    if (Array.isArray(opts.includedRewards) && opts.includedRewards.length > 0) {
      opts.includedRewards.forEach(function (rw) {
        orderItems.push({
          productId: 'reward-slot-' + rw.slot,
          sku: 'STAMP-REWARD-' + rw.slot,
          name: '🎁 Hadiah Stamp #' + rw.slot + ': ' + rw.reward,
          price: 0,
          quantity: 1,
          total: 0,
          isLoyaltyReward: true
        });
      });
    }

    var pointsRedeemed = this.state.posPointsRedeemed;

    var newOrder = {
      id: 'ord-' + Date.now(),
      orderNumber: orderNumber,
      customerId: activeCust ? activeCust.id : null,
      customerName: activeCust ? activeCust.name : 'Walk-in Customer (POS)',
      customerEmail: activeCust ? activeCust.email : 'pos.cashier@store.id',
      customerPhone: activeCust ? activeCust.phone : '-',
      date: dateStr,
      status: opts.status || (isPaid ? 'Completed' : 'Pending'),
      paymentStatus: isPaid ? 'Paid' : 'Unpaid',
      paymentMethod: paymentMethod,
      itemsCount: this.state.posCart.reduce(function (sum, item) { return sum + item.quantity; }, 0),
      items: orderItems,
      subtotal: subtotal,
      discount: totalDiscount,
      shippingFee: 0,
      tax: tax,
      grandTotal: grandTotal,
      shippingAddress: 'POS In-Store Checkout · Type: ' + this.state.posOrderType.toUpperCase() +
        (this.state.posTableNumber ? ' (' + this.state.posTableNumber + ')' : ''),
      courier: 'In-Store Pickup / Dine-In',
      pendingPointsEarned: pointsEarned,
      pendingPointsRedeemed: pointsRedeemed,
      loyaltyAwarded: isPaid,
      midtransMeta: opts.midtransMeta || null
    };

    var updatedCustomers = this.state.customers.slice();
    var totalSlots = (this.state.loyaltyV2 && this.state.loyaltyV2.totalSlots) || 30;
    var milestones = (this.state.loyaltyV2 && this.state.loyaltyV2.milestones) || [];
    var newStampSlot = null;
    var unlockedMilestone = null;

    if (activeCust && isPaid) {
      updatedCustomers = updatedCustomers.map(function (cust) {
        if (cust.id === activeCust.id) {
          var newPoints = Math.max(0, cust.loyaltyPoints - pointsRedeemed + pointsEarned);
          var newTotalSpend = cust.totalSpending + grandTotal;
          var newTier = cust.tier;
          if (newTotalSpend >= 15000000) newTier = 'Platinum';
          else if (newTotalSpend >= 5000000) newTier = 'Gold';
          else if (newTotalSpend >= 1000000) newTier = 'Silver';

          var stampRes = awardDailyStampForCustomer(cust, orderNumber, dateStr, totalSlots, milestones);
          if (stampRes.newStampSlot) {
            newStampSlot = stampRes.newStampSlot;
            unlockedMilestone = stampRes.unlockedMilestone;
          }

          var claimedList = Array.isArray(cust.claimedMilestones) ? cust.claimedMilestones.slice() : [];
          if (Array.isArray(opts.claimedSlots)) {
            opts.claimedSlots.forEach(function (s) {
              var sNum = Number(s);
              if (sNum > 0 && claimedList.indexOf(sNum) === -1) claimedList.push(sNum);
            });
          }

          return Object.assign({}, cust, {
            loyaltyPoints: newPoints,
            totalSpending: newTotalSpend,
            ordersCount: cust.ordersCount + 1,
            lastOrderDate: dateStr.slice(0, 10),
            tier: newTier,
            stampsCount: stampRes.nextStamps,
            lastStampDate: stampRes.lastStampDate,
            stampHistory: stampRes.stampHistory,
            claimedMilestones: claimedList
          });
        }
        return cust;
      });
    }

    var newLog = {
      id: 'log-' + Date.now(),
      user: 'Kasir POS (' + this.state.currentClient.adminName + ')',
      action: 'POS Order ' + orderNumber + ' (' + paymentMethod + ' - Rp ' + grandTotal.toLocaleString('id-ID') + ' · ' + (isPaid ? 'Paid' : 'Pending Midtrans') + ')' + (newStampSlot ? ' · Stamp #' + newStampSlot : ''),
      module: 'POS Kasir',
      date: dateStr,
      ip: 'Local Browser',
      status: isPaid ? 'Success' : 'Pending'
    };

    this.setState({
      orders: [newOrder].concat(this.state.orders),
      customers: updatedCustomers,
      logs: [newLog].concat(this.state.logs),
      posCart: [],
      posCustomer: null,
      posDiscountPercent: 0,
      posPointsRedeemed: 0
    });

    return {
      newOrder: newOrder,
      pointsEarned: isPaid ? pointsEarned : 0,
      change: change,
      newStampSlot: newStampSlot,
      unlockedMilestone: unlockedMilestone
    };
  };

  StateStore.prototype.settlePendingMidtransOrder = function (orderKey, midtransInfo) {
    var targetOrder = this.state.orders.find(function (o) {
      return o.id === orderKey || o.orderNumber === orderKey || (o.midtransMeta && o.midtransMeta.orderId === orderKey);
    });
    if (!targetOrder) return null;

    var info = midtransInfo || {};
    var now = new Date();
    var dateStr = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);
    var totalSlots = (this.state.loyaltyV2 && this.state.loyaltyV2.totalSlots) || 30;
    var milestones = (this.state.loyaltyV2 && this.state.loyaltyV2.milestones) || [];
    var newStampSlot = null;
    var unlockedMilestone = null;
    var updatedCustomers = this.state.customers.slice();
    var shouldAwardLoyalty = !targetOrder.loyaltyAwarded;
    var pointsEarned = targetOrder.pendingPointsEarned || Math.floor(targetOrder.grandTotal / (this.state.loyaltyRules.spendPerPoint || 10000));
    var pointsRedeemed = targetOrder.pendingPointsRedeemed || 0;

    if (shouldAwardLoyalty) {
      updatedCustomers = updatedCustomers.map(function (cust) {
        var matchById = targetOrder.customerId && cust.id === targetOrder.customerId;
        var matchByInfo = !targetOrder.customerId && (cust.email === targetOrder.customerEmail || cust.name === targetOrder.customerName);
        if (matchById || matchByInfo) {
          var newPoints = Math.max(0, cust.loyaltyPoints - pointsRedeemed + pointsEarned);
          var newTotalSpend = cust.totalSpending + targetOrder.grandTotal;
          var newTier = cust.tier;
          if (newTotalSpend >= 15000000) newTier = 'Platinum';
          else if (newTotalSpend >= 5000000) newTier = 'Gold';
          else if (newTotalSpend >= 1000000) newTier = 'Silver';

          var stampRes = awardDailyStampForCustomer(cust, targetOrder.orderNumber, dateStr, totalSlots, milestones);
          if (stampRes.newStampSlot) {
            newStampSlot = stampRes.newStampSlot;
            unlockedMilestone = stampRes.unlockedMilestone;
          }

          var claimedList = Array.isArray(cust.claimedMilestones) ? cust.claimedMilestones.slice() : [];
          if (Array.isArray(opts.claimedSlots)) {
            opts.claimedSlots.forEach(function (s) {
              var sNum = Number(s);
              if (sNum > 0 && claimedList.indexOf(sNum) === -1) claimedList.push(sNum);
            });
          }

          return Object.assign({}, cust, {
            loyaltyPoints: newPoints,
            totalSpending: newTotalSpend,
            ordersCount: cust.ordersCount + 1,
            lastOrderDate: dateStr.slice(0, 10),
            tier: newTier,
            stampsCount: stampRes.nextStamps,
            lastStampDate: stampRes.lastStampDate,
            stampHistory: stampRes.stampHistory,
            claimedMilestones: claimedList
          });
        }
        return cust;
      });
    }

    var paymentLabel = info.paymentType
      ? 'Midtrans (' + String(info.paymentType).toUpperCase().replace(/_/g, ' ') + ')'
      : targetOrder.paymentMethod;

    var updatedOrder = Object.assign({}, targetOrder, {
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentMethod: paymentLabel,
      loyaltyAwarded: true,
      midtransMeta: Object.assign({}, targetOrder.midtransMeta || {}, {
        transactionStatus: info.transactionStatus || 'settlement',
        transactionId: info.transactionId || (targetOrder.midtransMeta && targetOrder.midtransMeta.transactionId) || '',
        paymentType: info.paymentType || (targetOrder.midtransMeta && targetOrder.midtransMeta.paymentType) || '',
        settlementTime: info.settlementTime || dateStr
      })
    });

    var updatedOrders = this.state.orders.map(function (o) {
      return o.id === targetOrder.id ? updatedOrder : o;
    });

    var newLog = {
      id: 'log-' + Date.now(),
      user: 'Midtrans Payment Gateway',
      action: 'Midtrans Settlement ' + updatedOrder.orderNumber + ' (' + paymentLabel + ')' + (newStampSlot ? ' · Stamp #' + newStampSlot : ''),
      module: 'POS & Orders',
      date: dateStr,
      ip: 'Midtrans API',
      status: 'Success'
    };

    this.setState({
      orders: updatedOrders,
      customers: updatedCustomers,
      logs: [newLog].concat(this.state.logs)
    });

    return {
      order: updatedOrder,
      pointsEarned: shouldAwardLoyalty ? pointsEarned : 0,
      newStampSlot: newStampSlot,
      unlockedMilestone: unlockedMilestone
    };
  };

  StateStore.prototype.adjustCustomerPoints = function (customerId, pointsDelta, reason) {
    var updated = this.state.customers.map(function (c) {
      if (c.id === customerId) {
        return Object.assign({}, c, {
          loyaltyPoints: Math.max(0, c.loyaltyPoints + pointsDelta)
        });
      }
      return c;
    });

    var newLog = {
      id: 'log-' + Date.now(),
      user: this.state.currentClient.adminName,
      action: 'Adjusted Member Points (' + (pointsDelta > 0 ? '+' : '') + pointsDelta + ' Pts) - ' + reason,
      module: 'Loyalty Program',
      date: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5),
      ip: 'Local Browser',
      status: 'Success'
    };

    this.setState({ customers: updated, logs: [newLog].concat(this.state.logs) });
  };

  // Loyalty V2 Calendar Stamp Methods
  StateStore.prototype.setLoyaltyV2Config = function (partial) {
    var nextV2 = Object.assign({}, this.state.loyaltyV2, partial);
    this.setState({ loyaltyV2: nextV2 });
  };

  StateStore.prototype.addMediaAsset = function (asset) {
    var current = this.state.mediaAssets || [];
    if (current.some(function (m) { return m.url === asset.url; })) return;
    this.setState({ mediaAssets: [asset].concat(current) });
  };

  StateStore.prototype.upsertLoyaltyV2Milestone = function (slot, reward, note, image) {
    var slotNum = Math.max(1, Number(slot) || 1);
    var current = this.state.loyaltyV2 || { cardTitle: 'Loyalty Stamp Calendar', totalSlots: 30, milestones: [] };
    var existing = (current.milestones || []).find(function (m) { return Number(m.slot) === slotNum; });
    var filtered = (current.milestones || []).filter(function (m) { return Number(m.slot) !== slotNum; });
    filtered.push({
      slot: slotNum,
      reward: String(reward || '').trim(),
      note: String(note || '').trim(),
      image: image || (existing && existing.image) || Data.ASSET_IMAGES.artisanCoffee
    });
    filtered.sort(function (a, b) { return a.slot - b.slot; });

    var newLog = {
      id: 'log-' + Date.now(),
      user: this.state.currentClient.adminName,
      action: 'Set Loyalty V2 Milestone Slot #' + slotNum + ': ' + reward,
      module: 'Loyalty V2',
      date: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5),
      ip: 'Local Browser',
      status: 'Success'
    };

    this.setState({
      loyaltyV2: Object.assign({}, current, { milestones: filtered }),
      logs: [newLog].concat(this.state.logs)
    });
  };

  StateStore.prototype.removeLoyaltyV2Milestone = function (slot) {
    var slotNum = Number(slot);
    var current = this.state.loyaltyV2 || { cardTitle: 'Loyalty Stamp Calendar', totalSlots: 30, milestones: [] };
    var filtered = (current.milestones || []).filter(function (m) { return Number(m.slot) !== slotNum; });
    this.setState({
      loyaltyV2: Object.assign({}, current, { milestones: filtered })
    });
  };

  StateStore.prototype.addCustomerStamp = function (customerId, delta, sourceLabel) {
    var totalSlots = (this.state.loyaltyV2 && this.state.loyaltyV2.totalSlots) || 30;
    var now = new Date();
    var dateStr = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);
    var updated = this.state.customers.map(function (c) {
      if (c.id === customerId) {
        var prev = typeof c.stampsCount === 'number' ? c.stampsCount : (c.ordersCount || 0);
        var next = Math.max(0, prev + delta);
        var hist = Array.isArray(c.stampHistory) ? c.stampHistory.slice() : [];
        if (delta > 0) {
          for (var k = 1; k <= delta; k++) {
            var idx = prev + k;
            hist.push({
              slot: ((idx - 1) % totalSlots) + 1,
              cycle: Math.floor((idx - 1) / totalSlots) + 1,
              orderNumber: sourceLabel || 'MANUAL-STAMP',
              date: dateStr
            });
          }
        } else if (delta < 0 && hist.length > 0) {
          hist = hist.slice(0, Math.max(0, hist.length + delta));
        }
        return Object.assign({}, c, {
          stampsCount: next,
          stampHistory: hist
        });
      }
      return c;
    });

    var updatedPosCust = this.state.posCustomer
      ? updated.find(function (c) { return c.id === this.state.posCustomer.id; }.bind(this)) || this.state.posCustomer
      : null;

    this.setState({ customers: updated, posCustomer: updatedPosCust });
  };

  StateStore.prototype.toggleClaimCustomerMilestone = function (customerId, slot) {
    var slotNum = Number(slot);
    var updated = this.state.customers.map(function (c) {
      if (c.id === customerId) {
        var claimed = Array.isArray(c.claimedMilestones) ? c.claimedMilestones.slice() : [];
        var idx = claimed.indexOf(slotNum);
        if (idx >= 0) claimed.splice(idx, 1);
        else claimed.push(slotNum);
        return Object.assign({}, c, { claimedMilestones: claimed });
      }
      return c;
    });

    var updatedPosCust = this.state.posCustomer
      ? updated.find(function (c) { return c.id === this.state.posCustomer.id; }.bind(this)) || this.state.posCustomer
      : null;

    this.setState({ customers: updated, posCustomer: updatedPosCust });
  };

  StateStore.prototype.upsertCmsPage = function (page) {
    var list = (this.state.cmsPages || []).slice();
    var idx = list.findIndex(function (p) { return p.id === page.id; });
    var updated = Object.assign({}, page, {
      updated: new Date().toISOString().slice(0, 10)
    });
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.unshift(updated);
    }
    var newLog = {
      id: 'log-' + Date.now(),
      user: this.state.currentClient.adminName,
      action: (idx >= 0 ? 'Update' : 'Create') + ' CMS Page: ' + updated.title + ' (' + updated.status + ')',
      module: 'CMS Builder',
      date: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5),
      ip: 'Local Browser',
      status: 'Success'
    };
    this.setState({ cmsPages: list, logs: [newLog].concat(this.state.logs) });
    return updated;
  };

  StateStore.prototype.deleteCmsPage = function (id) {
    var filtered = (this.state.cmsPages || []).filter(function (p) { return p.id !== id; });
    this.setState({ cmsPages: filtered });
  };

  StateStore.prototype.togglePublishCmsPage = function (id) {
    var list = (this.state.cmsPages || []).map(function (p) {
      if (p.id === id) {
        return Object.assign({}, p, {
          status: p.status === 'Published' ? 'Draft' : 'Published',
          updated: new Date().toISOString().slice(0, 10)
        });
      }
      return p;
    });
    this.setState({ cmsPages: list });
  };

  /* ========================================================================
     7. LIVE CAMERA BARCODE / QR SCANNER (BarcodeDetector + ZXing Multi-Pass)
     ======================================================================== */
  var cachedNativeDetectorPromise = null;

  function getSupportedBarcodeDetectorFormats() {
    if (!global.BarcodeDetector || typeof global.BarcodeDetector.getSupportedFormats !== 'function') {
      return Promise.resolve([]);
    }
    if (!cachedNativeDetectorPromise) {
      cachedNativeDetectorPromise = global.BarcodeDetector.getSupportedFormats().catch(function () {
        return [];
      });
    }
    return cachedNativeDetectorPromise;
  }

  function createNativeBarcodeDetector(mode) {
    if (!global.BarcodeDetector) return Promise.resolve(null);
    return getSupportedBarcodeDetectorFormats().then(function (supported) {
      if (!supported || !supported.length) return null;
      var wanted = mode === 'qr'
        ? ['qr_code']
        : mode === 'barcode'
          ? ['ean_13', 'ean_8', 'code_128', 'code_39', 'code_93', 'upc_a', 'upc_e', 'itf', 'codabar']
          : ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'data_matrix', 'aztec', 'pdf417'];
      var usable = wanted.filter(function (fmt) { return supported.indexOf(fmt) !== -1; });
      if (!usable.length) return null;
      try {
        return new global.BarcodeDetector({ formats: usable });
      } catch (e) {
        return null;
      }
    }).catch(function () { return null; });
  }

  function extractSkuCandidates(rawCode) {
    var raw = String(rawCode || '').trim();
    if (!raw) return [];
    var seen = {};
    var out = [];
    var push = function (val) {
      var v = String(val || '').trim();
      if (!v) return;
      var key = v.toLowerCase();
      if (!seen[key]) {
        seen[key] = true;
        out.push(v);
      }
    };

    push(raw);

    // 1. JSON payload: {"sku":"AUR-SER-001"} / {"code":...} / {"id":...}
    if (raw.charAt(0) === '{' || raw.charAt(0) === '[') {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var item = Array.isArray(parsed) ? parsed[0] : parsed;
          if (item && typeof item === 'object') {
            ['sku', 'SKU', 'productSku', 'product_sku', 'code', 'barcode', 'id', 'productId', 'product_id'].forEach(function (k) {
              if (item[k] !== undefined && item[k] !== null) push(item[k]);
            });
          }
        }
      } catch (e) {}
    }

    // 2. URL payload: https://domain/item?sku=AUR-SER-001 or .../sku/AUR-SER-001
    if (/^(https?:\/\/|\/|#)/i.test(raw) || raw.indexOf('?') !== -1) {
      try {
        var urlObj = new URL(raw, 'https://auramaster.local');
        ['sku', 'code', 'barcode', 'id', 'product_id', 'productId'].forEach(function (param) {
          var val = urlObj.searchParams.get(param);
          if (val) push(val);
        });
        if (urlObj.hash && urlObj.hash.indexOf('=') !== -1) {
          var hashParams = new URLSearchParams(urlObj.hash.replace(/^#\/?[^?]*\??/, ''));
          ['sku', 'code', 'id'].forEach(function (param) {
            var val = hashParams.get(param);
            if (val) push(val);
          });
        }
        var segments = urlObj.pathname.split('/').filter(Boolean);
        if (segments.length > 0) {
          push(decodeURIComponent(segments[segments.length - 1]));
        }
      } catch (e) {}
    }

    // 3. Key-value / labeled / multiline text: "SKU: AUR-SER-001" or "AUR-SER-001 | Name"
    var lines = raw.split(/[\r\n]+/);
    lines.forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var labelMatch = trimmed.match(/^(?:sku|kode|code|barcode|id|prod(?:uct)?)\s*[:=\-]\s*(.+)$/i);
      if (labelMatch && labelMatch[1]) {
        push(labelMatch[1].trim());
      }
      var pipeParts = trimmed.split(/[|;,]/);
      if (pipeParts.length > 1 && pipeParts[0].trim()) {
        push(pipeParts[0].trim());
      }
    });
    if (lines.length > 1 && lines[0].trim()) {
      push(lines[0].trim());
    }

    return out;
  }

  function generateQrCodeDataUrl(text, size) {
    var content = String(text || '').trim();
    var dim = Math.max(96, Number(size) || 220);
    if (!content || !global.ZXing || !global.ZXing.QRCodeWriter || !global.ZXing.BarcodeFormat) {
      return '';
    }
    try {
      var writer = new global.ZXing.QRCodeWriter();
      var hints = new Map();
      if (global.ZXing.EncodeHintType) {
        hints.set(global.ZXing.EncodeHintType.MARGIN, 2);
      }
      var matrix = writer.encode(content, global.ZXing.BarcodeFormat.QR_CODE, dim, dim, hints);
      var w = matrix.getWidth();
      var h = matrix.getHeight();
      var canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f172a';
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          if (matrix.get(x, y)) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      return canvas.toDataURL('image/png');
    } catch (e) {
      return '';
    }
  }

  function createLuminanceSourceFromCanvas(canvas, ctx) {
    var w = canvas.width;
    var h = canvas.height;
    if (!w || !h || !global.ZXing || !global.ZXing.RGBLuminanceSource) return null;
    var imgData = ctx.getImageData(0, 0, w, h);
    var rgba = imgData.data;
    var luminances = new Uint8ClampedArray(w * h);
    for (var i = 0, j = 0; i < rgba.length; i += 4, j++) {
      luminances[j] = rgba[i + 3] === 0
        ? 255
        : ((306 * rgba[i] + 601 * rgba[i + 1] + 117 * rgba[i + 2] + 512) >> 10);
    }
    return new global.ZXing.RGBLuminanceSource(luminances, w, h);
  }

  function decodeLuminanceWithReader(reader, luminanceSource, useGlobalHist, hints) {
    if (!reader || !luminanceSource || !global.ZXing) return null;
    try {
      var binarizer = useGlobalHist && global.ZXing.GlobalHistogramBinarizer
        ? new global.ZXing.GlobalHistogramBinarizer(luminanceSource)
        : new global.ZXing.HybridBinarizer(luminanceSource);
      var bitmap = new global.ZXing.BinaryBitmap(binarizer);
      var res = hints && typeof reader.decode === 'function'
        ? reader.decode(bitmap, hints)
        : (typeof reader.decodeWithState === 'function' ? reader.decodeWithState(bitmap) : reader.decode(bitmap));
      if (res) {
        var txt = typeof res.getText === 'function' ? res.getText() : res.text;
        if (txt) return String(txt);
      }
    } catch (e) {
      // Ignore NotFound / Format / Checksum / transient ZXing exceptions
    } finally {
      if (typeof reader.reset === 'function') {
        try { reader.reset(); } catch (e2) {}
      }
    }
    return null;
  }

  function decodeCanvasWithZXing(canvas, ctx, mode, tickIndex, isStaticImage) {
    if (!global.ZXing) return null;
    var baseLum = createLuminanceSourceFromCanvas(canvas, ctx);
    if (!baseLum) return null;

    var qrReader = global.ZXing.QRCodeReader ? new global.ZXing.QRCodeReader() : null;
    var multiReader = global.ZXing.MultiFormatReader ? new global.ZXing.MultiFormatReader() : null;
    var qrHints = null;
    var multiHints = null;

    if (global.ZXing.DecodeHintType) {
      qrHints = new Map();
      qrHints.set(global.ZXing.DecodeHintType.TRY_HARDER, true);

      multiHints = new Map();
      if (isStaticImage || mode === 'barcode' || (tickIndex % 3 === 0)) {
        multiHints.set(global.ZXing.DecodeHintType.TRY_HARDER, true);
      }
      if (global.ZXing.BarcodeFormat) {
        var F = global.ZXing.BarcodeFormat;
        if (mode === 'qr') {
          multiHints.set(global.ZXing.DecodeHintType.POSSIBLE_FORMATS, [F.QR_CODE, F.DATA_MATRIX, F.AZTEC]);
        } else if (mode === 'barcode') {
          multiHints.set(global.ZXing.DecodeHintType.POSSIBLE_FORMATS, [
            F.EAN_13, F.EAN_8, F.CODE_128, F.CODE_39, F.CODE_93, F.UPC_A, F.UPC_E, F.ITF, F.CODABAR
          ]);
        }
      }
    }
    if (multiReader && typeof multiReader.setHints === 'function') {
      multiReader.setHints(multiHints);
    }

    var w = baseLum.getWidth();
    var h = baseLum.getHeight();
    var cropSize = Math.floor(Math.min(w, h) * 0.72);
    var cropLum = null;
    if (cropSize >= 120 && typeof baseLum.crop === 'function') {
      var cx = Math.floor((w - cropSize) / 2);
      var cy = Math.floor((h - cropSize) / 2);
      try {
        cropLum = baseLum.crop(cx, cy, cropSize, cropSize);
      } catch (e) {
        cropLum = null;
      }
    }

    var text = null;

    // Pass 1: Fast dedicated QRCodeReader (prioritized in 'auto' and 'qr' modes)
    if (mode !== 'barcode' && qrReader) {
      text = decodeLuminanceWithReader(qrReader, baseLum, false, qrHints);
      if (text) return text;

      if (cropLum) {
        text = decodeLuminanceWithReader(qrReader, cropLum, false, qrHints);
        if (text) return text;
      }

      // Inverted QR (e.g., white QR on dark screen) & GlobalHistogramBinarizer
      if (isStaticImage || (tickIndex % 2 === 1)) {
        if (typeof baseLum.invert === 'function') {
          var invLum = baseLum.invert();
          text = decodeLuminanceWithReader(qrReader, invLum, false, qrHints);
          if (text) return text;
          if (isStaticImage) {
            text = decodeLuminanceWithReader(qrReader, invLum, true, qrHints);
            if (text) return text;
          }
        }
        text = decodeLuminanceWithReader(qrReader, baseLum, true, qrHints);
        if (text) return text;
      }
    }

    // Pass 2: MultiFormatReader (1D barcodes + DataMatrix/Aztec/PDF417/QR fallback)
    if (multiReader) {
      text = decodeLuminanceWithReader(multiReader, baseLum, false, multiHints);
      if (text) return text;

      if (isStaticImage || (mode === 'barcode' && (tickIndex % 2 === 1))) {
        text = decodeLuminanceWithReader(multiReader, baseLum, true, multiHints);
        if (text) return text;
        if (typeof baseLum.invert === 'function') {
          text = decodeLuminanceWithReader(multiReader, baseLum.invert(), false, multiHints);
          if (text) return text;
        }
      }
    }

    return null;
  }

  function drawImageToScanCanvas(img, maxDim, quietZonePx) {
    var natW = img.naturalWidth || img.width || 0;
    var natH = img.naturalHeight || img.height || 0;
    if (!natW || !natH) return null;
    var scale = maxDim ? Math.min(1, maxDim / Math.max(natW, natH)) : 1;
    var dw = Math.max(1, Math.round(natW * scale));
    var dh = Math.max(1, Math.round(natH * scale));
    var pad = Math.max(0, Number(quietZonePx) || 0);
    var canvas = document.createElement('canvas');
    canvas.width = dw + pad * 2;
    canvas.height = dh + pad * 2;
    var ctx = canvas.getContext('2d', { willReadFrequently: true }) || canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, pad, pad, dw, dh);
    return { canvas: canvas, ctx: ctx };
  }

  function decodeStaticImageMultiPass(img, mode) {
    var tryNative = createNativeBarcodeDetector(mode).then(function (detector) {
      if (!detector) return null;
      return detector.detect(img).then(function (results) {
        if (results && results.length && results[0].rawValue) {
          return String(results[0].rawValue);
        }
        return null;
      }).catch(function () { return null; });
    });

    return tryNative.then(function (nativeCode) {
      if (nativeCode) return nativeCode;

      var attempts = [
        { maxDim: 1100, pad: 28 },
        { maxDim: 640, pad: 24 },
        { maxDim: 0, pad: 0 }
      ];
      for (var i = 0; i < attempts.length; i++) {
        var item = drawImageToScanCanvas(img, attempts[i].maxDim, attempts[i].pad);
        if (!item) continue;
        var decoded = decodeCanvasWithZXing(item.canvas, item.ctx, mode, i, true);
        if (decoded) return decoded;
      }
      return null;
    });
  }

  function playScannerBeep() {
    try {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1850, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
      setTimeout(function () {
        if (ctx && typeof ctx.close === 'function') ctx.close().catch(function () {});
      }, 250);
    } catch (e) {}
  }

  function mountBarcodeScanner(container, options) {
    options = options || {};
    var $wrap = $(container);
    var heightClass = options.compact ? 'h-48' : 'h-60 sm:h-72';
    var uid = 'cam-scan-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    var isStopped = false;
    var activeStream = null;
    var torchOn = false;
    var lastDecoded = '';
    var lastDecodedAt = 0;
    var scanMode = options.defaultMode || 'auto';
    var scanTimer = null;
    var scanTickCount = 0;
    var nativeDetector = null;
    var offscreenCanvas = document.createElement('canvas');
    var offscreenCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true }) || offscreenCanvas.getContext('2d');

    $wrap.html(
      '<div id="' + uid + '" class="space-y-2.5">' +
        '<div class="relative w-full ' + heightClass + ' rounded-xl overflow-hidden bg-slate-950 border border-border shadow-inner">' +
          '<video id="' + uid + '-video" class="w-full h-full object-cover" autoplay playsinline muted></video>' +
          '<div id="' + uid + '-reticle" class="pointer-events-none absolute inset-0 flex items-center justify-center">' +
            '<div id="' + uid + '-reticle-box" class="relative w-48 h-48 sm:w-52 sm:h-52 border border-white/25 rounded-xl bg-emerald-500/5 transition-all">' +
              '<span class="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-2 border-l-2 border-emerald-400 rounded-tl-md"></span>' +
              '<span class="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-2 border-r-2 border-emerald-400 rounded-tr-md"></span>' +
              '<span class="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-2 border-l-2 border-emerald-400 rounded-bl-md"></span>' +
              '<span class="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-2 border-r-2 border-emerald-400 rounded-br-md"></span>' +
              '<div class="sku-scan-laser"></div>' +
            '</div>' +
          '</div>' +
          '<div id="' + uid + '-error-overlay" class="hidden absolute inset-0 bg-slate-950/90 text-white p-4 flex flex-col items-center justify-center text-center gap-2.5 z-20">' +
            '<div class="w-10 h-10 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center text-lg">📷</div>' +
            '<div id="' + uid + '-error-title" class="font-bold text-xs">Kamera Tidak Tersedia</div>' +
            '<p id="' + uid + '-error-msg" class="text-[11px] text-slate-300 max-w-xs leading-relaxed"></p>' +
            '<div class="flex flex-wrap items-center justify-center gap-2">' +
              '<button type="button" id="' + uid + '-retry-btn" class="btn btn-primary btn-sm text-[11px]">Coba Aktifkan Kamera Lagi</button>' +
              '<label class="btn btn-secondary btn-sm text-[11px] cursor-pointer">🖼️ Upload QR/Barcode<input type="file" id="' + uid + '-file-fallback" accept="image/*" class="hidden" /></label>' +
            '</div>' +
          '</div>' +
          '<div class="absolute top-2.5 left-2.5 flex items-center gap-1 z-10">' +
            '<select id="' + uid + '-mode-select" class="px-2 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-semibold backdrop-blur-sm border border-white/15 outline-none cursor-pointer" title="Pilih Mode Pembacaan">' +
              '<option value="auto"' + (scanMode === 'auto' ? ' selected' : '') + '>Auto: QR &amp; Barcode</option>' +
              '<option value="qr"' + (scanMode === 'qr' ? ' selected' : '') + '>Khusus QR Code</option>' +
              '<option value="barcode"' + (scanMode === 'barcode' ? ' selected' : '') + '>Barcode 1D</option>' +
            '</select>' +
          '</div>' +
          '<div class="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">' +
            '<button type="button" id="' + uid + '-torch-btn" class="hidden px-2 py-1 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-[11px] font-semibold backdrop-blur-sm border border-white/15">🔦 Flash</button>' +
            '<label class="px-2.5 py-1 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-[11px] font-semibold backdrop-blur-sm border border-white/15 cursor-pointer">' +
              '🖼️ Dari Gambar' +
              '<input type="file" id="' + uid + '-file" accept="image/*" class="hidden" />' +
            '</label>' +
          '</div>' +
          '<div class="absolute bottom-0 inset-x-0 bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] text-white z-10">' +
            '<span id="' + uid + '-status" class="flex items-center gap-1.5 truncate"><span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"></span><span>Meminta izin kamera...</span></span>' +
            '<span id="' + uid + '-format-badge" class="font-mono text-[10px] text-slate-300 shrink-0">QR / EAN / Code128</span>' +
          '</div>' +
        '</div>' +
        '<div id="' + uid + '-device-row" class="hidden flex items-center justify-between gap-2 text-xs">' +
          '<span class="text-[11px] text-muted shrink-0">Pilih Kamera:</span>' +
          '<select id="' + uid + '-device-select" class="form-select text-xs py-1 flex-1"></select>' +
        '</div>' +
      '</div>'
    );

    var videoEl = document.getElementById(uid + '-video');
    var $status = $('#' + uid + '-status');
    var $formatBadge = $('#' + uid + '-format-badge');
    var $reticleBox = $('#' + uid + '-reticle-box');
    var $errOverlay = $('#' + uid + '-error-overlay');
    var $errTitle = $('#' + uid + '-error-title');
    var $errMsg = $('#' + uid + '-error-msg');
    var $torchBtn = $('#' + uid + '-torch-btn');
    var $deviceRow = $('#' + uid + '-device-row');
    var $deviceSelect = $('#' + uid + '-device-select');
    var $modeSelect = $('#' + uid + '-mode-select');

    function setStatus(dotClass, text) {
      $status.html('<span class="w-2 h-2 rounded-full ' + dotClass + ' shrink-0"></span><span class="truncate">' + escapeHtml(text) + '</span>');
    }

    function applyModeUi(mode) {
      scanMode = mode || 'auto';
      if (scanMode === 'qr') {
        $formatBadge.text('QR Code');
        $reticleBox.removeClass('w-4/5 max-w-[260px] h-2/3').addClass('w-48 h-48 sm:w-52 sm:h-52');
      } else if (scanMode === 'barcode') {
        $formatBadge.text('EAN / Code128 / UPC');
        $reticleBox.removeClass('w-48 h-48 sm:w-52 sm:h-52').addClass('w-4/5 max-w-[260px] h-2/3');
      } else {
        $formatBadge.text('QR / EAN / Code128');
        $reticleBox.removeClass('w-4/5 max-w-[260px] h-2/3').addClass('w-48 h-48 sm:w-52 sm:h-52');
      }
      createNativeBarcodeDetector(scanMode).then(function (det) {
        if (!isStopped) nativeDetector = det;
      });
    }

    function stopTracks() {
      if (scanTimer) {
        clearTimeout(scanTimer);
        scanTimer = null;
      }
      if (activeStream) {
        try {
          activeStream.getTracks().forEach(function (t) { t.stop(); });
        } catch (e) {}
        activeStream = null;
      }
      if (videoEl) {
        try { videoEl.pause(); } catch (e) {}
        try { videoEl.srcObject = null; } catch (e) {}
      }
      torchOn = false;
      $torchBtn.addClass('hidden').text('🔦 Flash');
    }

    function handleDetectedText(rawCode) {
      var code = String(rawCode || '').trim();
      if (!code || isStopped) return;
      var now = Date.now();
      var cooldown = typeof options.cooldownMs === 'number' ? options.cooldownMs : 1500;
      if (code === lastDecoded && (now - lastDecodedAt) < cooldown) return;
      lastDecoded = code;
      lastDecodedAt = now;
      playScannerBeep();
      setStatus('bg-emerald-400', 'Terbaca: ' + code);
      if (typeof options.onDetected === 'function') {
        options.onDetected(code);
      }
    }

    function scheduleNextTick(delayMs) {
      if (isStopped || !activeStream) return;
      if (scanTimer) clearTimeout(scanTimer);
      scanTimer = setTimeout(runScanTick, delayMs || 140);
    }

    function runScanTick() {
      if (isStopped || !activeStream || !videoEl) return;
      if (videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) {
        scheduleNextTick(150);
        return;
      }

      scanTickCount += 1;
      var vw = videoEl.videoWidth;
      var vh = videoEl.videoHeight;
      var maxDim = 800;
      var scale = Math.min(1, maxDim / Math.max(vw, vh));
      var cw = Math.max(1, Math.round(vw * scale));
      var ch = Math.max(1, Math.round(vh * scale));

      if (offscreenCanvas.width !== cw || offscreenCanvas.height !== ch) {
        offscreenCanvas.width = cw;
        offscreenCanvas.height = ch;
      }

      var nativePromise = nativeDetector
        ? nativeDetector.detect(videoEl).then(function (items) {
            return items && items.length && items[0].rawValue ? String(items[0].rawValue) : null;
          }).catch(function () { return null; })
        : Promise.resolve(null);

      nativePromise.then(function (nativeCode) {
        if (isStopped || !activeStream) return;
        if (nativeCode) {
          handleDetectedText(nativeCode);
          scheduleNextTick(180);
          return;
        }
        try {
          offscreenCtx.drawImage(videoEl, 0, 0, cw, ch);
          var zxingCode = decodeCanvasWithZXing(offscreenCanvas, offscreenCtx, scanMode, scanTickCount, false);
          if (zxingCode) {
            handleDetectedText(zxingCode);
          }
        } catch (e) {
          // Never let a single frame error stall the scanner loop
        }
        scheduleNextTick(140);
      });
    }

    function populateDevices(currentTrackDeviceId) {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') return;
      navigator.mediaDevices.enumerateDevices().then(function (devices) {
        if (isStopped) return;
        var cams = devices.filter(function (d) { return d.kind === 'videoinput'; });
        if (cams.length > 1) {
          $deviceSelect.html(cams.map(function (c, idx) {
            var label = c.label || ('Kamera #' + (idx + 1));
            var sel = (currentTrackDeviceId && c.deviceId === currentTrackDeviceId) ? ' selected' : '';
            return '<option value="' + escapeHtml(c.deviceId) + '"' + sel + '>' + escapeHtml(label) + '</option>';
          }).join(''));
          $deviceRow.removeClass('hidden');
        } else {
          $deviceRow.addClass('hidden');
        }
      }).catch(function () {});
    }

    function startCamera(deviceId) {
      if (isStopped) return;
      stopTracks();
      $errOverlay.addClass('hidden');

      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        $errOverlay.removeClass('hidden');
        $errTitle.text('Browser / Koneksi Tidak Mendukung Kamera');
        $errMsg.text('Akses kamera memerlukan HTTPS atau http://localhost (XAMPP). Anda tetap bisa scan QR/barcode lewat upload gambar atau input SKU manual di bawah.');
        setStatus('bg-rose-500', 'Kamera tidak didukung');
        return;
      }

      setStatus('bg-amber-400 animate-pulse', 'Mengaktifkan kamera...');
      var constraints = deviceId
        ? { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }
        : { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

      navigator.mediaDevices.getUserMedia(constraints)
        .catch(function (err) {
          if (err && (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError')) {
            return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          }
          throw err;
        })
        .then(function (stream) {
          if (isStopped) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            return;
          }
          activeStream = stream;
          var track = stream.getVideoTracks()[0];
          var settings = track && typeof track.getSettings === 'function' ? track.getSettings() : {};
          populateDevices(settings.deviceId);

          if (track && typeof track.getCapabilities === 'function') {
            var caps = track.getCapabilities();
            if (caps && caps.torch) {
              $torchBtn.removeClass('hidden');
            }
          }

          videoEl.srcObject = stream;
          videoEl.play().catch(function () {});
          setStatus('bg-emerald-400 animate-pulse', 'Kamera aktif · Arahkan ke QR Code / barcode SKU');
          scheduleNextTick(180);
        })
        .catch(function (err) {
          if (isStopped) return;
          var name = err && err.name ? err.name : '';
          var title = 'Gagal Membuka Kamera';
          var msg = 'Periksa izin kamera pada browser Anda atau gunakan input manual / upload foto QR Code.';
          if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
            title = 'Izin Kamera Ditolak';
            msg = 'Klik ikon gembok/kamera di address bar browser lalu pilih Izinkan (Allow) untuk kamera.';
          } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
            title = 'Kamera Tidak Ditemukan';
            msg = 'Perangkat tidak memiliki webcam/kamera aktif. Gunakan fitur Dari Gambar atau ketik SKU manual.';
          } else if (name === 'NotReadableError' || name === 'TrackStartError') {
            title = 'Kamera Sedang Digunakan';
            msg = 'Kamera sedang dipakai aplikasi lain (Zoom/Meet/tab lain). Tutup aplikasi tersebut lalu coba lagi.';
          }
          $errTitle.text(title);
          $errMsg.text(msg);
          $errOverlay.removeClass('hidden');
          setStatus('bg-rose-500', title);
        });
    }

    function decodeImageFile(file) {
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var imgUrl = ev.target && ev.target.result;
        if (!imgUrl) return;
        setStatus('bg-amber-400 animate-pulse', 'Membaca QR Code / barcode dari gambar...');
        var img = new Image();
        img.onload = function () {
          decodeStaticImageMultiPass(img, scanMode).then(function (txt) {
            if (isStopped) return;
            if (txt) {
              handleDetectedText(txt);
            } else {
              setStatus('bg-rose-500', 'QR Code / barcode tidak terbaca pada gambar tersebut');
              showToast({ title: 'Tidak Terbaca', message: 'Pastikan QR Code atau barcode terlihat jelas dan tidak buram.', type: 'warning' });
            }
          });
        };
        img.onerror = function () {
          if (isStopped) return;
          setStatus('bg-rose-500', 'File gambar gagal dimuat');
        };
        img.src = imgUrl;
      };
      reader.readAsDataURL(file);
    }

    $('#' + uid + '-retry-btn').on('click', function () {
      startCamera($deviceSelect.val() || '');
    });

    $deviceSelect.on('change', function () {
      startCamera(String($(this).val() || ''));
    });

    $modeSelect.on('change', function () {
      applyModeUi(String($(this).val() || 'auto'));
    });

    $torchBtn.on('click', function () {
      if (!activeStream) return;
      var track = activeStream.getVideoTracks()[0];
      if (!track || typeof track.applyConstraints !== 'function') return;
      torchOn = !torchOn;
      track.applyConstraints({ advanced: [{ torch: torchOn }] }).then(function () {
        $torchBtn.text(torchOn ? '🔦 Flash ON' : '🔦 Flash');
      }).catch(function () {
        torchOn = false;
      });
    });

    $('#' + uid + '-file, #' + uid + '-file-fallback').on('change', function () {
      var file = this.files && this.files[0];
      if (file) decodeImageFile(file);
      this.value = '';
    });

    $(document).off('paste.' + uid).on('paste.' + uid, function (e) {
      if (isStopped) return;
      var clip = e.originalEvent && e.originalEvent.clipboardData;
      if (!clip || !clip.items) return;
      for (var i = 0; i < clip.items.length; i++) {
        if (clip.items[i].type && clip.items[i].type.indexOf('image/') === 0) {
          var blob = clip.items[i].getAsFile();
          if (blob) {
            decodeImageFile(blob);
            break;
          }
        }
      }
    });

    applyModeUi(scanMode);
    startCamera();

    return {
      stop: function () {
        isStopped = true;
        $(document).off('paste.' + uid);
        stopTracks();
      },
      restart: function () {
        isStopped = false;
        startCamera($deviceSelect.val() || '');
      },
      setMode: function (mode) {
        $modeSelect.val(mode || 'auto');
        applyModeUi(mode || 'auto');
      },
      decodeFile: decodeImageFile
    };
  }

  function resolveAppUrl(relPath) {
    var clean = String(relPath || '').replace(/^\.\//, '');
    if (/^https?:\/\//i.test(clean) || clean.charAt(0) === '/') return clean;
    if (global.document && global.document.baseURI) {
      try {
        var basePath = new URL(global.document.baseURI).pathname || '/';
        if (!basePath.endsWith('/')) basePath = basePath.replace(/[^/]*$/, '');
        return basePath + clean;
      } catch (e) {}
    }
    var path = (global.location && global.location.pathname) || '/';
    var idxMatch = path.match(/^(.*?)\/(?:index\.(?:html|php))(?:\/.*)?$/i);
    if (idxMatch) {
      return (idxMatch[1] || '') + '/' + clean;
    }
    var dir = path.endsWith('/') ? path : path.replace(/[^/]*$/, '');
    return dir + clean;
  }

  global.AuraUtils = {
    formatCurrency: formatCurrency,
    formatNumber: formatNumber,
    formatDate: formatDate,
    slugify: slugify,
    escapeHtml: escapeHtml,
    downloadCSV: downloadCSV,
    downloadJSON: downloadJSON,
    debounce: debounce,
    readImageFileAsDataUrl: readImageFileAsDataUrl,
    renderImageUploadField: renderImageUploadField,
    bindImageUploadField: bindImageUploadField,
    renderRichTextEditor: renderRichTextEditor,
    bindRichTextEditor: bindRichTextEditor,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    confirmAction: confirmAction,
    destroyDataTable: destroyDataTable,
    initDataTable: initDataTable,
    renderAreaSplineChart: renderAreaSplineChart,
    renderDonutChart: renderDonutChart,
    playScannerBeep: playScannerBeep,
    extractSkuCandidates: extractSkuCandidates,
    generateQrCodeDataUrl: generateQrCodeDataUrl,
    mountBarcodeScanner: mountBarcodeScanner,
    resolveAppUrl: resolveAppUrl
  };

  global.AuraStore = new StateStore();
})(window, window.jQuery);
