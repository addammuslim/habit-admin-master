import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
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

const uploadDir = path.join(__dirname, 'uploads', 'cms');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

function attachUploadedFiles(req, _res, next) {
  if (Array.isArray(req.files) && req.files.length > 0) {
    req.body = req.body || {};
    for (const f of req.files) {
      if (f && f.filename && f.fieldname) {
        const targetField = f.fieldname.replace(/_file$/, '');
        req.body[targetField] = `/uploads/cms/${f.filename}`;
      }
    }
  }
  next();
}

app.use('/proses', upload.any(), attachUploadedFiles);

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

function currentAdminUser() {
  return (
    habitDb.admin_users.find((u) => Number(u.is_active) === 1) || {
      id: 1,
      username: 'admin',
      full_name: 'Super Admin Habit Group',
      role: 'superadmin'
    }
  );
}

function slugifyText(text) {
  const s = String(text ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || `item-${Date.now()}`;
}

function uniqueSlug(arr, sourceText, ignoreId = 0) {
  const base = slugifyText(sourceText);
  let slug = base;
  let n = 2;
  while (arr.some((item) => String(item.slug) === slug && Number(item.id) !== Number(ignoreId))) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

function nextSortOrder(arr, filterFn = null) {
  const list = filterFn ? arr.filter(filterFn) : arr;
  let maxVal = 0;
  for (const item of list) {
    const s = Number(item.sort_order || 0);
    if (s > maxVal) maxVal = s;
  }
  return maxVal + 1;
}

function nextIndexCode(arr, filterFn = null) {
  const list = filterFn ? arr.filter(filterFn) : arr;
  return String(list.length + 1).padStart(2, '0');
}

function indonesianDateParts(dateStr) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
  const raw = String(dateStr || '').trim();
  const parsed = raw ? new Date(`${raw}T00:00:00`) : new Date();
  const dt = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const day = String(dt.getDate()).padStart(2, '0');
  const mon = months[dt.getMonth()] || 'Jan';
  const year = String(dt.getFullYear());
  return {
    iso: `${year}-${String(dt.getMonth() + 1).padStart(2, '0')}-${day}`,
    day_label: day,
    month_year_label: `${mon} ${year}`,
    full_date_label: `${day} ${mon} ${year}`
  };
}

function stripTags(html) {
  return String(html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function calcReadTime(html) {
  const plain = stripTags(html);
  const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} mnt baca`;
}

function extractInitials(name) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  let init = '';
  for (const p of parts) {
    init += p[0].toUpperCase();
    if (init.length >= 2) break;
  }
  return init || 'HG';
}

function cleanRichHtml(html) {
  const raw = String(html ?? '').trim();
  if (!raw) return '';
  // Allow only safe formatting tags, strip script/style/iframe and event handlers
  let cleaned = raw
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(\/?)([a-z0-9]+)([^>]*)>/gi, (_m, slash, tag) => {
      const allowed = ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote'];
      const lower = String(tag).toLowerCase();
      if (!allowed.includes(lower)) return '';
      return `<${slash}${lower}>`;
    });
  if (!cleaned.includes('<')) {
    cleaned = cleaned.replace(/\n/g, '<br>');
  }
  return cleaned.trim();
}

function plainSnippet(html, limit = 140) {
  const txt = stripTags(html);
  if (txt.length <= limit) return txt;
  return `${txt.slice(0, limit - 3).trim()}...`;
}

function defaultBrandCategoryLabel(cat) {
  if (cat === 'kuliner') return 'Kuliner Nusantara · Dining';
  if (cat === 'ruang-vila') return 'Destinasi Ruang & Vila';
  return 'Kopi Spesialti & Roti Artisan';
}

function brandNameById(brandId) {
  if (!brandId) return '';
  const b = habitDb.brands.find((x) => Number(x.id) === Number(brandId));
  return b ? b.name : '';
}

function upsertById(arr, id, payload) {
  const numId = Number(id || 0);
  if (numId > 0) {
    const existing = arr.find((item) => Number(item.id) === numId);
    if (existing) {
      Object.assign(existing, payload);
      return existing;
    }
  }
  const created = { id: nextId(arr), ...payload };
  arr.push(created);
  return created;
}

// 1. /proses/habit-settings-proses.php
app.all('/proses/habit-settings-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'save_web_settings') {
    const w = habitDb.web_settings;
    const richFields = new Set(['meta_description', 'hq_address', 'coming_soon_description', 'divider_subcopy']);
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
      if (d[k] !== undefined) {
        w[k] = richFields.has(k) ? cleanRichHtml(d[k]) : String(d[k]).trim();
      }
    }
    if (d.default_theme !== undefined) w.default_theme = d.default_theme === 'light' ? 'light' : 'dark';
    w.intro_enabled = String(d.intro_enabled) === '1' ? 1 : 0;
    if (d.intro_duration_ms !== undefined) w.intro_duration_ms = Number(d.intro_duration_ms || 2650);

    for (const slot of ['left', 'center', 'right']) {
      if (d[`triptych_label_${slot}`] !== undefined) {
        const card = habitDb.intro_triptych_cards.find((c) => c.position_slot === slot);
        if (card) {
          card.label = String(d[`triptych_label_${slot}`]).trim();
          if (d[`triptych_image_${slot}`] !== undefined) {
            card.image_url = String(d[`triptych_image_${slot}`]).trim();
          }
        }
      }
    }
    return res.json({ success: true, message: 'Web Settings & Konfigurasi Intro berhasil disimpan.' });
  }

  if (action === 'save_page_setting') {
    const id = Number(d.id || 0);
    const pg = habitDb.page_settings.find((p) => Number(p.id) === id);
    if (!pg) return res.json({ success: false, message: 'ID halaman tidak valid.' });
    // Preserve technical fields (menu_index, url_path, sort_order) & auto-derive seo_title
    pg.nav_label = String(d.nav_label ?? pg.nav_label).trim();
    pg.show_in_topbar = String(d.show_in_topbar) === '1' ? 1 : 0;
    pg.show_in_menu = String(d.show_in_menu) === '1' ? 1 : 0;
    pg.show_in_footer = String(d.show_in_footer) === '1' ? 1 : 0;
    pg.cover_eyebrow = String(d.cover_eyebrow ?? '').trim();
    const coverTitle = String(d.cover_title ?? '').trim();
    pg.cover_title = coverTitle;
    pg.cover_subtitle = cleanRichHtml(d.cover_subtitle ?? '');
    pg.cover_image = String(d.cover_image ?? pg.cover_image).trim();
    pg.seo_title = coverTitle ? `${coverTitle} — Habit Group Indonesia` : pg.seo_title;
    pg.seo_description = cleanRichHtml(d.seo_description ?? '');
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
    sec.description = cleanRichHtml(d.description ?? '');
    sec.cta_label = String(d.cta_label ?? '').trim();
    sec.cta_url = String(d.cta_url ?? '').trim();
    sec.image_url = String(d.image_url ?? '').trim();
    sec.is_active = String(d.is_active) === '1' ? 1 : 0;
    return res.json({ success: true, message: 'Home section berhasil disimpan.' });
  }

  if (action === 'save_cinema_slide') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.cinema_slides.find((s) => Number(s.id) === id) : null;
    const location_label = String(d.location_label || '').trim();
    const image_url = String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim();
    if (!location_label || !image_url) {
      return res.json({ success: false, message: 'Label lokasi dan gambar slide wajib diisi.' });
    }
    upsertById(habitDb.cinema_slides, id, {
      index_code: existing ? existing.index_code : nextIndexCode(habitDb.cinema_slides),
      brand_id: d.brand_id ? Number(d.brand_id) : null,
      location_label,
      image_url,
      alt_text: String(d.alt_text || '').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.cinema_slides),
      is_active: String(d.is_active) === '1' ? 1 : 0
    });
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
    const name = String(d.name || '').trim();
    if (!name) return res.json({ success: false, message: 'Nama Brand wajib diisi.' });
    const category = ['kopi-roti', 'kuliner', 'ruang-vila'].includes(d.category) ? d.category : 'kopi-roti';
    const catLabelRaw = String(d.category_label || '').trim();
    const category_label = catLabelRaw || defaultBrandCategoryLabel(category);
    const slug = uniqueSlug(habitDb.brands, name);
    const index_code = nextIndexCode(habitDb.brands);
    const sort_order = nextSortOrder(habitDb.brands);
    const newId = nextId(habitDb.brands);
    const short_desc = cleanRichHtml(d.short_desc || '');
    const tagline = String(d.tagline || '').trim();
    const cover_image = String(d.cover_image || '/assets/images/artisan_coffee.jpg').trim();

    habitDb.brands.push({
      id: newId,
      slug,
      index_code,
      logo_variant: slug,
      name,
      category,
      category_label,
      tagline,
      short_desc,
      location: String(d.location || 'Sukabumi').trim(),
      full_address: String(d.full_address || '').trim(),
      district_landmarks: '',
      coordinates_lat_lng: '',
      maps_url: '',
      hours: String(d.hours || '08.00 — 22.00 WIB').trim(),
      established_year: String(d.established_year || new Date().getFullYear()).trim(),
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
      sort_order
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

    const name = String(d.name ?? brand.name).trim() || brand.name;
    const category = ['kopi-roti', 'kuliner', 'ruang-vila'].includes(d.category) ? d.category : brand.category;
    const catLabelRaw = String(d.category_label ?? '').trim();

    brand.name = name;
    brand.slug = uniqueSlug(habitDb.brands, name, id);
    brand.logo_variant = brand.logo_variant || brand.slug;
    brand.category = category;
    brand.category_label = catLabelRaw || defaultBrandCategoryLabel(category);

    const plainFields = [
      'tagline', 'location', 'full_address', 'district_landmarks',
      'coordinates_lat_lng', 'maps_url', 'hours', 'established_year', 'phone',
      'email', 'instagram_handle', 'cover_image', 'history_headline',
      'about_highlight', 'about_image', 'atmosphere_tags',
      'crew_quote', 'crew_showcase_image', 'product_section_title',
      'versatility_headline'
    ];
    for (const k of plainFields) {
      if (d[k] !== undefined) brand[k] = String(d[k]).trim();
    }
    if (d.short_desc !== undefined) brand.short_desc = cleanRichHtml(d.short_desc);
    if (d.history_text !== undefined) brand.history_text = cleanRichHtml(d.history_text);
    if (d.about_description !== undefined) brand.about_description = cleanRichHtml(d.about_description);
    if (d.is_featured_home !== undefined) brand.is_featured_home = String(d.is_featured_home) === '1' ? 1 : 0;
    if (d.is_active !== undefined) brand.is_active = String(d.is_active) === '1' ? 1 : 0;
    return res.json({ success: true, message: `Profil brand "${brand.name}" berhasil disimpan.` });
  }

  if (action === 'save_brand_gallery') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.brand_galleries.find((x) => Number(x.id) === id) : null;
    const brand_id = Number(d.brand_id || 0);
    const title = String(d.title || '').trim();
    const image_url = String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim();
    if (!brand_id || !title) return res.json({ success: false, message: 'Brand ID dan judul foto wajib diisi.' });
    upsertById(habitDb.brand_galleries, id, {
      brand_id,
      title,
      caption: cleanRichHtml(d.caption || ''),
      image_url,
      grid_span: d.grid_span === 'narrow' ? 'narrow' : 'wide',
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.brand_galleries, (g) => Number(g.brand_id) === brand_id)
    });
    return res.json({ success: true, message: 'Foto galeri brand berhasil disimpan.' });
  }
  if (action === 'delete_brand_gallery') {
    habitDb.brand_galleries = habitDb.brand_galleries.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Foto galeri dihapus.' });
  }

  if (action === 'save_brand_crew') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.brand_crew.find((x) => Number(x.id) === id) : null;
    const brand_id = Number(d.brand_id || 0);
    const name = String(d.name || '').trim();
    if (!brand_id || !name) return res.json({ success: false, message: 'Nama crew wajib diisi.' });
    upsertById(habitDb.brand_crew, id, {
      brand_id,
      initials: extractInitials(name),
      name,
      role: String(d.role || '').trim(),
      note: cleanRichHtml(d.note || ''),
      photo_url: String(d.photo_url || existing?.photo_url || '/assets/images/admin_avatar.jpg').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.brand_crew, (c) => Number(c.brand_id) === brand_id)
    });
    return res.json({ success: true, message: 'Data crew berhasil disimpan.' });
  }
  if (action === 'delete_brand_crew') {
    habitDb.brand_crew = habitDb.brand_crew.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Crew dihapus.' });
  }

  if (action === 'save_brand_experience') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.brand_experiences.find((x) => Number(x.id) === id) : null;
    const brand_id = Number(d.brand_id || 0);
    const title = String(d.title || '').trim();
    if (!brand_id || !title) return res.json({ success: false, message: 'Judul pengalaman wajib diisi.' });
    upsertById(habitDb.brand_experiences, id, {
      brand_id,
      index_code: existing ? existing.index_code : nextIndexCode(habitDb.brand_experiences, (e) => Number(e.brand_id) === brand_id),
      title,
      detail: cleanRichHtml(d.detail || ''),
      image_url: String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.brand_experiences, (e) => Number(e.brand_id) === brand_id)
    });
    return res.json({ success: true, message: 'Pengalaman brand disimpan.' });
  }
  if (action === 'delete_brand_experience') {
    habitDb.brand_experiences = habitDb.brand_experiences.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Pengalaman dihapus.' });
  }

  if (action === 'save_brand_spec') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.brand_atmosphere_specs.find((x) => Number(x.id) === id) : null;
    const brand_id = Number(d.brand_id || 0);
    const spec_label = String(d.spec_label || '').trim();
    if (!brand_id || !spec_label) return res.json({ success: false, message: 'Label spesifikasi wajib diisi.' });
    upsertById(habitDb.brand_atmosphere_specs, id, {
      brand_id,
      spec_label,
      spec_value: String(d.spec_value || '').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.brand_atmosphere_specs, (s) => Number(s.brand_id) === brand_id)
    });
    return res.json({ success: true, message: 'Spesifikasi atmosfer disimpan.' });
  }
  if (action === 'delete_brand_spec') {
    habitDb.brand_atmosphere_specs = habitDb.brand_atmosphere_specs.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Spesifikasi atmosfer dihapus.' });
  }

  if (action === 'save_brand_product') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.brand_products.find((x) => Number(x.id) === id) : null;
    const brand_id = Number(d.brand_id || 0);
    const name = String(d.name || '').trim();
    if (!brand_id || !name) return res.json({ success: false, message: 'Nama produk/layanan wajib diisi.' });
    upsertById(habitDb.brand_products, id, {
      brand_id,
      product_type: d.product_type === 'services' ? 'services' : 'signatures',
      name,
      price_label: String(d.price_label || '').trim(),
      description: cleanRichHtml(d.description || ''),
      image_url: String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim(),
      is_available: String(d.is_available) === '1' ? 1 : 0,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.brand_products, (p) => Number(p.brand_id) === brand_id)
    });
    return res.json({ success: true, message: 'Menu / Layanan brand berhasil disimpan.' });
  }
  if (action === 'delete_brand_product') {
    habitDb.brand_products = habitDb.brand_products.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Produk brand dihapus.' });
  }

  if (action === 'save_brand_versatility') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.brand_versatility.find((x) => Number(x.id) === id) : null;
    const brand_id = Number(d.brand_id || 0);
    const title = String(d.title || '').trim();
    const capacity_label = String(d.capacity_label || '').trim();
    if (!brand_id || !title) return res.json({ success: false, message: 'Judul paket acara wajib diisi.' });
    const bName = brandNameById(brand_id) || 'Habit Group';
    const inquire_brief_template = `Ingin menanyakan ketersediaan "${title}" (${capacity_label || 'Kapasitas fleksibel'}) di ${bName}.`;
    upsertById(habitDb.brand_versatility, id, {
      brand_id,
      title,
      capacity_label,
      description: cleanRichHtml(d.description || ''),
      image_url: String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim(),
      inquire_brief_template,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.brand_versatility, (v) => Number(v.brand_id) === brand_id)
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
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.group_metrics.find((x) => Number(x.id) === id) : null;
    const metric_value = String(d.metric_value || '').trim();
    const metric_label = String(d.metric_label || '').trim();
    if (!metric_value || !metric_label) return res.json({ success: false, message: 'Angka & label metrik wajib diisi.' });
    upsertById(habitDb.group_metrics, id, {
      metric_value,
      metric_label,
      metric_sublabel: String(d.metric_sublabel || '').trim(),
      show_on_home: String(d.show_on_home ?? '0') === '1' ? 1 : 0,
      show_on_about: String(d.show_on_about ?? '0') === '1' ? 1 : 0,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.group_metrics)
    });
    return res.json({ success: true, message: 'Metrik Habit Group berhasil disimpan.' });
  }
  if (action === 'delete_metric') {
    habitDb.group_metrics = habitDb.group_metrics.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Metrik dihapus.' });
  }

  if (action === 'save_story') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.about_stories.find((x) => Number(x.id) === id) : null;
    const tab_label = String(d.tab_label || '').trim();
    const headline = String(d.headline || '').trim();
    if (!tab_label || !headline) return res.json({ success: false, message: 'Label tab dan headline wajib diisi.' });
    upsertById(habitDb.about_stories, id, {
      tab_label,
      headline,
      content: cleanRichHtml(d.content || ''),
      image_url: String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.about_stories)
    });
    return res.json({ success: true, message: 'Cerita About berhasil disimpan.' });
  }
  if (action === 'delete_story') {
    habitDb.about_stories = habitDb.about_stories.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Cerita dihapus.' });
  }

  if (action === 'save_vision_mission') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.about_visions_missions.find((x) => Number(x.id) === id) : null;
    const item_type = d.item_type === 'vision' ? 'vision' : 'mission';
    const title = String(d.title || '').trim();
    if (!title) return res.json({ success: false, message: 'Judul visi/misi wajib diisi.' });
    const index_code = item_type === 'vision'
      ? null
      : (existing && existing.index_code ? existing.index_code : nextIndexCode(habitDb.about_visions_missions, (v) => v.item_type === 'mission'));
    upsertById(habitDb.about_visions_missions, id, {
      item_type,
      index_code,
      title,
      description: cleanRichHtml(d.description || ''),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.about_visions_missions, (v) => v.item_type === item_type)
    });
    return res.json({ success: true, message: 'Visi / Misi berhasil disimpan.' });
  }
  if (action === 'delete_vision_mission') {
    habitDb.about_visions_missions = habitDb.about_visions_missions.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Visi/Misi dihapus.' });
  }

  if (action === 'save_milestone') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.about_milestones.find((x) => Number(x.id) === id) : null;
    const year_label = String(d.year_label || '').trim();
    const title = String(d.title || '').trim();
    if (!year_label || !title) return res.json({ success: false, message: 'Tahun dan judul milestone wajib diisi.' });
    upsertById(habitDb.about_milestones, id, {
      year_label,
      title,
      description: cleanRichHtml(d.description || ''),
      image_url: String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.about_milestones)
    });
    return res.json({ success: true, message: 'Milestone berhasil disimpan.' });
  }
  if (action === 'delete_milestone') {
    habitDb.about_milestones = habitDb.about_milestones.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Milestone dihapus.' });
  }

  if (action === 'save_team_member') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.team_members.find((x) => Number(x.id) === id) : null;
    const name = String(d.name || '').trim();
    const role = String(d.role || '').trim();
    if (!name || !role) return res.json({ success: false, message: 'Nama dan jabatan tim wajib diisi.' });
    upsertById(habitDb.team_members, id, {
      name,
      role,
      photo_url: String(d.photo_url || existing?.photo_url || '/assets/images/admin_avatar.jpg').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.team_members),
      is_active: String(d.is_active ?? '0') === '1' ? 1 : 0
    });
    return res.json({ success: true, message: 'Anggota tim kepemimpinan berhasil disimpan.' });
  }
  if (action === 'delete_team_member') {
    habitDb.team_members = habitDb.team_members.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Anggota tim dihapus.' });
  }

  if (action === 'save_expansion_city') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.expansion_cities.find((x) => Number(x.id) === id) : null;
    const city_name = String(d.city_name || '').trim();
    if (!city_name) return res.json({ success: false, message: 'Nama kota wajib diisi.' });
    const status = d.status === 'active' ? 'active' : 'target';
    const status_label = status === 'active' ? 'Wilayah Aktif' : 'Kisi Target Ekspansi';
    const is_default = String(d.is_default) === '1' ? 1 : 0;
    if (is_default === 1) {
      habitDb.expansion_cities.forEach((c) => { c.is_default = 0; });
    }
    upsertById(habitDb.expansion_cities, id, {
      city_key: existing ? existing.city_key : slugifyText(city_name),
      city_name,
      region_label: String(d.region_label || '').trim(),
      status,
      status_label,
      target_badge: String(d.target_badge || (status === 'active' ? 'Aktif' : 'Target Ekspansi')).trim(),
      summary: cleanRichHtml(d.summary || ''),
      is_default,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.expansion_cities)
    });
    return res.json({ success: true, message: 'Kota ekspansi berhasil disimpan.' });
  }
  if (action === 'delete_expansion_city') {
    habitDb.expansion_cities = habitDb.expansion_cities.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Kota ekspansi dihapus.' });
  }

  if (action === 'save_about_gallery') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.about_gallery.find((x) => Number(x.id) === id) : null;
    const title = String(d.title || '').trim();
    const image_url = String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim();
    if (!title || !image_url) return res.json({ success: false, message: 'Judul dan gambar galeri wajib diisi.' });
    upsertById(habitDb.about_gallery, id, {
      title,
      caption: cleanRichHtml(d.caption || ''),
      image_url,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.about_gallery)
    });
    return res.json({ success: true, message: 'Galeri About berhasil disimpan.' });
  }
  if (action === 'delete_about_gallery') {
    habitDb.about_gallery = habitDb.about_gallery.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Item galeri About dihapus.' });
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
    const existing = id > 0 ? habitDb.journals.find((j) => Number(j.id) === id) : null;
    const title = String(d.title || '').trim();
    if (!title) return res.json({ success: false, message: 'Judul artikel wajib diisi.' });

    const category = d.category === 'rasa' ? 'rasa' : 'ruang';
    const category_label = category === 'rasa' ? 'Dapur & Rasa' : 'Ruang & Arsitektur';

    // Relational Brand -> brand_tag
    const brand_id = d.brand_id ? Number(d.brand_id) : null;
    const brand_tag = (brand_id && brandNameById(brand_id)) || 'Habit Group';

    // Relational Publisher -> active admin_users
    const admin = currentAdminUser();
    const author_user_id = existing && existing.author_user_id ? Number(existing.author_user_id) : Number(admin.id);
    const authorRow = habitDb.admin_users.find((u) => Number(u.id) === author_user_id) || admin;
    const author_name = authorRow.full_name || 'Super Admin Habit Group';
    const roleCap = String(authorRow.role || 'editor');
    const author_role = `${roleCap.charAt(0).toUpperCase()}${roleCap.slice(1)} · Habit Group`;
    const author_photo = '/assets/images/admin_avatar.jpg';

    // Auto publish date + read time + excerpt + slug + index_code
    const dateParts = indonesianDateParts(existing?.published_date || '');
    const opening_paragraphs = cleanRichHtml(d.opening_paragraphs || '');
    const read_time = calcReadTime(opening_paragraphs);

    let excerpt = cleanRichHtml(d.excerpt || '');
    if (!stripTags(excerpt)) {
      excerpt = plainSnippet(opening_paragraphs, 165);
    }

    const pull_quote = String(d.pull_quote || '').trim();
    const pull_quote_cite = pull_quote ? `${author_name} · ${brand_tag}` : '';
    const slug = uniqueSlug(habitDb.journals, title, id);
    const index_code = existing ? existing.index_code : nextIndexCode(habitDb.journals);

    const payload = {
      slug,
      index_code,
      category,
      category_label,
      brand_id,
      brand_tag,
      author_user_id,
      title,
      subtitle: String(d.subtitle || '').trim(),
      excerpt,
      location_label: String(d.location_label || 'Sukabumi').trim(),
      published_date: existing?.published_date || dateParts.iso,
      published_date_label: existing?.published_date_label || dateParts.full_date_label,
      read_time,
      author_name,
      author_role,
      author_photo,
      cover_image: String(d.cover_image || existing?.cover_image || '/assets/images/artisan_coffee.jpg').trim(),
      opening_paragraphs,
      pull_quote,
      pull_quote_cite,
      home_slot: ['lead', 'pair', 'none'].includes(d.home_slot) ? d.home_slot : 'none',
      status: d.status === 'draft' ? 'draft' : 'published'
    };

    if (existing) {
      Object.assign(existing, payload);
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
    const id = Number(d.id || 0);
    const journal_id = Number(d.journal_id || 0);
    const existing = id > 0 ? habitDb.journal_sections.find((s) => Number(s.id) === id) : null;
    const heading = String(d.heading || '').trim();
    if (!journal_id || !heading) return res.json({ success: false, message: 'Heading sub-bagian wajib diisi.' });
    upsertById(habitDb.journal_sections, id, {
      journal_id,
      section_index: existing ? existing.section_index : nextIndexCode(habitDb.journal_sections, (s) => Number(s.journal_id) === journal_id),
      heading,
      body_paragraphs: cleanRichHtml(d.body_paragraphs || ''),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.journal_sections, (s) => Number(s.journal_id) === journal_id)
    });
    return res.json({ success: true, message: 'Sub-bagian journal disimpan.' });
  }
  if (action === 'delete_journal_section') {
    habitDb.journal_sections = habitDb.journal_sections.filter((s) => Number(s.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Sub-bagian journal dihapus.' });
  }

  if (action === 'save_journal_point') {
    const id = Number(d.id || 0);
    const journal_id = Number(d.journal_id || 0);
    const existing = id > 0 ? habitDb.journal_key_points.find((p) => Number(p.id) === id) : null;
    const point_text = String(d.point_text || '').trim();
    if (!journal_id || !point_text) return res.json({ success: false, message: 'Isi poin ringkas wajib diisi.' });
    upsertById(habitDb.journal_key_points, id, {
      journal_id,
      point_index: existing ? existing.point_index : nextIndexCode(habitDb.journal_key_points, (p) => Number(p.journal_id) === journal_id),
      point_text,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.journal_key_points, (p) => Number(p.journal_id) === journal_id)
    });
    return res.json({ success: true, message: 'Key point journal disimpan.' });
  }
  if (action === 'delete_journal_point') {
    habitDb.journal_key_points = habitDb.journal_key_points.filter((p) => Number(p.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Key point dihapus.' });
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
    const existing = id > 0 ? habitDb.news_events.find((e) => Number(e.id) === id) : null;
    const title = String(d.title || '').trim();
    if (!title) return res.json({ success: false, message: 'Judul agenda/berita wajib diisi.' });

    const type = d.type === 'news' ? 'news' : 'event';
    const category_label = String(d.category_label || (type === 'event' ? 'Agenda Komunitas' : 'Berita Resmi')).trim();
    const brand_id = d.brand_id ? Number(d.brand_id) : null;
    const brand_name = (brand_id && brandNameById(brand_id)) || 'Habit Group';
    const admin = currentAdminUser();
    const created_by_user_id = existing && existing.created_by_user_id ? Number(existing.created_by_user_id) : Number(admin.id);

    const dateParts = indonesianDateParts(d.event_date || existing?.event_date || '');
    const body_paragraphs = cleanRichHtml(d.body_paragraphs || '');
    let summary = cleanRichHtml(d.summary || '');
    if (!stripTags(summary)) {
      summary = plainSnippet(body_paragraphs, 170);
    }

    const home_slot = ['spotlight', 'timetable', 'none'].includes(d.home_slot) ? d.home_slot : 'none';
    const is_spotlight = home_slot === 'spotlight' ? 1 : 0;
    const slug = uniqueSlug(habitDb.news_events, title, id);

    const payload = {
      slug,
      type,
      category_label,
      brand_id,
      brand_name,
      created_by_user_id,
      title,
      summary,
      body_paragraphs,
      event_date: dateParts.iso,
      day_label: dateParts.day_label,
      month_year_label: dateParts.month_year_label,
      full_date_label: dateParts.full_date_label,
      time_label: String(d.time_label || '09.00 – 18.00 WIB').trim(),
      location_short: String(d.location_short || 'Sukabumi').trim(),
      venue_name: String(d.venue_name || '').trim(),
      full_address: String(d.full_address || '').trim(),
      maps_url: String(d.maps_url || '').trim(),
      cover_image: String(d.cover_image || existing?.cover_image || '/assets/images/artisan_coffee.jpg').trim(),
      status_label: String(d.status_label || 'Pendaftaran Dibuka').trim(),
      capacity_label: String(d.capacity_label || 'Terbuka untuk umum').trim(),
      rsvp_enabled: String(d.rsvp_enabled) === '1' ? 1 : 0,
      is_spotlight,
      home_slot,
      status: d.status === 'draft' ? 'draft' : 'published'
    };

    if (existing) {
      Object.assign(existing, payload);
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
    const id = Number(d.id || 0);
    const news_event_id = Number(d.news_event_id || 0);
    const existing = id > 0 ? habitDb.news_event_highlights.find((x) => Number(x.id) === id) : null;
    const title = String(d.title || '').trim();
    if (!news_event_id || !title) return res.json({ success: false, message: 'Judul jadwal/sorotan wajib diisi.' });
    upsertById(habitDb.news_event_highlights, id, {
      news_event_id,
      item_index: existing ? existing.item_index : nextIndexCode(habitDb.news_event_highlights, (x) => Number(x.news_event_id) === news_event_id),
      title,
      description: String(d.description || '').trim(),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.news_event_highlights, (x) => Number(x.news_event_id) === news_event_id)
    });
    return res.json({ success: true, message: 'Sorotan agenda disimpan.' });
  }
  if (action === 'delete_event_highlight') {
    habitDb.news_event_highlights = habitDb.news_event_highlights.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Sorotan agenda dihapus.' });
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
    const existing = id > 0 ? habitDb.careers.find((c) => Number(c.id) === id) : null;
    const title = String(d.title || '').trim();
    if (!title) return res.json({ success: false, message: 'Posisi lowongan wajib diisi.' });
    const brand_id = d.brand_id ? Number(d.brand_id) : null;
    const brand_label = (brand_id && brandNameById(brand_id)) || 'Habit Group HQ';
    upsertById(habitDb.careers, id, {
      slug: uniqueSlug(habitDb.careers, title, id),
      department: ['coffee', 'kitchen', 'hospitality', 'hq'].includes(d.department) ? d.department : 'hq',
      brand_id,
      brand_label,
      employment_type: String(d.employment_type || 'Full-time').trim(),
      title,
      summary: cleanRichHtml(d.summary || ''),
      location: String(d.location || 'Sukabumi').trim(),
      is_open: String(d.is_open) === '1' ? 1 : 0,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.careers)
    });
    return res.json({ success: true, message: 'Lowongan karier berhasil disimpan.' });
  }

  if (action === 'delete_career') {
    habitDb.careers = habitDb.careers.filter((c) => Number(c.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Lowongan dihapus.' });
  }

  if (action === 'save_career_req') {
    const id = Number(d.id || 0);
    const career_id = Number(d.career_id || 0);
    const existing = id > 0 ? habitDb.career_requirements.find((r) => Number(r.id) === id) : null;
    const requirement_text = String(d.requirement_text || '').trim();
    if (!career_id || !requirement_text) return res.json({ success: false, message: 'Teks kualifikasi wajib diisi.' });
    upsertById(habitDb.career_requirements, id, {
      career_id,
      requirement_text,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.career_requirements, (r) => Number(r.career_id) === career_id)
    });
    return res.json({ success: true, message: 'Kualifikasi lowongan disimpan.' });
  }
  if (action === 'delete_career_req') {
    habitDb.career_requirements = habitDb.career_requirements.filter((r) => Number(r.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Kualifikasi dihapus.' });
  }

  if (action === 'save_culture_card') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.career_culture_cards.find((c) => Number(c.id) === id) : null;
    const title = String(d.title || '').trim();
    const image_url = String(d.image_url || existing?.image_url || '/assets/images/artisan_coffee.jpg').trim();
    if (!title || !image_url) return res.json({ success: false, message: 'Judul dan gambar budaya kerja wajib diisi.' });
    upsertById(habitDb.career_culture_cards, id, {
      title,
      image_url,
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.career_culture_cards)
    });
    return res.json({ success: true, message: 'Kartu budaya kerja disimpan.' });
  }
  if (action === 'delete_culture_card') {
    habitDb.career_culture_cards = habitDb.career_culture_cards.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Kartu budaya kerja dihapus.' });
  }

  return res.json({ success: false, message: 'Aksi Career tidak dikenal.' });
});

// 7. /proses/inbox-proses.php
app.all('/proses/inbox-proses.php', (req, res) => {
  const d = req.method === 'GET' ? req.query : req.body;
  const action = String(d.action || '');

  if (action === 'save_topic') {
    const id = Number(d.id || 0);
    const existing = id > 0 ? habitDb.contact_topics.find((t) => Number(t.id) === id) : null;
    const label = String(d.label || '').trim();
    if (!label) return res.json({ success: false, message: 'Label topik wajib diisi.' });
    upsertById(habitDb.contact_topics, id, {
      topic_key: existing ? existing.topic_key : slugifyText(label),
      label,
      template_text: cleanRichHtml(d.template_text || ''),
      sort_order: existing ? existing.sort_order : nextSortOrder(habitDb.contact_topics),
      is_active: String(d.is_active ?? '0') === '1' ? 1 : 0
    });
    return res.json({ success: true, message: 'Topik kontak berhasil disimpan.' });
  }
  if (action === 'delete_topic') {
    habitDb.contact_topics = habitDb.contact_topics.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Topik kontak dihapus.' });
  }
  if (action === 'update_message_status') {
    const item = habitDb.contact_messages.find((x) => Number(x.id) === Number(d.id || 0));
    if (item) {
      item.status = String(d.status || 'replied');
      if (d.admin_notes !== undefined) item.admin_notes = String(d.admin_notes);
    }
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
    if (item) {
      item.status = String(d.status || 'reviewing');
      if (d.admin_notes !== undefined) item.admin_notes = String(d.admin_notes);
    }
    return res.json({ success: true, message: 'Status lamaran pelamar diperbarui.' });
  }
  if (action === 'delete_application') {
    habitDb.career_applications = habitDb.career_applications.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Data lamaran dihapus.' });
  }
  if (action === 'update_subscriber_status') {
    const item = habitDb.newsletter_subscribers.find((x) => Number(x.id) === Number(d.id || 0));
    if (item) item.status = d.status === 'unsubscribed' ? 'unsubscribed' : 'active';
    return res.json({ success: true, message: 'Status subscriber diperbarui.' });
  }
  if (action === 'delete_subscriber') {
    habitDb.newsletter_subscribers = habitDb.newsletter_subscribers.filter((x) => Number(x.id) !== Number(d.id || 0));
    return res.json({ success: true, message: 'Subscriber dihapus.' });
  }
  return res.json({ success: false, message: 'Aksi Inbox tidak dikenal.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Habit Group CMS running on http://0.0.0.0:${PORT}`);
});
