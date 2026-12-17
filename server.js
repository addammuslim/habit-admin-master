import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { habitDb, nextId } from './src/habitDb.js';
import {
  renderIndexShell,
  renderSidebar,
  renderTopbar,
  renderFooter,
  renderModal,
  renderSearchModal,
  renderPage
} from './src/previewRenderer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get(['/', '/index.php'], (_req, res) => {
  res.type('html').send(renderIndexShell());
});

app.get('/components/:file', (req, res) => {
  const f = req.params.file;
  if (f === 'sidebar.php') return res.type('html').send(renderSidebar());
  if (f === 'topbar.php') return res.type('html').send(renderTopbar());
  if (f === 'footer.php') return res.type('html').send(renderFooter());
  if (f === 'modal.php') return res.type('html').send(renderModal());
  if (f === 'search-modal.php') return res.type('html').send(renderSearchModal());
  res.status(404).send('Component not found');
});

app.get('/pages/:file', (req, res) => {
  res.type('html').send(renderPage(req.params.file, req.query));
});

// 1. /proses/habit-settings-proses.php
app.all('/proses/habit-settings-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'save_web_settings') {
    const w = habitDb.web_settings;
    const strFields = [
      'site_name', 'site_tagline', 'meta_title', 'meta_description', 'og_image_url',
      'hq_eyebrow', 'hq_location_short', 'hq_address', 'hq_email', 'hq_phone',
      'footer_headline', 'footer_cta_label', 'footer_copyright',
      'intro_eyebrow', 'intro_word_1', 'intro_word_2', 'intro_footer_left',
      'intro_footer_right', 'intro_bg_image',
      'coming_soon_badge', 'coming_soon_headline', 'coming_soon_description',
      'coming_soon_cta_label', 'coming_soon_bg_image',
      'divider_eyebrow', 'divider_headline', 'divider_subcopy', 'divider_bg_image',
      'newsletter_eyebrow', 'newsletter_headline'
    ];
    for (const k of strFields) {
      if (d[k] !== undefined) w[k] = String(d[k]).trim();
    }
    w.default_theme = d.default_theme === 'light' ? 'light' : 'dark';
    w.intro_enabled = String(d.intro_enabled) === '1' ? 1 : 0;
    w.intro_duration_ms = Number(d.intro_duration_ms || 2650);

    for (const slot of ['left', 'center', 'right']) {
      if (d[`triptych_label_${slot}`] !== undefined) {
        const card = habitDb.intro_triptych_cards.find((c) => c.position_slot === slot);
        if (card) {
          card.label = String(d[`triptych_label_${slot}`]).trim();
          card.image_url = String(d[`triptych_image_${slot}`] || '').trim();
        }
      }
    }
    return res.json({ success: true, message: 'Web Settings & Konfigurasi Intro berhasil disimpan.' });
  }

  if (action === 'save_page_setting') {
    const id = Number(d.id || 0);
    const pg = habitDb.page_settings.find((p) => Number(p.id) === id);
    if (!pg) return res.json({ success: false, message: 'ID halaman tidak valid.' });
    pg.menu_index = String(d.menu_index ?? pg.menu_index).trim();
    pg.nav_label = String(d.nav_label ?? pg.nav_label).trim();
    pg.url_path = String(d.url_path ?? pg.url_path).trim();
    pg.show_in_topbar = String(d.show_in_topbar) === '1' ? 1 : 0;
    pg.show_in_menu = String(d.show_in_menu) === '1' ? 1 : 0;
    pg.show_in_footer = String(d.show_in_footer) === '1' ? 1 : 0;
    pg.cover_eyebrow = String(d.cover_eyebrow ?? '').trim();
    pg.cover_title = String(d.cover_title ?? '').trim();
    pg.cover_subtitle = String(d.cover_subtitle ?? '').trim();
    pg.cover_image = String(d.cover_image ?? '').trim();
    pg.seo_title = String(d.seo_title ?? '').trim();
    pg.seo_description = String(d.seo_description ?? '').trim();
    pg.sort_order = Number(d.sort_order || 1);
    return res.json({ success: true, message: 'Pengaturan halaman berhasil diperbarui.' });
  }

  if (action === 'save_home_section') {
    const id = Number(d.id || 0);
    const sec = habitDb.home_sections.find((s) => Number(s.id) === id);
    if (!sec || !String(d.headline || '').trim()) {
      return res.json({ success: false, message: 'ID section dan headline wajib diisi.' });
    }
    sec.eyebrow = String(d.eyebrow ?? '').trim();
    sec.headline = String(d.headline ?? '').trim();
    sec.description = String(d.description ?? '').trim();
    sec.cta_label = String(d.cta_label ?? '').trim();
    sec.cta_url = String(d.cta_url ?? '').trim();
    sec.image_url = String(d.image_url ?? '').trim();
    sec.is_active = String(d.is_active) === '1' ? 1 : 0;
    return res.json({ success: true, message: 'Home section berhasil disimpan.' });
  }

  if (action === 'save_cinema_slide') {
    const id = Number(d.id || 0);
    const location_label = String(d.location_label || '').trim();
    const image_url = String(d.image_url || '').trim();
    if (!location_label || !image_url) {
      return res.json({ success: false, message: 'Label lokasi dan URL gambar slide wajib diisi.' });
    }
    const payload = {
      index_code: String(d.index_code || '01').trim(),
      brand_id: d.brand_id ? Number(d.brand_id) : null,
      location_label,
      image_url,
      alt_text: String(d.alt_text || '').trim(),
      sort_order: Number(d.sort_order || 1),
      is_active: String(d.is_active) === '1' ? 1 : 0
    };
    if (id > 0) {
      const ex = habitDb.cinema_slides.find((s) => Number(s.id) === id);
      if (ex) Object.assign(ex, payload);
    } else {
      habitDb.cinema_slides.push({ id: nextId(habitDb.cinema_slides), ...payload });
    }
    return res.json({ success: true, message: 'Slide hero berhasil disimpan.' });
  }

  if (action === 'delete_cinema_slide') {
    const id = Number(d.id || 0);
    habitDb.cinema_slides = habitDb.cinema_slides.filter((s) => Number(s.id) !== id);
    return res.json({ success: true, message: 'Slide hero berhasil dihapus.' });
  }

  return res.json({ success: false, message: 'Aksi tidak dikenal.' });
});

// 2. /proses/brand-proses.php
app.all('/proses/brand-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'list_brands') {
    const brands = [...habitDb.brands]
      .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
      .map((b) => ({
        id: b.id,
        slug: b.slug,
        index_code: b.index_code,
        name: b.name,
        category: b.category,
        category_label: b.category_label,
        is_active: b.is_active
      }));
    return res.json({ success: true, message: 'OK', brands });
  }

  if (action === 'create_brand') {
    const slug = String(d.slug || '').trim();
    const name = String(d.name || '').trim();
    if (!slug || !name) return res.json({ success: false, message: 'Slug dan Nama Brand wajib diisi.' });
    const newId = nextId(habitDb.brands);
    const short_desc = String(d.short_desc || '').trim();
    const tagline = String(d.tagline || '').trim();
    const cover_image = String(d.cover_image || '/assets/images/artisan_coffee.jpg').trim();
    habitDb.brands.push({
      id: newId,
      slug,
      index_code: String(d.index_code || '07').trim(),
      logo_variant: String(d.logo_variant || slug).trim(),
      name,
      category: String(d.category || 'kopi-roti'),
      category_label: String(d.category_label || '').trim(),
      tagline,
      short_desc,
      location: String(d.location || 'Sukabumi').trim(),
      full_address: String(d.full_address || '').trim(),
      district_landmarks: '',
      coordinates_lat_lng: '',
      maps_url: '',
      hours: String(d.hours || '08.00 — 22.00 WIB').trim(),
      established_year: String(d.established_year || '2026').trim(),
      phone: '',
      email: '',
      instagram_handle: '',
      cover_image,
      history_headline: name,
      history_text: short_desc,
      about_highlight: tagline,
      about_description: short_desc,
      about_image: cover_image,
      atmosphere_tags: '',
      crew_quote: 'Pelayanan hangat dan berkarakter.',
      crew_showcase_image: cover_image,
      product_section_title: 'Menu & Penawaran',
      versatility_headline: '',
      next_brand_slug: '',
      is_featured_home: 1,
      is_active: 1,
      sort_order: 99
    });
    return res.json({ success: true, message: 'Brand baru berhasil ditambahkan.', id: newId });
  }

  if (action === 'delete_brand') {
    const id = Number(d.id || 0);
    habitDb.brands = habitDb.brands.filter((b) => Number(b.id) !== id);
    return res.json({ success: true, message: 'Brand berhasil dihapus.' });
  }

  if (action === 'save_brand_profile') {
    const id = Number(d.id || 0);
    const brand = habitDb.brands.find((b) => Number(b.id) === id);
    if (!brand) return res.json({ success: false, message: 'ID brand tidak valid.' });
    const fields = [
      'index_code', 'name', 'slug', 'logo_variant', 'category', 'category_label',
      'tagline', 'short_desc', 'location', 'full_address', 'district_landmarks',
      'coordinates_lat_lng', 'maps_url', 'hours', 'established_year', 'phone',
      'email', 'instagram_handle', 'cover_image', 'history_headline', 'history_text',
      'about_highlight', 'about_description', 'about_image', 'atmosphere_tags',
      'crew_quote', 'crew_showcase_image', 'product_section_title',
      'versatility_headline', 'next_brand_slug'
    ];
    for (const k of fields) {
      if (d[k] !== undefined) brand[k] = String(d[k]).trim();
    }
    brand.is_featured_home = String(d.is_featured_home) === '1' ? 1 : 0;
    brand.is_active = String(d.is_active) === '1' ? 1 : 0;
    brand.sort_order = Number(d.sort_order || 1);
    return res.json({ success: true, message: `Profil brand "${brand.name}" berhasil disimpan.` });
  }

  if (action === 'save_brand_gallery') {
    const brand_id = Number(d.brand_id || 0);
    const title = String(d.title || '').trim();
    const image_url = String(d.image_url || '').trim();
    if (!brand_id || !title || !image_url) return res.json({ success: false, message: 'Brand ID, judul, dan URL gambar galeri wajib diisi.' });
    habitDb.brand_galleries.push({
      id: nextId(habitDb.brand_galleries),
      brand_id,
      title,
      caption: String(d.caption || '').trim(),
      image_url,
      grid_span: d.grid_span === 'narrow' ? 'narrow' : 'wide',
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Foto galeri brand berhasil disimpan.' });
  }
  if (action === 'delete_brand_gallery') {
    habitDb.brand_galleries = habitDb.brand_galleries.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Foto galeri dihapus.' });
  }

  if (action === 'save_brand_crew') {
    const brand_id = Number(d.brand_id || 0);
    const name = String(d.name || '').trim();
    if (!brand_id || !name) return res.json({ success: false, message: 'Nama crew wajib diisi.' });
    habitDb.brand_crew.push({
      id: nextId(habitDb.brand_crew),
      brand_id,
      initials: String(d.initials || '').trim(),
      name,
      role: String(d.role || '').trim(),
      note: String(d.note || '').trim(),
      photo_url: String(d.photo_url || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Data crew berhasil disimpan.' });
  }
  if (action === 'delete_brand_crew') {
    habitDb.brand_crew = habitDb.brand_crew.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Crew dihapus.' });
  }

  if (action === 'save_brand_experience') {
    const brand_id = Number(d.brand_id || 0);
    const title = String(d.title || '').trim();
    if (!brand_id || !title) return res.json({ success: false, message: 'Judul pengalaman wajib diisi.' });
    habitDb.brand_experiences.push({
      id: nextId(habitDb.brand_experiences),
      brand_id,
      index_code: String(d.index_code || '01').trim(),
      title,
      detail: String(d.detail || '').trim(),
      image_url: String(d.image_url || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Pengalaman brand disimpan.' });
  }
  if (action === 'delete_brand_experience') {
    habitDb.brand_experiences = habitDb.brand_experiences.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Pengalaman dihapus.' });
  }

  if (action === 'save_brand_spec') {
    const brand_id = Number(d.brand_id || 0);
    const spec_label = String(d.spec_label || '').trim();
    if (!brand_id || !spec_label) return res.json({ success: false, message: 'Label spesifikasi wajib diisi.' });
    habitDb.brand_atmosphere_specs.push({
      id: nextId(habitDb.brand_atmosphere_specs),
      brand_id,
      spec_label,
      spec_value: String(d.spec_value || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Spesifikasi atmosfer disimpan.' });
  }
  if (action === 'delete_brand_spec') {
    habitDb.brand_atmosphere_specs = habitDb.brand_atmosphere_specs.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Spesifikasi atmosfer dihapus.' });
  }

  if (action === 'save_brand_product') {
    const brand_id = Number(d.brand_id || 0);
    const name = String(d.name || '').trim();
    if (!brand_id || !name) return res.json({ success: false, message: 'Nama produk/layanan wajib diisi.' });
    habitDb.brand_products.push({
      id: nextId(habitDb.brand_products),
      brand_id,
      product_type: d.product_type === 'services' ? 'services' : 'signatures',
      name,
      price_label: String(d.price_label || '').trim(),
      description: String(d.description || '').trim(),
      image_url: String(d.image_url || '').trim(),
      is_available: String(d.is_available) === '1' ? 1 : 0,
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Menu / Layanan brand berhasil disimpan.' });
  }
  if (action === 'delete_brand_product') {
    habitDb.brand_products = habitDb.brand_products.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Produk brand dihapus.' });
  }

  if (action === 'save_brand_versatility') {
    const brand_id = Number(d.brand_id || 0);
    const title = String(d.title || '').trim();
    if (!brand_id || !title) return res.json({ success: false, message: 'Judul paket acara wajib diisi.' });
    habitDb.brand_versatility.push({
      id: nextId(habitDb.brand_versatility),
      brand_id,
      title,
      capacity_label: String(d.capacity_label || '').trim(),
      description: String(d.description || '').trim(),
      image_url: String(d.image_url || '').trim(),
      inquire_brief_template: String(d.inquire_brief_template || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Paket acara brand berhasil disimpan.' });
  }
  if (action === 'delete_brand_versatility') {
    habitDb.brand_versatility = habitDb.brand_versatility.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Paket acara dihapus.' });
  }

  return res.json({ success: false, message: 'Aksi brand tidak dikenal.' });
});

// 3. /proses/about-proses.php
app.all('/proses/about-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'save_metric') {
    habitDb.group_metrics.push({
      id: nextId(habitDb.group_metrics),
      metric_value: String(d.metric_value || '').trim(),
      metric_label: String(d.metric_label || '').trim(),
      metric_sublabel: String(d.metric_sublabel || '').trim(),
      show_on_home: 1,
      show_on_about: 1,
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Metrik Habit Group berhasil disimpan.' });
  }
  if (action === 'delete_metric') {
    habitDb.group_metrics = habitDb.group_metrics.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Metrik dihapus.' });
  }

  if (action === 'save_story') {
    habitDb.about_stories.push({
      id: nextId(habitDb.about_stories),
      tab_label: String(d.tab_label || '').trim(),
      headline: String(d.headline || '').trim(),
      content: String(d.content || '').trim(),
      image_url: String(d.image_url || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Cerita About berhasil disimpan.' });
  }
  if (action === 'delete_story') {
    habitDb.about_stories = habitDb.about_stories.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Cerita dihapus.' });
  }

  if (action === 'save_team_member') {
    habitDb.team_members.push({
      id: nextId(habitDb.team_members),
      name: String(d.name || '').trim(),
      role: String(d.role || '').trim(),
      photo_url: String(d.photo_url || '/assets/images/admin_avatar.jpg').trim(),
      sort_order: Number(d.sort_order || 1),
      is_active: 1
    });
    return res.json({ success: true, message: 'Anggota tim kepemimpinan berhasil disimpan.' });
  }
  if (action === 'delete_team_member') {
    habitDb.team_members = habitDb.team_members.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Anggota tim dihapus.' });
  }

  if (action === 'save_expansion_city') {
    habitDb.expansion_cities.push({
      id: nextId(habitDb.expansion_cities),
      city_key: String(d.city_key || '').trim(),
      city_name: String(d.city_name || '').trim(),
      region_label: String(d.region_label || '').trim(),
      status: d.status === 'active' ? 'active' : 'target',
      status_label: String(d.status_label || 'Kisi Target Ekspansi').trim(),
      target_badge: String(d.target_badge || '').trim(),
      summary: String(d.summary || '').trim(),
      is_default: 0,
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Kota ekspansi berhasil disimpan.' });
  }
  if (action === 'delete_expansion_city') {
    habitDb.expansion_cities = habitDb.expansion_cities.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Kota ekspansi dihapus.' });
  }

  return res.json({ success: false, message: 'Aksi About tidak dikenal.' });
});

// 4. /proses/journal-proses.php
app.all('/proses/journal-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'get_journal_detail') {
    const id = Number(d.id || 0);
    const journal = habitDb.journals.find((j) => Number(j.id) === id);
    if (!journal) return res.json({ success: false, message: 'Journal tidak ditemukan.' });
    return res.json({
      success: true,
      message: 'OK',
      journal,
      sections: habitDb.journal_sections.filter((s) => Number(s.journal_id) === id),
      galleries: habitDb.journal_galleries.filter((g) => Number(g.journal_id) === id),
      points: habitDb.journal_key_points.filter((p) => Number(p.journal_id) === id)
    });
  }

  if (action === 'save_journal') {
    const id = Number(d.id || 0);
    const slug = String(d.slug || '').trim();
    const title = String(d.title || '').trim();
    if (!slug || !title) return res.json({ success: false, message: 'Slug dan judul journal wajib diisi.' });
    const category = d.category === 'rasa' ? 'rasa' : 'ruang';
    const payload = {
      slug,
      index_code: String(d.index_code || '07').trim(),
      category,
      category_label: category === 'rasa' ? 'Dapur & Rasa' : 'Ruang & Arsitektur',
      brand_tag: String(d.brand_tag || 'Habit Group').trim(),
      title,
      subtitle: String(d.subtitle || '').trim(),
      excerpt: String(d.excerpt || '').trim(),
      location_label: String(d.location_label || 'Sukabumi').trim(),
      published_date: String(d.published_date || '2026-12-17').trim(),
      published_date_label: String(d.published_date_label || '17 Des 2026').trim(),
      read_time: String(d.read_time || '4 mnt baca').trim(),
      author_name: String(d.author_name || 'Nadia Kusuma').trim(),
      author_role: String(d.author_role || 'Editorial Team').trim(),
      author_photo: '/assets/images/admin_avatar.jpg',
      cover_image: String(d.cover_image || '/assets/images/artisan_coffee.jpg').trim(),
      opening_paragraphs: String(d.opening_paragraphs || '').trim(),
      pull_quote: String(d.pull_quote || '').trim(),
      pull_quote_cite: String(d.pull_quote_cite || '').trim(),
      home_slot: ['lead', 'pair', 'none'].includes(d.home_slot) ? d.home_slot : 'none',
      status: d.status === 'draft' ? 'draft' : 'published'
    };
    if (id > 0) {
      const ex = habitDb.journals.find((j) => Number(j.id) === id);
      if (ex) Object.assign(ex, payload);
    } else {
      habitDb.journals.unshift({ id: nextId(habitDb.journals), ...payload });
    }
    return res.json({ success: true, message: 'Artikel Journal berhasil disimpan.' });
  }

  if (action === 'delete_journal') {
    habitDb.journals = habitDb.journals.filter((j) => Number(j.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Artikel Journal dihapus.' });
  }

  if (action === 'save_journal_section') {
    habitDb.journal_sections.push({
      id: nextId(habitDb.journal_sections),
      journal_id: Number(d.journal_id || 0),
      section_index: String(d.section_index || '01').trim(),
      heading: String(d.heading || '').trim(),
      body_paragraphs: String(d.body_paragraphs || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Sub-bagian journal disimpan.' });
  }

  if (action === 'save_journal_point') {
    habitDb.journal_key_points.push({
      id: nextId(habitDb.journal_key_points),
      journal_id: Number(d.journal_id || 0),
      point_index: String(d.point_index || '01').trim(),
      point_text: String(d.point_text || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Key point journal disimpan.' });
  }

  return res.json({ success: false, message: 'Aksi journal tidak dikenal.' });
});

// 5. /proses/event-proses.php
app.all('/proses/event-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'get_event_detail') {
    const id = Number(d.id || 0);
    const item = habitDb.news_events.find((e) => Number(e.id) === id);
    if (!item) return res.json({ success: false, message: 'News/Event tidak ditemukan.' });
    return res.json({
      success: true,
      message: 'OK',
      item,
      highlights: habitDb.news_event_highlights.filter((x) => Number(x.news_event_id) === id),
      galleries: []
    });
  }

  if (action === 'save_event') {
    const id = Number(d.id || 0);
    const slug = String(d.slug || '').trim();
    const title = String(d.title || '').trim();
    if (!slug || !title) return res.json({ success: false, message: 'Slug dan judul agenda/berita wajib diisi.' });
    const payload = {
      slug,
      type: d.type === 'news' ? 'news' : 'event',
      category_label: String(d.category_label || '').trim(),
      brand_id: d.brand_id ? Number(d.brand_id) : null,
      brand_name: String(d.brand_name || 'Habit Group').trim(),
      title,
      summary: String(d.summary || '').trim(),
      body_paragraphs: String(d.body_paragraphs || '').trim(),
      event_date: String(d.event_date || '2026-12-20').trim(),
      day_label: String(d.day_label || '20').trim(),
      month_year_label: String(d.month_year_label || 'Des 2026').trim(),
      full_date_label: String(d.full_date_label || `${d.day_label || '20'} ${d.month_year_label || 'Des 2026'}`).trim(),
      time_label: String(d.time_label || '09.00 – 18.00 WIB').trim(),
      location_short: String(d.location_short || 'Sukabumi').trim(),
      venue_name: String(d.venue_name || '').trim(),
      full_address: String(d.full_address || '').trim(),
      maps_url: String(d.maps_url || '').trim(),
      cover_image: String(d.cover_image || '/assets/images/artisan_coffee.jpg').trim(),
      status_label: String(d.status_label || 'Pendaftaran Dibuka').trim(),
      capacity_label: String(d.capacity_label || 'Terbuka').trim(),
      rsvp_enabled: String(d.rsvp_enabled) === '1' ? 1 : 0,
      is_spotlight: String(d.is_spotlight) === '1' ? 1 : 0,
      home_slot: ['spotlight', 'timetable', 'none'].includes(d.home_slot) ? d.home_slot : 'none',
      status: d.status === 'draft' ? 'draft' : 'published'
    };
    if (id > 0) {
      const ex = habitDb.news_events.find((e) => Number(e.id) === id);
      if (ex) Object.assign(ex, payload);
    } else {
      habitDb.news_events.unshift({ id: nextId(habitDb.news_events), ...payload });
    }
    return res.json({ success: true, message: 'News / Event berhasil disimpan.' });
  }

  if (action === 'delete_event') {
    habitDb.news_events = habitDb.news_events.filter((e) => Number(e.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'News / Event dihapus.' });
  }

  if (action === 'save_event_highlight') {
    habitDb.news_event_highlights.push({
      id: nextId(habitDb.news_event_highlights),
      news_event_id: Number(d.news_event_id || 0),
      item_index: String(d.item_index || '01').trim(),
      title: String(d.title || '').trim(),
      description: String(d.description || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Sorotan agenda disimpan.' });
  }

  return res.json({ success: false, message: 'Aksi News/Event tidak dikenal.' });
});

// 6. /proses/career-proses.php
app.all('/proses/career-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'get_career_detail') {
    const id = Number(d.id || 0);
    const career = habitDb.careers.find((c) => Number(c.id) === id);
    if (!career) return res.json({ success: false, message: 'Lowongan tidak ditemukan.' });
    return res.json({
      success: true,
      message: 'OK',
      career,
      requirements: habitDb.career_requirements.filter((r) => Number(r.career_id) === id)
    });
  }

  if (action === 'save_career') {
    const id = Number(d.id || 0);
    const slug = String(d.slug || '').trim();
    const title = String(d.title || '').trim();
    if (!slug || !title) return res.json({ success: false, message: 'Slug dan posisi lowongan wajib diisi.' });
    const payload = {
      slug,
      department: ['coffee', 'kitchen', 'hospitality', 'hq'].includes(d.department) ? d.department : 'hq',
      brand_label: String(d.brand_label || 'Habit Group').trim(),
      employment_type: String(d.employment_type || 'Full-time').trim(),
      title,
      summary: String(d.summary || '').trim(),
      location: String(d.location || 'Sukabumi').trim(),
      is_open: String(d.is_open) === '1' ? 1 : 0,
      sort_order: Number(d.sort_order || 1)
    };
    if (id > 0) {
      const ex = habitDb.careers.find((c) => Number(c.id) === id);
      if (ex) Object.assign(ex, payload);
    } else {
      habitDb.careers.push({ id: nextId(habitDb.careers), ...payload });
    }
    return res.json({ success: true, message: 'Lowongan karier berhasil disimpan.' });
  }

  if (action === 'delete_career') {
    habitDb.careers = habitDb.careers.filter((c) => Number(c.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Lowongan dihapus.' });
  }

  if (action === 'save_career_req') {
    habitDb.career_requirements.push({
      id: nextId(habitDb.career_requirements),
      career_id: Number(d.career_id || 0),
      requirement_text: String(d.requirement_text || '').trim(),
      sort_order: Number(d.sort_order || 1)
    });
    return res.json({ success: true, message: 'Kualifikasi lowongan disimpan.' });
  }

  return res.json({ success: false, message: 'Aksi Career tidak dikenal.' });
});

// 7. /proses/inbox-proses.php
app.all('/proses/inbox-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'save_topic') {
    habitDb.contact_topics.push({
      id: nextId(habitDb.contact_topics),
      topic_key: String(d.topic_key || '').trim(),
      label: String(d.label || '').trim(),
      template_text: String(d.template_text || '').trim(),
      sort_order: Number(d.sort_order || 1),
      is_active: 1
    });
    return res.json({ success: true, message: 'Topik kontak berhasil disimpan.' });
  }
  if (action === 'delete_topic') {
    habitDb.contact_topics = habitDb.contact_topics.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Topik kontak dihapus.' });
  }
  if (action === 'update_message_status') {
    const item = habitDb.contact_messages.find((x) => Number(x.id) === Number(d.id || 0));
    if (item) item.status = String(d.status || 'replied');
    return res.json({ success: true, message: 'Status pesan kontak diperbarui.' });
  }
  if (action === 'delete_message') {
    habitDb.contact_messages = habitDb.contact_messages.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Pesan kontak dihapus.' });
  }
  if (action === 'update_rsvp_status') {
    const item = habitDb.event_rsvps.find((x) => Number(x.id) === Number(d.id || 0));
    if (item) item.status = String(d.status || 'confirmed');
    return res.json({ success: true, message: 'Status RSVP acara diperbarui.' });
  }
  if (action === 'delete_rsvp') {
    habitDb.event_rsvps = habitDb.event_rsvps.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Data RSVP dihapus.' });
  }
  if (action === 'update_application_status') {
    const item = habitDb.career_applications.find((x) => Number(x.id) === Number(d.id || 0));
    if (item) item.status = String(d.status || 'reviewing');
    return res.json({ success: true, message: 'Status lamaran pelamar diperbarui.' });
  }
  if (action === 'delete_application') {
    habitDb.career_applications = habitDb.career_applications.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Data lamaran dihapus.' });
  }
  return res.json({ success: false, message: 'Aksi Inbox tidak dikenal.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Habit Group CMS running on http://0.0.0.0:${PORT}`);
});
