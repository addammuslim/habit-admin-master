(function ($) {
  'use strict';

  var state = {
    activeBrandId: '',
    currentPage: 'pages/dashboard.php',
    currentTitle: 'Overview Habit Group'
  };

  function showToast(message, type) {
    var ok = type !== 'error';
    var cls = ok ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600' : 'border-rose-500/40 bg-rose-500/10 text-rose-600';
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
    $('#global-modal-dialog').removeClass('modal-sm modal-md modal-lg modal-xl').addClass(sizeClass || 'modal-md');
    $('#global-modal-body').html(html);
    $('#global-modal').removeClass('hidden');
  }

  function closeModal() {
    $('#global-modal').addClass('hidden');
    $('#global-modal-body').empty();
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
        initTables();
        closeMobileSidebar();
      },
      error: function () {
        $('#app-content').html('<div class="card p-8 text-center text-xs text-[var(--danger)]">Gagal memuat halaman: ' + pageUrl + '</div>');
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
    $('#sidebar-backdrop').removeClass('active');
  }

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
        // Kembali ke scope Habit Group jika mengklik halaman Habit Group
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

  // Event: Generic AJAX Form Submit
  $(document).on('submit', '.ajax-form', function (e) {
    e.preventDefault();
    var $form = $(this);
    var prosesUrl = $form.attr('data-proses');
    var reloadPage = $form.attr('data-reload');
    var refreshBrands = $form.attr('data-refresh-brands') === '1';
    var $btn = $form.find('button[type="submit"]').first();
    var origText = $btn.text();
    $btn.prop('disabled', true).text('Menyimpan...');

    $.ajax({
      url: prosesUrl,
      method: 'POST',
      data: $form.serialize(),
      dataType: 'json',
      success: function (res) {
        if (res && res.success) {
          showToast(res.message || 'Data berhasil disimpan.', 'success');
          if (refreshBrands) refreshBrandSelectOptions();
          if (reloadPage) loadPage(reloadPage, state.currentTitle);
        } else {
          showToast((res && res.message) || 'Terjadi kesalahan saat menyimpan.', 'error');
        }
      },
      error: function () {
        showToast('Gagal terhubung ke server PHP.', 'error');
      },
      complete: function () {
        $btn.prop('disabled', false).text(origText);
      }
    });
  });

  // Event: Delete item with clean custom confirmation modal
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

  // Event: Inline status select (Inbox: contact_messages, event_rsvps, career_applications)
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

  // Journal Edit & Sub-bagian Modal
  $(document).on('click', '.btn-edit-journal', function () {
    var id = $(this).attr('data-id');
    $.getJSON('proses/journal-proses.php', { action: 'get_journal_detail', id: id }, function (res) {
      if (!res || !res.success) return showToast('Gagal memuat detail journal.', 'error');
      var j = res.journal;
      $('#journal-id').val(j.id);
      $('#journal-index-code').val(j.index_code);
      $('#journal-slug').val(j.slug);
      $('#journal-category').val(j.category);
      $('#journal-home-slot').val(j.home_slot);
      $('#journal-title').val(j.title);
      $('#journal-brand-tag').val(j.brand_tag);
      $('#journal-status').val(j.status);
      $('#journal-subtitle').val(j.subtitle);
      $('#journal-excerpt').val(j.excerpt);
      $('#journal-location').val(j.location_label);
      $('#journal-date').val(j.published_date);
      $('#journal-date-label').val(j.published_date_label);
      $('#journal-read-time').val(j.read_time);
      $('#journal-author-name').val(j.author_name);
      $('#journal-author-role').val(j.author_role);
      $('#journal-cover').val(j.cover_image);
      $('#journal-opening').val(j.opening_paragraphs);
      $('#journal-quote').val(j.pull_quote || '');
      $('#journal-quote-cite').val(j.pull_quote_cite || '');
      $('#journal-form-heading').text('Edit Artikel: ' + j.title);

      var secHtml = '<div class="space-y-4">';
      secHtml += '<div class="text-xs text-[var(--muted)]">Form utama di halaman sudah terisi untuk pengeditan. Di bawah ini adalah sub-bagian & poin ringkas artikel.</div>';
      secHtml += '<div class="space-y-2"><div class="text-xs font-bold">Sub-Bagian Artikel (' + res.sections.length + ')</div>';
      $.each(res.sections, function (_, s) {
        secHtml += '<div class="p-2.5 rounded border border-[var(--border)] text-xs flex justify-between gap-2">' +
          '<div><strong>' + $('<div>').text(s.section_index + ' · ' + s.heading).html() + '</strong><div class="text-[var(--muted)] mt-0.5">' + $('<div>').text(s.body_paragraphs).html() + '</div></div>' +
          '</div>';
      });
      secHtml += '<form class="grid grid-cols-4 gap-2 pt-2 ajax-form" data-proses="proses/journal-proses.php">' +
        '<input type="hidden" name="action" value="save_journal_section"><input type="hidden" name="journal_id" value="' + j.id + '">' +
        '<input type="text" name="section_index" class="form-input text-xs" value="0' + (res.sections.length + 1) + '" required>' +
        '<input type="text" name="heading" class="form-input text-xs col-span-3" placeholder="Heading sub-bagian baru" required>' +
        '<textarea name="body_paragraphs" rows="2" class="form-textarea text-xs col-span-4" placeholder="Isi paragraf sub-bagian"></textarea>' +
        '<button type="submit" class="btn btn-primary btn-sm col-span-4">+ Tambah Sub-Bagian</button></form></div>';

      secHtml += '<div class="space-y-2 pt-3 border-t border-[var(--border)]"><div class="text-xs font-bold">Poin Ringkas (' + res.points.length + ')</div>';
      $.each(res.points, function (_, p) {
        secHtml += '<div class="p-2 rounded border border-[var(--border)] text-xs"><strong>' + $('<div>').text(p.point_index).html() + '.</strong> ' + $('<div>').text(p.point_text).html() + '</div>';
      });
      secHtml += '<form class="grid grid-cols-4 gap-2 pt-2 ajax-form" data-proses="proses/journal-proses.php">' +
        '<input type="hidden" name="action" value="save_journal_point"><input type="hidden" name="journal_id" value="' + j.id + '">' +
        '<input type="text" name="point_index" class="form-input text-xs" value="0' + (res.points.length + 1) + '" required>' +
        '<input type="text" name="point_text" class="form-input text-xs col-span-2" placeholder="Isi poin ringkas" required>' +
        '<button type="submit" class="btn btn-primary btn-sm">+ Poin</button></form></div></div>';

      openModal('Detail Konten Journal #' + j.index_code, secHtml, 'modal-lg');
    });
  });

  $(document).on('click', '#btn-reset-journal-form', function () {
    $('#form-journal-main')[0].reset();
    $('#journal-id').val('0');
    $('#journal-form-heading').text('+ Tulis Artikel Journal Baru');
  });

  // Event Edit & Highlights Modal
  $(document).on('click', '.btn-edit-event', function () {
    var id = $(this).attr('data-id');
    $.getJSON('proses/event-proses.php', { action: 'get_event_detail', id: id }, function (res) {
      if (!res || !res.success) return showToast('Gagal memuat detail agenda.', 'error');
      var ev = res.item;
      $('#event-id').val(ev.id);
      $('#event-type').val(ev.type);
      $('#event-slug').val(ev.slug);
      $('#event-brand-id').val(ev.brand_id || '');
      $('#event-home-slot').val(ev.home_slot);
      $('#event-title').val(ev.title);
      $('#event-category-label').val(ev.category_label);
      $('#event-brand-name').val(ev.brand_name);
      $('#event-date').val(ev.event_date);
      $('#event-day-label').val(ev.day_label);
      $('#event-month-label').val(ev.month_year_label);
      $('#event-time-label').val(ev.time_label);
      $('#event-location-short').val(ev.location_short);
      $('#event-venue-name').val(ev.venue_name);
      $('#event-status-label').val(ev.status_label);
      $('#event-capacity-label').val(ev.capacity_label);
      $('#event-full-address').val(ev.full_address);
      $('#event-cover').val(ev.cover_image);
      $('#event-summary').val(ev.summary);
      $('#event-body').val(ev.body_paragraphs);
      $('#event-rsvp').prop('checked', Number(ev.rsvp_enabled) === 1);
      $('#event-spotlight').prop('checked', Number(ev.is_spotlight) === 1);
      $('#event-status').val(ev.status);
      $('#event-form-heading').text('Edit Agenda/Berita: ' + ev.title);

      var html = '<div class="space-y-3">';
      html += '<div class="text-xs text-[var(--muted)]">Form utama di halaman sudah terisi untuk pengeditan. Tambah jadwal/sorotan acara di bawah:</div>';
      $.each(res.highlights, function (_, hItem) {
        html += '<div class="p-2.5 rounded border border-[var(--border)] text-xs"><strong>' + $('<div>').text(hItem.item_index + ' · ' + hItem.title).html() + '</strong><div class="text-[var(--muted)] mt-0.5">' + $('<div>').text(hItem.description).html() + '</div></div>';
      });
      html += '<form class="grid grid-cols-4 gap-2 pt-2 ajax-form" data-proses="proses/event-proses.php">' +
        '<input type="hidden" name="action" value="save_event_highlight"><input type="hidden" name="news_event_id" value="' + ev.id + '">' +
        '<input type="text" name="item_index" class="form-input text-xs" value="0' + (res.highlights.length + 1) + '" required>' +
        '<input type="text" name="title" class="form-input text-xs col-span-3" placeholder="Judul sesi / sorotan" required>' +
        '<input type="text" name="description" class="form-input text-xs col-span-3" placeholder="Keterangan jadwal">' +
        '<button type="submit" class="btn btn-primary btn-sm">+ Tambah</button></form></div>';
      openModal('Rangkaian Agenda: ' + ev.title, html, 'modal-md');
    });
  });

  $(document).on('click', '#btn-reset-event-form', function () {
    $('#form-event-main')[0].reset();
    $('#event-id').val('0');
    $('#event-form-heading').text('+ Tambah Agenda / Berita Baru');
  });

  // Career Edit & Requirements Modal
  $(document).on('click', '.btn-edit-career', function () {
    var id = $(this).attr('data-id');
    $.getJSON('proses/career-proses.php', { action: 'get_career_detail', id: id }, function (res) {
      if (!res || !res.success) return showToast('Gagal memuat detail lowongan.', 'error');
      var c = res.career;
      $('#career-id').val(c.id);
      $('#career-title').val(c.title);
      $('#career-slug').val(c.slug);
      $('#career-department').val(c.department);
      $('#career-employment').val(c.employment_type);
      $('#career-brand-label').val(c.brand_label);
      $('#career-location').val(c.location);
      $('#career-summary').val(c.summary);
      $('#career-is-open').prop('checked', Number(c.is_open) === 1);
      $('#career-form-heading').text('Edit Lowongan: ' + c.title);

      var html = '<div class="space-y-3">';
      html += '<div class="text-xs text-[var(--muted)]">Form lowongan sudah diisi di halaman. Berikut daftar kualifikasi untuk posisi ini:</div>';
      $.each(res.requirements, function (_, r) {
        html += '<div class="p-2 rounded border border-[var(--border)] text-xs">• ' + $('<div>').text(r.requirement_text).html() + '</div>';
      });
      html += '<form class="flex gap-2 pt-2 ajax-form" data-proses="proses/career-proses.php">' +
        '<input type="hidden" name="action" value="save_career_req"><input type="hidden" name="career_id" value="' + c.id + '">' +
        '<input type="text" name="requirement_text" class="form-input text-xs flex-1" placeholder="Tambah syarat kualifikasi baru..." required>' +
        '<button type="submit" class="btn btn-primary btn-sm">+ Tambah</button></form></div>';
      openModal('Kualifikasi Lowongan: ' + c.title, html, 'modal-md');
    });
  });

  $(document).on('click', '#btn-reset-career-form', function () {
    $('#form-career-main')[0].reset();
    $('#career-id').val('0');
    $('#career-form-heading').text('+ Tambah Lowongan Baru');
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
    $('#sidebar-backdrop').addClass('active');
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
