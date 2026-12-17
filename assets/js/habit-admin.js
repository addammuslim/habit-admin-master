(function ($) {
  'use strict';

  var state = {
    activeBrandId: '',
    currentPage: 'pages/dashboard.php',
    currentTitle: 'Overview Habit Group',
    activeTabsByPage: {}
  };

  function escHtml(str) {
    return $('<div>').text(str == null ? '' : String(str)).html();
  }

  function showToast(message, type) {
    var ok = type !== 'error';
    var cls = ok
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600'
      : 'border-rose-500/40 bg-rose-500/10 text-rose-600';
    var title = ok ? 'Berhasil' : 'Gagal';
    var $toast = $(
      '<div class="toast-item">' +
        '<div class="px-2 py-1 rounded text-[11px] font-bold border ' + cls + '">' + title + '</div>' +
        '<div class="flex-1 text-xs text-[var(--text)] leading-snug"></div>' +
        '<button type="button" class="text-xs text-[var(--muted)] hover:text-[var(--text)] toast-close">✕</button>' +
      '</div>'
    );
    $toast.find('.flex-1').text(message || '');
    $('#toast-container').append($toast);
    $toast.find('.toast-close').on('click', function () {
      $toast.remove();
    });
    setTimeout(function () {
      $toast.fadeOut(200, function () {
        $(this).remove();
      });
    }, 3600);
  }

  function openModal(title, html, sizeClass) {
    $('#global-modal-title').text(title || 'Detail');
    $('#global-modal-dialog')
      .removeClass('modal-sm modal-md modal-lg modal-xl')
      .addClass(sizeClass || 'modal-md');
    $('#global-modal-body').html(html);
    $('#global-modal').removeClass('hidden');
  }

  function closeModal() {
    $('#global-modal').addClass('hidden');
    $('#global-modal-body').empty();
  }

  function buildImageFieldHtml(name, currentVal, label) {
    var val = currentVal ? String(currentVal).trim() : '';
    var preview = val || '/assets/images/artisan_coffee.jpg';
    var fileLabel = val ? val.split('/').pop() : 'Belum ada file dipilih';
    return (
      '<div>' +
        '<label class="form-label text-xs">' + escHtml(label || 'Gambar') + '</label>' +
        '<div class="img-upload-box flex items-center gap-3 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]">' +
          '<div class="w-20 h-16 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface)] shrink-0">' +
            '<img src="' + escHtml(preview) + '" alt="Preview" class="img-preview-thumb w-full h-full object-cover" onerror="this.src=\'/assets/images/artisan_coffee.jpg\'">' +
          '</div>' +
          '<div class="min-w-0 flex-1 space-y-1">' +
            '<input type="hidden" name="' + escHtml(name) + '" class="img-current-val" value="' + escHtml(val) + '">' +
            '<input type="file" name="' + escHtml(name) + '_file" accept="image/*" class="img-upload-input block w-full text-xs text-[var(--muted)]">' +
            '<div class="img-file-label text-[11px] text-[var(--muted)] truncate">' + escHtml(fileLabel) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function buildRichTextFieldHtml(name, currentVal, label, minHeight) {
    var raw = currentVal ? String(currentVal) : '';
    var displayHtml = raw;
    if (displayHtml !== '' && displayHtml.indexOf('<') === -1) {
      displayHtml = '<p>' + escHtml(displayHtml).replace(/\n/g, '<br>') + '</p>';
    }
    return (
      '<div class="rte-field">' +
        (label ? '<label class="form-label text-xs">' + escHtml(label) + '</label>' : '') +
        '<div class="rte-wrapper">' +
          '<div class="rte-toolbar">' +
            '<button type="button" class="rte-btn font-bold" data-cmd="bold" title="Bold">B</button>' +
            '<button type="button" class="rte-btn italic" data-cmd="italic" title="Italic">I</button>' +
            '<button type="button" class="rte-btn underline" data-cmd="underline" title="Underline">U</button>' +
            '<span class="rte-sep"></span>' +
            '<button type="button" class="rte-btn" data-cmd="formatBlock" data-val="H3" title="Subjudul">H3</button>' +
            '<button type="button" class="rte-btn" data-cmd="insertUnorderedList" title="Bullet List">• List</button>' +
            '<button type="button" class="rte-btn" data-cmd="insertOrderedList" title="Numbered List">1. List</button>' +
            '<button type="button" class="rte-btn" data-cmd="formatBlock" data-val="BLOCKQUOTE" title="Kutipan">❝</button>' +
            '<button type="button" class="rte-btn" data-cmd="removeFormat" title="Bersihkan Format">✕</button>' +
          '</div>' +
          '<div class="rte-editor" contenteditable="true" style="min-height:' + escHtml(minHeight || '120px') + ';">' + displayHtml + '</div>' +
          '<textarea name="' + escHtml(name) + '" class="hidden rte-hidden-input">' + escHtml(raw) + '</textarea>' +
        '</div>' +
      '</div>'
    );
  }

  function syncRichEditors($scope) {
    var $root = $scope && $scope.length ? $scope : $(document);
    $root.find('.rte-wrapper').each(function () {
      var $wrap = $(this);
      var html = $wrap.find('.rte-editor').html();
      if (html === '<br>' || html === '<div><br></div>') html = '';
      $wrap.find('.rte-hidden-input').val(html);
    });
  }

  function initTables() {
    if (!$.fn.DataTable) return;
    $('#app-content table.data-table').each(function () {
      var $tbl = $(this);
      if ($tbl.data('dt-init') || $tbl.find('tbody td[colspan]').length > 0) return;
      $tbl.data('dt-init', true);
      $tbl.DataTable({
        pageLength: 10,
        ordering: false,
        language: {
          search: 'Cari:',
          lengthMenu: 'Tampilkan _MENU_',
          info: '_START_–_END_ dari _TOTAL_',
          emptyTable: 'Belum ada data.',
          zeroRecords: 'Data tidak ditemukan.'
        }
      });
    });
  }

  function restoreActiveTab() {
    var $tabs = $('#app-content .ui-tab-btn');
    if (!$tabs.length) return;
    var key = state.currentPage.split('?')[0];
    var saved = state.activeTabsByPage[key];
    var $target = saved ? $tabs.filter('[data-tab="' + saved + '"]').first() : $tabs.first();
    if (!$target.length) $target = $tabs.first();
    activateTab($target);
  }

  function activateTab($btn) {
    if (!$btn || !$btn.length) return;
    var tabId = $btn.attr('data-tab');
    var $scope = $btn.closest('[data-tab-scope]').length ? $btn.closest('[data-tab-scope]') : $('#app-content');
    $scope.find('.ui-tab-btn').removeClass('is-active');
    $btn.addClass('is-active');
    $scope.find('.ui-tab-panel').addClass('hidden');
    $scope.find('.ui-tab-panel[data-tab-panel="' + tabId + '"]').removeClass('hidden');
    var pageKey = state.currentPage.split('?')[0];
    state.activeTabsByPage[pageKey] = tabId;
  }

  function markActiveNav(pageUrl) {
    $('.nav-link-btn').removeClass('bg-[var(--primary-light)] text-[var(--primary)]').addClass('text-[var(--text-secondary)]');
    var cleanPage = pageUrl.split('?')[0];
    $('.nav-link-btn[data-page="' + cleanPage + '"], .nav-link-btn[data-brand-page="' + cleanPage + '"]')
      .removeClass('text-[var(--text-secondary)]')
      .addClass('bg-[var(--primary-light)] text-[var(--primary)]');
  }

  function loadPage(pageUrl, title) {
    if (!pageUrl) return;
    state.currentPage = pageUrl;
    if (title) {
      state.currentTitle = title;
      $('#topbar-page-title').text(title);
    }
    markActiveNav(pageUrl);

    $('#app-content').html('<div class="card p-10 text-center text-xs text-[var(--muted)]">Memuat halaman...</div>');
    $.ajax({
      url: pageUrl,
      method: 'GET',
      cache: false,
      success: function (html) {
        $('#app-content').html(html);
        restoreActiveTab();
        initTables();
        closeMobileSidebar();
      },
      error: function () {
        $('#app-content').html('<div class="card p-8 text-center text-xs text-[var(--danger)]">Gagal memuat halaman: ' + escHtml(pageUrl) + '</div>');
      }
    });
  }

  function applyBrandSwitch(brandId, targetSubPage, targetTitle) {
    state.activeBrandId = brandId ? String(brandId) : '';
    var $select = $('#sidebar-brand-select');
    if ($select.val() !== state.activeBrandId) {
      $select.val(state.activeBrandId);
    }

    if (!state.activeBrandId) {
      $('#nav-group-brand').addClass('hidden');
      $('#nav-group-habit').removeClass('hidden');
      $('#sidebar-brand-badge').text('HG');
      $('#sidebar-context-title').text('Habit Group');
      $('#sidebar-context-subtitle').text('Kolektif · Pusat CMS');
      $('#topbar-scope-badge').text('Habit Group');
      loadPage(targetSubPage || 'pages/dashboard.php', targetTitle || 'Overview Habit Group');
      return;
    }

    var $opt = $select.find('option:selected');
    var brandName = $opt.attr('data-name') || $opt.text();
    var brandSlug = $opt.attr('data-slug') || '';
    var brandCode = $opt.attr('data-code') || 'BR';

    $('#nav-group-habit').addClass('hidden');
    $('#nav-group-brand').removeClass('hidden');
    $('#sidebar-brand-badge').text(brandCode);
    $('#sidebar-context-title').text(brandName);
    $('#sidebar-context-subtitle').text('Pengaturan Brand Khusus');
    $('#active-brand-sidebar-name').text(brandName);
    $('#active-brand-sidebar-slug').text('/brand/' + brandSlug);
    $('#topbar-scope-badge').text(brandName);

    var basePage = targetSubPage || 'pages/brand-profile.php';
    var pageTitle = targetTitle || ('Profil Brand · ' + brandName);
    loadPage(basePage + '?brand_id=' + encodeURIComponent(state.activeBrandId), pageTitle);
  }

  function refreshBrandSelectOptions() {
    $.getJSON('proses/brand-proses.php', { action: 'list_brands' }, function (res) {
      if (!res || !res.success || !Array.isArray(res.brands)) return;
      var $select = $('#sidebar-brand-select');
      var prevVal = state.activeBrandId;
      var $optGroup = $select.find('optgroup');
      $optGroup.empty();
      $.each(res.brands, function (_, b) {
        var $o = $('<option></option>')
          .val(b.id)
          .attr('data-name', b.name)
          .attr('data-slug', b.slug)
          .attr('data-code', b.index_code)
          .text(b.index_code + ' · ' + b.name);
        $optGroup.append($o);
      });
      $('#sidebar-brand-count').text(res.brands.length);
      if (prevVal && $select.find('option[value="' + prevVal + '"]').length) {
        $select.val(prevVal);
      } else if (prevVal) {
        applyBrandSwitch('');
      }
    });
  }

  function closeMobileSidebar() {
    $('#app-sidebar').removeClass('sidebar-open');
    $('#sidebar-backdrop').removeClass('active').addClass('hidden');
  }

  // =========================================================================
  // ENTITY MODAL SCHEMAS (Lengkap + Input File Gambar + Live Preview)
  // =========================================================================
  function getBrandOptions() {
    var opts = [{ value: '', label: 'Habit Group (Umum)' }];
    $('#sidebar-brand-select optgroup option').each(function () {
      opts.push({ value: $(this).val(), label: $(this).attr('data-name') || $(this).text() });
    });
    return opts;
  }

  var ENTITY_SCHEMAS = {
    page_setting: {
      titleAdd: 'Edit Pengaturan Halaman',
      titleEdit: 'Edit Halaman & Cover',
      proses: 'proses/habit-settings-proses.php',
      action: 'save_page_setting',
      reload: 'pages/page-settings.php',
      size: 'modal-lg',
      fields: [
        { name: 'nav_label', label: 'Label Navigasi Menu', type: 'text', required: true },
        { name: 'cover_eyebrow', label: 'Cover Eyebrow', type: 'text' },
        { name: 'cover_title', label: 'Judul Cover Halaman', type: 'text', span: 2 },
        { name: 'cover_subtitle', label: 'Subjudul Cover', type: 'richtext', span: 2, minHeight: '95px' },
        { name: 'cover_image', label: 'Gambar Cover Halaman', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' },
        { name: 'seo_description', label: 'SEO Description', type: 'richtext', span: 2, minHeight: '90px' },
        { name: 'show_in_topbar', label: 'Tampil di Topbar', type: 'checkbox', default: 1 },
        { name: 'show_in_menu', label: 'Tampil di Menu Drawer', type: 'checkbox', default: 1 },
        { name: 'show_in_footer', label: 'Tampil di Footer', type: 'checkbox', default: 1 }
      ]
    },
    home_section: {
      titleAdd: 'Edit Section Beranda',
      titleEdit: 'Edit Blok Section Beranda',
      proses: 'proses/habit-settings-proses.php',
      action: 'save_home_section',
      reload: 'pages/home-sections.php',
      size: 'modal-lg',
      fields: [
        { name: 'eyebrow', label: 'Eyebrow', type: 'text' },
        { name: 'headline', label: 'Headline Utama', type: 'text', required: true },
        { name: 'description', label: 'Deskripsi Section', type: 'richtext', span: 2, minHeight: '110px' },
        { name: 'cta_label', label: 'Label Tombol (CTA)', type: 'text' },
        { name: 'cta_url', label: 'URL Tombol (CTA)', type: 'text' },
        { name: 'image_url', label: 'Gambar Section (Opsional)', type: 'image', span: 2 },
        { name: 'is_active', label: 'Aktifkan Section di Beranda', type: 'checkbox', default: 1 }
      ]
    },
    cinema_slide: {
      titleAdd: '+ Tambah Cinema Hero Slide',
      titleEdit: 'Edit Cinema Hero Slide',
      proses: 'proses/habit-settings-proses.php',
      action: 'save_cinema_slide',
      reload: 'pages/home-sections.php',
      size: 'modal-md',
      fields: [
        { name: 'brand_id', label: 'Brand Terkait', type: 'select', dynamicOptions: getBrandOptions },
        { name: 'location_label', label: 'Label Lokasi / Slide', type: 'text', required: true },
        { name: 'alt_text', label: 'Alt Text / Deskripsi Visual', type: 'text', span: 2 },
        { name: 'image_url', label: 'Gambar Slide Hero', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' },
        { name: 'is_active', label: 'Aktifkan Slide', type: 'checkbox', default: 1 }
      ]
    },
    brand_create: {
      titleAdd: '+ Tambah Brand Baru ke Kolektif',
      titleEdit: 'Edit Info Brand',
      proses: 'proses/brand-proses.php',
      action: 'create_brand',
      reload: 'pages/brands.php',
      refreshBrands: true,
      size: 'modal-lg',
      fields: [
        { name: 'name', label: 'Nama Brand', type: 'text', required: true },
        { name: 'category', label: 'Kategori', type: 'select', options: [
          { value: 'kopi-roti', label: 'Kopi & Roti (kopi-roti)' },
          { value: 'kuliner', label: 'Kuliner (kuliner)' },
          { value: 'ruang-vila', label: 'Ruang & Vila (ruang-vila)' }
        ]},
        { name: 'category_label', label: 'Label Kategori (opsional)', type: 'text', placeholder: 'Otomatis jika dikosongkan' },
        { name: 'tagline', label: 'Tagline Singkat', type: 'text' },
        { name: 'location', label: 'Lokasi Singkat', type: 'text', default: 'Sukabumi' },
        { name: 'hours', label: 'Jam Operasional', type: 'text', default: '08.00 — 22.00 WIB' },
        { name: 'established_year', label: 'Tahun Berdiri', type: 'text', default: '2026' },
        { name: 'full_address', label: 'Alamat Lengkap', type: 'text' },
        { name: 'short_desc', label: 'Deskripsi Singkat Brand', type: 'richtext', span: 2, minHeight: '110px' },
        { name: 'cover_image', label: 'Cover Image Brand', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    brand_gallery: {
      titleAdd: '+ Tambah Foto Galeri Brand',
      titleEdit: 'Edit Foto Galeri Brand',
      proses: 'proses/brand-proses.php',
      action: 'save_brand_gallery',
      size: 'modal-md',
      fields: [
        { name: 'title', label: 'Judul Foto', type: 'text', required: true },
        { name: 'grid_span', label: 'Ukuran Grid', type: 'select', options: [
          { value: 'wide', label: 'Wide (Lebar)' },
          { value: 'narrow', label: 'Narrow (Sempit)' }
        ]},
        { name: 'caption', label: 'Caption / Keterangan', type: 'richtext', span: 2, minHeight: '95px' },
        { name: 'image_url', label: 'Upload Foto Galeri', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    brand_crew: {
      titleAdd: '+ Tambah Anggota Crew',
      titleEdit: 'Edit Anggota Crew',
      proses: 'proses/brand-proses.php',
      action: 'save_brand_crew',
      size: 'modal-md',
      fields: [
        { name: 'name', label: 'Nama Crew', type: 'text', required: true },
        { name: 'role', label: 'Peran / Jabatan', type: 'text', required: true },
        { name: 'note', label: 'Catatan / Fokus Peran', type: 'richtext', span: 2, minHeight: '95px' },
        { name: 'photo_url', label: 'Foto Crew', type: 'image', span: 2, default: '/assets/images/admin_avatar.jpg' }
      ]
    },
    brand_experience: {
      titleAdd: '+ Tambah Pengalaman Tamu',
      titleEdit: 'Edit Pengalaman Tamu',
      proses: 'proses/brand-proses.php',
      action: 'save_brand_experience',
      size: 'modal-md',
      fields: [
        { name: 'title', label: 'Judul Pengalaman', type: 'text', span: 2, required: true },
        { name: 'detail', label: 'Deskripsi Pengalaman', type: 'richtext', span: 2, minHeight: '105px' },
        { name: 'image_url', label: 'Foto Pengalaman', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    brand_spec: {
      titleAdd: '+ Tambah Spesifikasi Atmosfer',
      titleEdit: 'Edit Spesifikasi Atmosfer',
      proses: 'proses/brand-proses.php',
      action: 'save_brand_spec',
      size: 'modal-sm',
      fields: [
        { name: 'spec_label', label: 'Label Spesifikasi', type: 'text', required: true, span: 2 },
        { name: 'spec_value', label: 'Nilai / Detail', type: 'text', required: true, span: 2 }
      ]
    },
    brand_product: {
      titleAdd: '+ Tambah Menu / Layanan',
      titleEdit: 'Edit Menu / Layanan',
      proses: 'proses/brand-proses.php',
      action: 'save_brand_product',
      size: 'modal-md',
      fields: [
        { name: 'product_type', label: 'Tipe Item', type: 'select', options: [
          { value: 'signatures', label: 'Menu Andalan (signatures)' },
          { value: 'services', label: 'Paket Layanan (services)' }
        ]},
        { name: 'price_label', label: 'Label Harga', type: 'text', placeholder: 'Rp 45.000', required: true },
        { name: 'name', label: 'Nama Menu / Layanan', type: 'text', span: 2, required: true },
        { name: 'description', label: 'Deskripsi Menu / Layanan', type: 'richtext', span: 2, minHeight: '100px' },
        { name: 'image_url', label: 'Foto Menu / Layanan', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' },
        { name: 'is_available', label: 'Tersedia untuk Tamu', type: 'checkbox', default: 1, span: 2 }
      ]
    },
    brand_versatility: {
      titleAdd: '+ Tambah Paket Acara (Versatility)',
      titleEdit: 'Edit Paket Acara',
      proses: 'proses/brand-proses.php',
      action: 'save_brand_versatility',
      size: 'modal-md',
      fields: [
        { name: 'title', label: 'Judul Paket Acara', type: 'text', required: true },
        { name: 'capacity_label', label: 'Kapasitas Tamu', type: 'text', placeholder: 'Hingga 140 tamu', required: true },
        { name: 'description', label: 'Deskripsi Paket', type: 'richtext', span: 2, minHeight: '105px' },
        { name: 'image_url', label: 'Foto Paket Acara', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    metric: {
      titleAdd: '+ Tambah Metrik Habit Group',
      titleEdit: 'Edit Metrik Habit Group',
      proses: 'proses/about-proses.php',
      action: 'save_metric',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'metric_value', label: 'Angka / Nilai Metrik', type: 'text', required: true, placeholder: '7+' },
        { name: 'metric_label', label: 'Label Utama', type: 'text', required: true, placeholder: 'Destinasi Aktif' },
        { name: 'metric_sublabel', label: 'Sublabel Keterangan', type: 'text', span: 2 },
        { name: 'show_on_home', label: 'Tampil di Beranda', type: 'checkbox', default: 1 },
        { name: 'show_on_about', label: 'Tampil di About', type: 'checkbox', default: 1 }
      ]
    },
    story: {
      titleAdd: '+ Tambah Cerita About',
      titleEdit: 'Edit Cerita About',
      proses: 'proses/about-proses.php',
      action: 'save_story',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'tab_label', label: 'Label Tab (cth: 01 · Akar Kami)', type: 'text', required: true },
        { name: 'headline', label: 'Headline Cerita', type: 'text', required: true },
        { name: 'content', label: 'Isi Cerita Lengkap', type: 'richtext', span: 2, minHeight: '125px' },
        { name: 'image_url', label: 'Gambar Cerita', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    vision_mission: {
      titleAdd: '+ Tambah Visi / Misi',
      titleEdit: 'Edit Visi / Misi',
      proses: 'proses/about-proses.php',
      action: 'save_vision_mission',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'item_type', label: 'Tipe', type: 'select', span: 2, options: [
          { value: 'mission', label: 'Misi (mission)' },
          { value: 'vision', label: 'Visi (vision)' }
        ]},
        { name: 'title', label: 'Judul Visi / Misi', type: 'text', span: 2, required: true },
        { name: 'description', label: 'Penjelasan Lengkap', type: 'richtext', span: 2, minHeight: '105px' }
      ]
    },
    milestone: {
      titleAdd: '+ Tambah Milestone Perjalanan',
      titleEdit: 'Edit Milestone Perjalanan',
      proses: 'proses/about-proses.php',
      action: 'save_milestone',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'year_label', label: 'Tahun', type: 'text', required: true, placeholder: '2026' },
        { name: 'title', label: 'Judul Pencapaian', type: 'text', required: true },
        { name: 'description', label: 'Deskripsi Milestone', type: 'richtext', span: 2, minHeight: '110px' },
        { name: 'image_url', label: 'Foto Milestone', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    team_member: {
      titleAdd: '+ Tambah Tim Kepemimpinan',
      titleEdit: 'Edit Tim Kepemimpinan',
      proses: 'proses/about-proses.php',
      action: 'save_team_member',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'name', label: 'Nama Lengkap', type: 'text', required: true },
        { name: 'role', label: 'Jabatan', type: 'text', required: true },
        { name: 'photo_url', label: 'Foto Anggota Tim', type: 'image', span: 2, default: '/assets/images/admin_avatar.jpg' },
        { name: 'is_active', label: 'Status Aktif', type: 'checkbox', default: 1, span: 2 }
      ]
    },
    about_gallery: {
      titleAdd: '+ Tambah Galeri About',
      titleEdit: 'Edit Galeri About',
      proses: 'proses/about-proses.php',
      action: 'save_about_gallery',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'title', label: 'Judul Foto', type: 'text', span: 2, required: true },
        { name: 'caption', label: 'Caption Foto', type: 'richtext', span: 2, minHeight: '95px' },
        { name: 'image_url', label: 'Foto Galeri About', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    expansion_city: {
      titleAdd: '+ Tambah Kota Ekspansi',
      titleEdit: 'Edit Kota Ekspansi',
      proses: 'proses/about-proses.php',
      action: 'save_expansion_city',
      reload: 'pages/about-cms.php',
      size: 'modal-md',
      fields: [
        { name: 'city_name', label: 'Nama Kota', type: 'text', required: true },
        { name: 'region_label', label: 'Provinsi / Wilayah', type: 'text' },
        { name: 'status', label: 'Status Ekspansi', type: 'select', options: [
          { value: 'active', label: 'Wilayah Aktif (active)' },
          { value: 'target', label: 'Target Ekspansi (target)' }
        ]},
        { name: 'target_badge', label: 'Badge Target (cth: Target 2028)', type: 'text' },
        { name: 'summary', label: 'Ringkasan Rencana Ekspansi', type: 'richtext', span: 2, minHeight: '100px' },
        { name: 'is_default', label: 'Jadikan Pilihan Default di Peta', type: 'checkbox', default: 0, span: 2 }
      ]
    },
    journal: {
      titleAdd: '+ Tulis Artikel Journal Baru',
      titleEdit: 'Edit Artikel Journal',
      proses: 'proses/journal-proses.php',
      action: 'save_journal',
      reload: 'pages/journal.php',
      size: 'modal-xl',
      fields: [
        { name: 'title', label: 'Judul Artikel', type: 'text', span: 2, required: true },
        { name: 'subtitle', label: 'Subjudul Ringkas', type: 'text', span: 2 },
        { name: 'category', label: 'Kategori', type: 'select', options: [
          { value: 'ruang', label: 'Ruang & Arsitektur' },
          { value: 'rasa', label: 'Dapur & Rasa' }
        ]},
        { name: 'brand_id', label: 'Relasi Brand', type: 'select', dynamicOptions: getBrandOptions },
        { name: 'location_label', label: 'Lokasi', type: 'text', default: 'Sukabumi' },
        { name: 'home_slot', label: 'Slot Beranda', type: 'select', options: [
          { value: 'none', label: 'Tidak di Beranda (hanya /journal)' },
          { value: 'lead', label: 'Lead (Artikel Utama Beranda)' },
          { value: 'pair', label: 'Pair (Artikel Pendamping)' }
        ]},
        { name: 'status', label: 'Status Publikasi', type: 'select', options: [
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Draft' }
        ]},
        { name: 'cover_image', label: 'Cover Artikel Journal', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' },
        { name: 'opening_paragraphs', label: 'Isi Artikel Utama', type: 'richtext', span: 2, minHeight: '170px' },
        { name: 'pull_quote', label: 'Kutipan Pilihan / Pull Quote (Opsional)', type: 'text', span: 2 }
      ]
    },
    event: {
      titleAdd: '+ Tambah News / Event Baru',
      titleEdit: 'Edit News / Event',
      proses: 'proses/event-proses.php',
      action: 'save_event',
      reload: 'pages/news-events.php',
      size: 'modal-xl',
      fields: [
        { name: 'type', label: 'Tipe Konten', type: 'select', options: [
          { value: 'event', label: 'Event (Agenda Acara)' },
          { value: 'news', label: 'News (Berita Resmi)' }
        ]},
        { name: 'brand_id', label: 'Relasi Brand', type: 'select', dynamicOptions: getBrandOptions },
        { name: 'title', label: 'Judul Agenda / Berita', type: 'text', span: 2, required: true },
        { name: 'category_label', label: 'Label Kategori (opsional)', type: 'text', placeholder: 'Otomatis sesuai tipe jika kosong' },
        { name: 'event_date', label: 'Tanggal Acara', type: 'date' },
        { name: 'time_label', label: 'Jam / Waktu', type: 'text', default: '09.00 – 18.00 WIB' },
        { name: 'location_short', label: 'Lokasi Singkat', type: 'text', default: 'Sukabumi' },
        { name: 'venue_name', label: 'Nama Venue', type: 'text' },
        { name: 'home_slot', label: 'Slot Beranda', type: 'select', options: [
          { value: 'none', label: 'Tidak di Beranda' },
          { value: 'spotlight', label: 'Spotlight (Sorotan Utama)' },
          { value: 'timetable', label: 'Timetable (Daftar Jadwal Home)' }
        ]},
        { name: 'full_address', label: 'Alamat Lengkap Venue', type: 'text', span: 2 },
        { name: 'maps_url', label: 'Google Maps URL', type: 'text' },
        { name: 'status_label', label: 'Status Pendaftaran', type: 'text', default: 'Pendaftaran Dibuka' },
        { name: 'capacity_label', label: 'Kapasitas', type: 'text', default: 'Terbuka untuk umum' },
        { name: 'status', label: 'Status Publikasi', type: 'select', options: [
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Draft' }
        ]},
        { name: 'cover_image', label: 'Cover Agenda / Berita', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' },
        { name: 'body_paragraphs', label: 'Detail & Deskripsi Agenda / Berita', type: 'richtext', span: 2, minHeight: '160px' },
        { name: 'rsvp_enabled', label: 'Aktifkan Form RSVP Pengunjung', type: 'checkbox', default: 1, span: 2 }
      ]
    },
    career: {
      titleAdd: '+ Tambah Lowongan Baru',
      titleEdit: 'Edit Lowongan Kerja',
      proses: 'proses/career-proses.php',
      action: 'save_career',
      reload: 'pages/career.php',
      size: 'modal-lg',
      fields: [
        { name: 'title', label: 'Posisi / Judul Lowongan', type: 'text', span: 2, required: true },
        { name: 'department', label: 'Departemen', type: 'select', options: [
          { value: 'coffee', label: 'Coffee Bar' },
          { value: 'kitchen', label: 'Kitchen & Culinary' },
          { value: 'hospitality', label: 'Hospitality & Service' },
          { value: 'hq', label: 'Habit Group HQ' }
        ]},
        { name: 'brand_id', label: 'Penempatan Brand', type: 'select', dynamicOptions: getBrandOptions },
        { name: 'employment_type', label: 'Tipe Kerja', type: 'text', default: 'Full-time' },
        { name: 'location', label: 'Lokasi Kerja', type: 'text', default: 'Sukabumi' },
        { name: 'summary', label: 'Ringkasan Tugas & Tanggung Jawab', type: 'richtext', span: 2, minHeight: '130px' },
        { name: 'is_open', label: 'Lowongan Dibuka (Terima Lamaran)', type: 'checkbox', default: 1, span: 2 }
      ]
    },
    culture_card: {
      titleAdd: '+ Tambah Kartu Budaya Kerja',
      titleEdit: 'Edit Kartu Budaya Kerja',
      proses: 'proses/career-proses.php',
      action: 'save_culture_card',
      reload: 'pages/career.php',
      size: 'modal-md',
      fields: [
        { name: 'title', label: 'Judul Kartu Budaya Kerja', type: 'text', span: 2, required: true },
        { name: 'image_url', label: 'Foto Budaya Kerja', type: 'image', span: 2, default: '/assets/images/artisan_coffee.jpg' }
      ]
    },
    topic: {
      titleAdd: '+ Tambah Topik Kontak',
      titleEdit: 'Edit Topik Kontak',
      proses: 'proses/inbox-proses.php',
      action: 'save_topic',
      reload: 'pages/contact-inbox.php',
      size: 'modal-md',
      fields: [
        { name: 'label', label: 'Label Topik Kontak', type: 'text', span: 2, required: true },
        { name: 'template_text', label: 'Template Pesan Otomatis', type: 'richtext', span: 2, minHeight: '110px' },
        { name: 'is_active', label: 'Aktifkan Topik', type: 'checkbox', default: 1, span: 2 }
      ]
    }
  };

  function openEntityModal(entityKey, rowData, extraData) {
    var schema = ENTITY_SCHEMAS[entityKey];
    if (!schema) return showToast('Schema form tidak ditemukan: ' + entityKey, 'error');
    var data = rowData || {};
    var extra = extraData || {};
    var isEdit = Number(data.id || 0) > 0;
    var modalTitle = isEdit ? schema.titleEdit : schema.titleAdd;
    var reloadUrl = extra.reload || schema.reload || state.currentPage;

    var formHtml =
      '<form class="space-y-4 ajax-form in-modal-form" data-proses="' + escHtml(schema.proses) + '" data-reload="' + escHtml(reloadUrl) + '"' +
        (schema.refreshBrands ? ' data-refresh-brands="1"' : '') + '>' +
        '<input type="hidden" name="action" value="' + escHtml(schema.action) + '">' +
        '<input type="hidden" name="id" value="' + escHtml(data.id || 0) + '">';

    if (extra.brand_id) {
      formHtml += '<input type="hidden" name="brand_id" value="' + escHtml(extra.brand_id) + '">';
    }

    formHtml += '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">';

    $.each(schema.fields, function (_, f) {
      var val = data[f.name] !== undefined && data[f.name] !== null ? data[f.name] : (f.default !== undefined ? f.default : '');
      var spanCls = f.span === 2 ? ' md:col-span-2' : '';

      if (f.type === 'image') {
        formHtml += '<div class="' + spanCls + '">' + buildImageFieldHtml(f.name, val, f.label) + '</div>';
      } else if (f.type === 'richtext') {
        formHtml += '<div class="' + spanCls + '">' + buildRichTextFieldHtml(f.name, val, f.label, f.minHeight || '120px') + '</div>';
      } else if (f.type === 'checkbox') {
        var checked = Number(val) === 1 || val === true ? ' checked' : '';
        formHtml +=
          '<div class="flex items-center pt-1' + spanCls + '">' +
            '<label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">' +
              '<input type="checkbox" name="' + escHtml(f.name) + '" value="1"' + checked + '>' +
              '<span>' + escHtml(f.label) + '</span>' +
            '</label>' +
          '</div>';
      } else if (f.type === 'select') {
        var opts = typeof f.dynamicOptions === 'function' ? f.dynamicOptions() : (f.options || []);
        formHtml += '<div class="' + spanCls + '"><label class="form-label text-xs">' + escHtml(f.label) + '</label><select name="' + escHtml(f.name) + '" class="form-select text-xs">';
        $.each(opts, function (_, o) {
          var selAttr = String(val) === String(o.value) ? ' selected' : '';
          formHtml += '<option value="' + escHtml(o.value) + '"' + selAttr + '>' + escHtml(o.label) + '</option>';
        });
        formHtml += '</select></div>';
      } else if (f.type === 'textarea') {
        formHtml +=
          '<div class="' + spanCls + '">' +
            '<label class="form-label text-xs">' + escHtml(f.label) + '</label>' +
            '<textarea name="' + escHtml(f.name) + '" rows="3" class="form-textarea text-xs"' + (f.required ? ' required' : '') + '>' + escHtml(val) + '</textarea>' +
          '</div>';
      } else {
        formHtml +=
          '<div class="' + spanCls + '">' +
            '<label class="form-label text-xs">' + escHtml(f.label) + '</label>' +
            '<input type="' + escHtml(f.type || 'text') + '" name="' + escHtml(f.name) + '" class="form-input text-xs" value="' + escHtml(val) + '"' +
              (f.placeholder ? ' placeholder="' + escHtml(f.placeholder) + '"' : '') +
              (f.required ? ' required' : '') + '>' +
          '</div>';
      }
    });

    formHtml += '</div>';
    formHtml +=
      '<div class="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border)]">' +
        '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Batal</button>' +
        '<button type="submit" class="btn btn-primary btn-sm">Simpan Data</button>' +
      '</div></form>';

    openModal(modalTitle, formHtml, schema.size || 'modal-md');
    syncRichEditors($('#global-modal-body'));
  }

  // Event: Klik Tab
  $(document).on('click', '.ui-tab-btn', function () {
    activateTab($(this));
  });

  // Event: Live Image Preview saat memilih file gambar
  $(document).on('change', '.img-upload-input', function () {
    var input = this;
    var $box = $(input).closest('.img-upload-box');
    var file = input.files && input.files[0];
    if (!file) return;
    $box.find('.img-file-label').text(file.name);
    var reader = new FileReader();
    reader.onload = function (ev) {
      if (ev.target && ev.target.result) {
        $box.find('.img-preview-thumb').attr('src', ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  });

  // Event: Buka Modal Tambah / Edit Universal
  $(document).on('click', '.btn-entity-modal', function () {
    var $btn = $(this);
    var entity = $btn.attr('data-entity');
    var rawRow = $btn.attr('data-row');
    var rawExtra = $btn.attr('data-extra');
    var rowData = {};
    var extraData = {};
    try { if (rawRow) rowData = JSON.parse(rawRow); } catch (_) {}
    try { if (rawExtra) extraData = JSON.parse(rawExtra); } catch (_) {}
    openEntityModal(entity, rowData, extraData);
  });

  // Event: Select box di sidebar atas berubah
  $(document).on('change', '#sidebar-brand-select', function () {
    applyBrandSwitch($(this).val());
  });

  // Event: Tombol kembali ke Habit Group
  $(document).on('click', '#btn-back-habit-group', function () {
    applyBrandSwitch('');
  });

  // Event: Tombol "Kelola Brand Ini" di Dashboard atau Portofolio Brand
  $(document).on('click', '.switch-brand-btn, .quick-brand-btn', function () {
    var brandId = $(this).attr('data-brand-id');
    $('#search-modal').addClass('hidden');
    applyBrandSwitch(brandId);
  });

  // Event: Navigasi link sidebar / quick buttons
  $(document).on('click', '.nav-link-btn, .quick-jump-btn', function () {
    $('#search-modal').addClass('hidden');
    var brandPage = $(this).attr('data-brand-page');
    var habitPage = $(this).attr('data-page');
    var title = $(this).attr('data-title');

    if (brandPage) {
      if (!state.activeBrandId) {
        showToast('Pilih brand terlebih dahulu pada dropdown sidebar.', 'error');
        return;
      }
      loadPage(brandPage + '?brand_id=' + encodeURIComponent(state.activeBrandId), title);
    } else if (habitPage) {
      if (state.activeBrandId && $(this).closest('#nav-group-habit').length === 0) {
        state.activeBrandId = '';
        $('#sidebar-brand-select').val('');
        $('#nav-group-brand').addClass('hidden');
        $('#nav-group-habit').removeClass('hidden');
        $('#sidebar-brand-badge').text('HG');
        $('#sidebar-context-title').text('Habit Group');
        $('#sidebar-context-subtitle').text('Kolektif · Pusat CMS');
        $('#topbar-scope-badge').text('Habit Group');
      }
      loadPage(habitPage, title);
    }
  });

  // Event: Rich Text Editor Toolbar & Live Sync
  $(document).on('mousedown', '.rte-btn', function (e) {
    e.preventDefault();
  });

  $(document).on('click', '.rte-btn', function (e) {
    e.preventDefault();
    var $btn = $(this);
    var $wrap = $btn.closest('.rte-wrapper');
    var $ed = $wrap.find('.rte-editor');
    var cmd = $btn.attr('data-cmd');
    var val = $btn.attr('data-val') || null;
    $ed.focus();
    try {
      document.execCommand(cmd, false, val);
    } catch (_) {}
    syncRichEditors($wrap);
  });

  $(document).on('input blur', '.rte-editor', function () {
    syncRichEditors($(this).closest('.rte-wrapper'));
  });

  // Event: Generic AJAX Form Submit with FormData (Mendukung File Upload + Rich Text Sync)
  $(document).on('submit', '.ajax-form', function (e) {
    e.preventDefault();
    var $form = $(this);
    syncRichEditors($form);
    var prosesUrl = $form.attr('data-proses');
    var reloadPage = $form.attr('data-reload');
    var refreshBrands = $form.attr('data-refresh-brands') === '1';
    var isInModal = $form.hasClass('in-modal-form');
    var refreshChildFn = $form.attr('data-refresh-child');
    var $btn = $form.find('button[type="submit"]').first();
    var origText = $btn.text();
    $btn.prop('disabled', true).text('Menyimpan...');

    var fd = new FormData(this);

    $.ajax({
      url: prosesUrl,
      method: 'POST',
      data: fd,
      processData: false,
      contentType: false,
      dataType: 'json',
      success: function (res) {
        if (res && res.success) {
          showToast(res.message || 'Data berhasil disimpan.', 'success');
          if (refreshBrands) refreshBrandSelectOptions();
          if (isInModal && !refreshChildFn) closeModal();
          if (refreshChildFn === 'journal') {
            openJournalDetailModal($form.find('input[name="journal_id"]').val());
          } else if (refreshChildFn === 'event') {
            openEventDetailModal($form.find('input[name="news_event_id"]').val());
          } else if (refreshChildFn === 'career') {
            openCareerDetailModal($form.find('input[name="career_id"]').val());
          } else if (reloadPage) {
            loadPage(reloadPage, state.currentTitle);
          }
        } else {
          showToast((res && res.message) || 'Terjadi kesalahan saat menyimpan.', 'error');
        }
      },
      error: function () {
        showToast('Gagal terhubung ke server.', 'error');
      },
      complete: function () {
        $btn.prop('disabled', false).text(origText);
      }
    });
  });

  // Event: Delete item with confirmation modal
  $(document).on('click', '.btn-delete-item', function () {
    var $btn = $(this);
    var prosesUrl = $btn.attr('data-proses');
    var action = $btn.attr('data-action');
    var id = $btn.attr('data-id');
    var reloadPage = $btn.attr('data-reload');
    var refreshBrands = $btn.attr('data-refresh-brands') === '1';

    var html =
      '<p class="text-xs text-[var(--text-secondary)]">Data yang dihapus akan hilang dari database. Lanjutkan menghapus item ini?</p>' +
      '<div class="flex justify-end gap-2 pt-3">' +
        '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Batal</button>' +
        '<button type="button" id="confirm-delete-exec" class="btn btn-danger btn-sm">Ya, Hapus</button>' +
      '</div>';

    openModal('Konfirmasi Hapus', html, 'modal-sm');
    $('#confirm-delete-exec').on('click', function () {
      $.post(prosesUrl, { action: action, id: id }, function (res) {
        closeModal();
        if (res && res.success) {
          showToast(res.message || 'Data dihapus.', 'success');
          if (refreshBrands) refreshBrandSelectOptions();
          if (reloadPage) loadPage(reloadPage, state.currentTitle);
        } else {
          showToast((res && res.message) || 'Gagal menghapus data.', 'error');
        }
      }, 'json');
    });
  });

  // Event: Inline status select
  $(document).on('change', '.inline-status-select', function () {
    var $sel = $(this);
    $.post($sel.attr('data-proses'), {
      action: $sel.attr('data-action'),
      id: $sel.attr('data-id'),
      status: $sel.val()
    }, function (res) {
      if (res && res.success) {
        showToast(res.message || 'Status diperbarui.', 'success');
      } else {
        showToast('Gagal memperbarui status.', 'error');
      }
    }, 'json');
  });

  // =========================================================================
  // CHILD-ITEM DETAIL MODALS (Journal Sub-bagian, Event Sorotan, Career Syarat)
  // =========================================================================
  function openJournalDetailModal(id) {
    $.getJSON('proses/journal-proses.php', { action: 'get_journal_detail', id: id }, function (res) {
      if (!res || !res.success) return showToast('Gagal memuat detail journal.', 'error');
      var j = res.journal;
      var html = '<div class="space-y-5">';

      html += '<div class="space-y-2"><div class="text-xs font-bold text-[var(--text)]">Sub-Bagian Artikel (' + res.sections.length + ')</div>';
      $.each(res.sections, function (_, s) {
        html +=
          '<form class="p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-2 ajax-form in-modal-form" data-proses="proses/journal-proses.php" data-refresh-child="journal">' +
            '<input type="hidden" name="action" value="save_journal_section">' +
            '<input type="hidden" name="id" value="' + escHtml(s.id) + '">' +
            '<input type="hidden" name="journal_id" value="' + escHtml(j.id) + '">' +
            '<div class="flex items-center gap-2">' +
              '<span class="badge badge-neutral font-mono shrink-0">#' + escHtml(s.section_index) + '</span>' +
              '<input type="text" name="heading" class="form-input text-xs flex-1" value="' + escHtml(s.heading) + '" required>' +
            '</div>' +
            buildRichTextFieldHtml('body_paragraphs', s.body_paragraphs, '', '95px') +
            '<div class="flex justify-end gap-2">' +
              '<button type="button" class="btn btn-danger btn-sm btn-child-del" data-proses="proses/journal-proses.php" data-action="delete_journal_section" data-id="' + escHtml(s.id) + '" data-child="journal" data-parent="' + escHtml(j.id) + '">Hapus</button>' +
              '<button type="submit" class="btn btn-primary btn-sm">Simpan Perubahan</button>' +
            '</div>' +
          '</form>';
      });

      html +=
        '<form class="p-3 rounded-lg border border-dashed border-[var(--border)] space-y-2 ajax-form in-modal-form" data-proses="proses/journal-proses.php" data-refresh-child="journal">' +
          '<input type="hidden" name="action" value="save_journal_section"><input type="hidden" name="id" value="0"><input type="hidden" name="journal_id" value="' + escHtml(j.id) + '">' +
          '<div class="text-[11px] font-bold text-[var(--primary)]">+ Tambah Sub-Bagian Baru</div>' +
          '<input type="text" name="heading" class="form-input text-xs" placeholder="Heading sub-bagian baru" required>' +
          buildRichTextFieldHtml('body_paragraphs', '', '', '95px') +
          '<button type="submit" class="btn btn-primary btn-sm">+ Tambah Sub-Bagian</button>' +
        '</form></div>';

      html += '<div class="space-y-2 pt-3 border-t border-[var(--border)]"><div class="text-xs font-bold text-[var(--text)]">Poin Ringkas (' + res.points.length + ')</div>';
      $.each(res.points, function (_, p) {
        html +=
          '<form class="flex items-center gap-2 ajax-form in-modal-form" data-proses="proses/journal-proses.php" data-refresh-child="journal">' +
            '<input type="hidden" name="action" value="save_journal_point"><input type="hidden" name="id" value="' + escHtml(p.id) + '"><input type="hidden" name="journal_id" value="' + escHtml(j.id) + '">' +
            '<span class="badge badge-neutral font-mono shrink-0">#' + escHtml(p.point_index) + '</span>' +
            '<input type="text" name="point_text" class="form-input text-xs flex-1" value="' + escHtml(p.point_text) + '" required>' +
            '<button type="submit" class="btn btn-secondary btn-sm">Simpan</button>' +
            '<button type="button" class="btn btn-danger btn-sm btn-child-del" data-proses="proses/journal-proses.php" data-action="delete_journal_point" data-id="' + escHtml(p.id) + '" data-child="journal" data-parent="' + escHtml(j.id) + '">Hapus</button>' +
          '</form>';
      });

      html +=
        '<form class="flex items-center gap-2 pt-1 ajax-form in-modal-form" data-proses="proses/journal-proses.php" data-refresh-child="journal">' +
          '<input type="hidden" name="action" value="save_journal_point"><input type="hidden" name="id" value="0"><input type="hidden" name="journal_id" value="' + escHtml(j.id) + '">' +
          '<input type="text" name="point_text" class="form-input text-xs flex-1" placeholder="Tambah poin ringkas baru..." required>' +
          '<button type="submit" class="btn btn-primary btn-sm">+ Tambah</button>' +
        '</form></div></div>';

      openModal('Sub-Bagian & Poin: ' + j.title, html, 'modal-lg');
      syncRichEditors($('#global-modal-body'));
    });
  }

  function openEventDetailModal(id) {
    $.getJSON('proses/event-proses.php', { action: 'get_event_detail', id: id }, function (res) {
      if (!res || !res.success) return showToast('Gagal memuat detail agenda.', 'error');
      var ev = res.item;
      var html = '<div class="space-y-3">';
      $.each(res.highlights, function (_, hItem) {
        html +=
          '<form class="p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-2 ajax-form in-modal-form" data-proses="proses/event-proses.php" data-refresh-child="event">' +
            '<input type="hidden" name="action" value="save_event_highlight"><input type="hidden" name="id" value="' + escHtml(hItem.id) + '"><input type="hidden" name="news_event_id" value="' + escHtml(ev.id) + '">' +
            '<div class="flex items-center gap-2">' +
              '<span class="badge badge-neutral font-mono shrink-0">#' + escHtml(hItem.item_index) + '</span>' +
              '<input type="text" name="title" class="form-input text-xs flex-1" value="' + escHtml(hItem.title) + '" required>' +
            '</div>' +
            '<input type="text" name="description" class="form-input text-xs" value="' + escHtml(hItem.description) + '">' +
            '<div class="flex justify-end gap-2">' +
              '<button type="button" class="btn btn-danger btn-sm btn-child-del" data-proses="proses/event-proses.php" data-action="delete_event_highlight" data-id="' + escHtml(hItem.id) + '" data-child="event" data-parent="' + escHtml(ev.id) + '">Hapus</button>' +
              '<button type="submit" class="btn btn-primary btn-sm">Simpan</button>' +
            '</div>' +
          '</form>';
      });

      html +=
        '<form class="p-3 rounded-lg border border-dashed border-[var(--border)] space-y-2 ajax-form in-modal-form" data-proses="proses/event-proses.php" data-refresh-child="event">' +
          '<input type="hidden" name="action" value="save_event_highlight"><input type="hidden" name="id" value="0"><input type="hidden" name="news_event_id" value="' + escHtml(ev.id) + '">' +
          '<div class="text-[11px] font-bold text-[var(--primary)]">+ Tambah Sesi / Sorotan Acara</div>' +
          '<input type="text" name="title" class="form-input text-xs" placeholder="Judul sesi / sorotan" required>' +
          '<input type="text" name="description" class="form-input text-xs" placeholder="Keterangan waktu / deskripsi sesi">' +
          '<button type="submit" class="btn btn-primary btn-sm">+ Tambah Sorotan</button>' +
        '</form></div>';

      openModal('Rangkaian Agenda: ' + ev.title, html, 'modal-md');
    });
  }

  function openCareerDetailModal(id) {
    $.getJSON('proses/career-proses.php', { action: 'get_career_detail', id: id }, function (res) {
      if (!res || !res.success) return showToast('Gagal memuat detail lowongan.', 'error');
      var c = res.career;
      var html = '<div class="space-y-3">';
      $.each(res.requirements, function (_, r) {
        html +=
          '<form class="flex items-center gap-2 ajax-form in-modal-form" data-proses="proses/career-proses.php" data-refresh-child="career">' +
            '<input type="hidden" name="action" value="save_career_req"><input type="hidden" name="id" value="' + escHtml(r.id) + '"><input type="hidden" name="career_id" value="' + escHtml(c.id) + '">' +
            '<input type="text" name="requirement_text" class="form-input text-xs flex-1" value="' + escHtml(r.requirement_text) + '" required>' +
            '<button type="submit" class="btn btn-secondary btn-sm">Simpan</button>' +
            '<button type="button" class="btn btn-danger btn-sm btn-child-del" data-proses="proses/career-proses.php" data-action="delete_career_req" data-id="' + escHtml(r.id) + '" data-child="career" data-parent="' + escHtml(c.id) + '">Hapus</button>' +
          '</form>';
      });

      html +=
        '<form class="flex items-center gap-2 pt-2 border-t border-[var(--border)] ajax-form in-modal-form" data-proses="proses/career-proses.php" data-refresh-child="career">' +
          '<input type="hidden" name="action" value="save_career_req"><input type="hidden" name="id" value="0"><input type="hidden" name="career_id" value="' + escHtml(c.id) + '">' +
          '<input type="text" name="requirement_text" class="form-input text-xs flex-1" placeholder="Tambah syarat kualifikasi baru..." required>' +
          '<button type="submit" class="btn btn-primary btn-sm">+ Tambah</button>' +
        '</form></div>';

      openModal('Kualifikasi Lowongan: ' + c.title, html, 'modal-md');
    });
  }

  $(document).on('click', '.btn-edit-journal', function () {
    openJournalDetailModal($(this).attr('data-id'));
  });
  $(document).on('click', '.btn-edit-event', function () {
    openEventDetailModal($(this).attr('data-id'));
  });
  $(document).on('click', '.btn-edit-career', function () {
    openCareerDetailModal($(this).attr('data-id'));
  });

  $(document).on('click', '.btn-child-del', function () {
    var $b = $(this);
    $.post($b.attr('data-proses'), { action: $b.attr('data-action'), id: $b.attr('data-id') }, function (res) {
      if (res && res.success) {
        showToast(res.message || 'Item dihapus.', 'success');
        var child = $b.attr('data-child');
        var parentId = $b.attr('data-parent');
        if (child === 'journal') openJournalDetailModal(parentId);
        if (child === 'event') openEventDetailModal(parentId);
        if (child === 'career') openCareerDetailModal(parentId);
      } else {
        showToast('Gagal menghapus item.', 'error');
      }
    }, 'json');
  });

  // Event: Detail Pesan / Lamaran di Inbox Modal
  $(document).on('click', '.btn-inbox-detail', function () {
    var kind = $(this).attr('data-kind');
    var row = {};
    try { row = JSON.parse($(this).attr('data-row') || '{}'); } catch (_) {}

    if (kind === 'message') {
      var msgHtml =
        '<form class="space-y-4 ajax-form in-modal-form" data-proses="proses/inbox-proses.php" data-reload="pages/contact-inbox.php">' +
          '<input type="hidden" name="action" value="update_message_status">' +
          '<input type="hidden" name="id" value="' + escHtml(row.id) + '">' +
          '<div class="grid grid-cols-2 gap-3 text-xs p-3 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)]">' +
            '<div><span class="text-[var(--muted)]">Pengirim:</span><div class="font-bold">' + escHtml(row.sender_name) + '</div><div>' + escHtml(row.sender_email) + '</div></div>' +
            '<div><span class="text-[var(--muted)]">Tujuan & Topik:</span><div class="font-bold">' + escHtml(row.target_brand) + '</div><div>' + escHtml(row.topic_key) + '</div></div>' +
          '</div>' +
          '<div><label class="form-label text-xs">Isi Pesan</label><div class="p-3 rounded-lg border border-[var(--border)] text-xs leading-relaxed">' + escHtml(row.message_body) + '</div></div>' +
          '<div><label class="form-label text-xs">Status Tindak Lanjut</label><select name="status" class="form-select text-xs">' +
            '<option value="unread"' + (row.status === 'unread' ? ' selected' : '') + '>Unread</option>' +
            '<option value="replied"' + (row.status === 'replied' ? ' selected' : '') + '>Replied</option>' +
            '<option value="archived"' + (row.status === 'archived' ? ' selected' : '') + '>Archived</option>' +
          '</select></div>' +
          '<div><label class="form-label text-xs">Catatan Admin</label><textarea name="admin_notes" rows="2" class="form-textarea text-xs">' + escHtml(row.admin_notes || '') + '</textarea></div>' +
          '<div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">' +
            '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Tutup</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">Simpan Status</button>' +
          '</div>' +
        '</form>';
      openModal('Detail Pesan Kontak', msgHtml, 'modal-md');
    } else if (kind === 'application') {
      var appHtml =
        '<form class="space-y-4 ajax-form in-modal-form" data-proses="proses/inbox-proses.php" data-reload="pages/contact-inbox.php">' +
          '<input type="hidden" name="action" value="update_application_status">' +
          '<input type="hidden" name="id" value="' + escHtml(row.id) + '">' +
          '<div class="grid grid-cols-2 gap-3 text-xs p-3 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)]">' +
            '<div><span class="text-[var(--muted)]">Pelamar:</span><div class="font-bold">' + escHtml(row.applicant_name) + '</div><div>' + escHtml(row.applicant_email) + '</div><div>' + escHtml(row.applicant_phone || '-') + '</div></div>' +
            '<div><span class="text-[var(--muted)]">Posisi Dilamar:</span><div class="font-bold">' + escHtml(row.job_title_snapshot) + '</div><div>Domisili: ' + escHtml(row.domicile || '-') + '</div></div>' +
          '</div>' +
          '<div><label class="form-label text-xs">Portfolio & Catatan Pelamar</label><div class="p-3 rounded-lg border border-[var(--border)] text-xs space-y-1"><div>Portfolio: ' + escHtml(row.portfolio_url || '-') + '</div><div>' + escHtml(row.applicant_note || '-') + '</div></div></div>' +
          '<div><label class="form-label text-xs">Tahap Seleksi</label><select name="status" class="form-select text-xs">' +
            '<option value="submitted"' + (row.status === 'submitted' ? ' selected' : '') + '>Submitted</option>' +
            '<option value="reviewing"' + (row.status === 'reviewing' ? ' selected' : '') + '>Reviewing</option>' +
            '<option value="interview"' + (row.status === 'interview' ? ' selected' : '') + '>Interview</option>' +
            '<option value="accepted"' + (row.status === 'accepted' ? ' selected' : '') + '>Accepted</option>' +
            '<option value="rejected"' + (row.status === 'rejected' ? ' selected' : '') + '>Rejected</option>' +
          '</select></div>' +
          '<div><label class="form-label text-xs">Catatan HR / Admin</label><textarea name="admin_notes" rows="2" class="form-textarea text-xs">' + escHtml(row.admin_notes || '') + '</textarea></div>' +
          '<div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">' +
            '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Tutup</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">Simpan Status</button>' +
          '</div>' +
        '</form>';
      openModal('Detail Lamaran Pelamar', appHtml, 'modal-md');
    }
  });

  // Modal & Search Controls
  $(document).on('click', '#global-modal-close, .modal-cancel-btn', closeModal);
  $(document).on('click', '#global-modal', function (e) {
    if (e.target === this) closeModal();
  });

  $(document).on('click', '#btn-open-search', function () {
    $('#search-modal').removeClass('hidden');
    setTimeout(function () { $('#quick-search-input').focus(); }, 50);
  });
  $(document).on('click', '#search-modal-close', function () {
    $('#search-modal').addClass('hidden');
  });
  $(document).on('input', '#quick-search-input', function () {
    var q = ($(this).val() || '').toLowerCase();
    $('#quick-search-results button').each(function () {
      var txt = $(this).text().toLowerCase();
      $(this).toggle(txt.indexOf(q) !== -1);
    });
  });

  $(document).on('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#search-modal').removeClass('hidden');
      setTimeout(function () { $('#quick-search-input').focus(); }, 50);
    } else if (e.key === 'Escape') {
      $('#search-modal').addClass('hidden');
      closeModal();
    }
  });

  // Theme Toggle
  $(document).on('click', '#btn-toggle-theme', function () {
    var cur = $('html').attr('data-theme') === 'dark' ? 'light' : 'dark';
    $('html').attr('data-theme', cur);
    localStorage.setItem('habit_cms_theme', cur);
  });

  // Mobile Sidebar Toggle
  $(document).on('click', '#mobile-sidebar-open', function () {
    $('#app-sidebar').addClass('sidebar-open');
    $('#sidebar-backdrop').removeClass('hidden').addClass('active');
  });
  $(document).on('click', '#mobile-sidebar-close, #sidebar-backdrop', closeMobileSidebar);

  // Init on DOM Ready
  $(function () {
    var savedTheme = localStorage.getItem('habit_cms_theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      $('html').attr('data-theme', savedTheme);
    }
    loadPage('pages/dashboard.php', 'Overview Habit Group');
  });
})(jQuery);
