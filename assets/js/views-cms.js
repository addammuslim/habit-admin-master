/**
 * AuraMaster Page Controllers — CMS, Operations, Settings & Auth Views
 * Hydrates HTML templates loaded from pages/*.html
 */
(function (global, $) {
  'use strict';

  var Store = global.AuraStore;
  var Data = global.AuraData;
  var U = global.AuraUtils;

  global.AuraViews = global.AuraViews || { handlers: {} };

  /* ========================================================================
     11. BLOG & ARTICLES CMS
     ======================================================================== */
  function hydrateArticlesDom() {
    var articles = Store.getState().articles;
    U.destroyDataTable('#table-articles');
    $('#articles-tbody').html(articles.map(function (a) {
      var cover = a.coverImage || Data.ASSET_IMAGES.skincareSerum;
      return (
        '<tr>' +
          '<td><div class="flex items-center gap-3"><img src="' + U.escapeHtml(cover) + '" alt="' + U.escapeHtml(a.title) + '" class="w-12 h-9 rounded-lg object-cover border border-border shrink-0" referrerPolicy="no-referrer" />' +
          '<div class="min-w-0"><div class="font-bold text-xs text-text">' + U.escapeHtml(a.title) + '</div><div class="text-[11px] text-muted truncate max-w-md">' + U.escapeHtml(a.excerpt) + '</div></div></div></td>' +
          '<td><span class="badge badge-neutral">' + U.escapeHtml(a.category) + '</span></td>' +
          '<td class="text-xs">' + U.escapeHtml(a.author) + '</td>' +
          '<td class="font-mono text-xs">' + U.formatNumber(a.views) + '</td>' +
          '<td><span class="badge ' + (a.status === 'Published' ? 'badge-success' : 'badge-warning') + '">' + U.escapeHtml(a.status) + '</span></td>' +
          '<td class="text-xs text-muted">' + U.escapeHtml(a.publishedDate) + '</td>' +
          '<td class="text-right space-x-1"><button type="button" class="art-edit-btn btn btn-secondary btn-sm text-xs" data-id="' + a.id + '">Edit</button>' +
          '<button type="button" class="art-del-btn btn btn-ghost btn-sm text-rose-500 text-xs" data-id="' + a.id + '">Delete</button></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-articles', { columnDefs: [{ orderable: false, targets: [6] }] });
  }

  function openArticleEditorModal(article) {
    var isEdit = !!article;
    var a = article || { title: '', category: 'Skincare Science', author: Store.getState().currentClient.adminName, status: 'Published', excerpt: '', content: '', coverImage: Data.ASSET_IMAGES.skincareSerum };
    U.openModal({
      title: isEdit ? 'Edit Article' : 'Write New Article',
      size: 'xl',
      bodyHtml:
        '<div class="space-y-3 text-xs">' +
          U.renderImageUploadField({ id: 'art-cover', label: 'Cover Image Artikel / Blog', value: a.coverImage || Data.ASSET_IMAGES.skincareSerum, hint: 'Upload gambar cover artikel' }) +
          '<div><label class="form-label">Article Title</label><input id="art-title-inp" type="text" class="form-input" value="' + U.escapeHtml(a.title) + '" placeholder="Judul artikel menarik..." /></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
            '<div><label class="form-label">Category</label><input id="art-cat-inp" type="text" class="form-input" value="' + U.escapeHtml(a.category) + '" /></div>' +
            '<div><label class="form-label">Author</label><input id="art-author-inp" type="text" class="form-input" value="' + U.escapeHtml(a.author || Store.getState().currentClient.adminName) + '" /></div>' +
            '<div><label class="form-label">Status</label><select id="art-stat-inp" class="form-select"><option ' + (a.status === 'Published' ? 'selected' : '') + '>Published</option><option ' + (a.status === 'Draft' ? 'selected' : '') + '>Draft</option></select></div>' +
          '</div>' +
          '<div><label class="form-label">Short Excerpt (Ringkasan)</label><textarea id="art-exc-inp" class="form-textarea h-16" placeholder="Ringkasan singkat untuk preview daftar artikel...">' + U.escapeHtml(a.excerpt) + '</textarea></div>' +
          U.renderRichTextEditor({
            id: 'art-body-rte',
            label: 'Content Body (Rich Text Editor)',
            value: a.content || '<p></p>',
            placeholder: 'Tulis isi artikel lengkap dengan heading, bold, list, quote, link, atau sisipkan gambar...',
            minHeight: 220
          }) +
        '</div>',
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Batal</button><button type="button" id="art-save-btn" class="btn btn-primary btn-sm">' + (isEdit ? 'Save Article' : 'Publish Article') + '</button>'
    });
    var artUploader = U.bindImageUploadField('art-cover');
    var artRte = U.bindRichTextEditor('art-body-rte');

    $('#art-save-btn').on('click', function () {
      var title = String($('#art-title-inp').val() || '').trim();
      if (!title) {
        U.showToast({ title: 'Judul Wajib Diisi', message: 'Masukkan judul artikel terlebih dahulu.', type: 'warning' });
        return;
      }
      var payload = Object.assign({}, a, {
        id: isEdit ? a.id : 'art-' + Date.now(),
        title: title,
        slug: U.slugify(title),
        category: String($('#art-cat-inp').val() || 'General'),
        author: String($('#art-author-inp').val() || Store.getState().currentClient.adminName),
        status: String($('#art-stat-inp').val() || 'Published'),
        coverImage: artUploader.getValue() || a.coverImage || Data.ASSET_IMAGES.skincareSerum,
        excerpt: String($('#art-exc-inp').val() || ''),
        content: artRte.getValue(),
        views: a.views || 1,
        publishedDate: a.publishedDate || new Date().toISOString().slice(0, 10)
      });
      var list = Store.getState().articles;
      Store.setState({
        articles: isEdit ? list.map(function (x) { return x.id === payload.id ? payload : x; }) : [payload].concat(list)
      });
      U.closeModal();
      hydrateArticlesDom();
      U.showToast({ title: 'Article Saved', message: title + ' berhasil disimpan.', type: 'success' });
    });
  }

  global.AuraViews.handlers.articles = function () {
    hydrateArticlesDom();
    $('#btn-new-article').off('click').on('click', function () { openArticleEditorModal(null); });
    $('#table-articles').off('click')
      .on('click', '.art-edit-btn', function () {
        var id = $(this).data('id');
        var found = Store.getState().articles.find(function (x) { return x.id === id; });
        if (found) openArticleEditorModal(found);
      })
      .on('click', '.art-del-btn', function () {
        var id = $(this).data('id');
        Store.setState({ articles: Store.getState().articles.filter(function (x) { return x.id !== id; }) });
        hydrateArticlesDom();
      });
  };

  /* ========================================================================
     12. WORDPRESS ELEMENTOR-STYLE CMS PAGES, WIDGETS, PIXEL & FRONTEND GUIDE
     ======================================================================== */
  var CMS_WIDGET_CATEGORIES = [
    { key: 'layout', title: 'Layout & Media Slider' },
    { key: 'ecommerce', title: 'Produk & Toko Online' },
    { key: 'content', title: 'Konten & Konversi' },
    { key: 'dev', title: 'Developer, Custom HTML & Pixel' }
  ];

  var CMS_WIDGET_DEFINITIONS = [
    {
      type: 'hero',
      category: 'layout',
      label: 'Hero Banner',
      desc: 'Header utama + gambar + CTA + tracking event',
      defaultSettings: function () {
        return {
          eyebrow: 'PROMO SPESIAL',
          heading: 'Judul Utama Kampanye atau Toko Anda',
          subheading: 'Jelaskan nilai utama penawaran produk atau program loyalty pelanggan dalam 1-2 kalimat singkat.',
          ctaText: 'Belanja Sekarang',
          ctaUrl: '#produk',
          trackEvent: 'ViewContent',
          image: Data.ASSET_IMAGES.skincareSerum,
          align: 'left',
          theme: 'brand'
        };
      }
    },
    {
      type: 'slider',
      category: 'layout',
      label: 'Slider Banner',
      desc: 'Hero slider multi-slide interaktif + autoplay',
      defaultSettings: function () {
        return {
          autoplay: 'true',
          height: '320',
          slide1Title: 'Koleksi Terbaru & Diskon Member 25%',
          slide1Sub: 'Dapatkan stamp ganda dan gratis ongkir untuk pembelian hari ini.',
          slide1Cta: 'Belanja Promo',
          slide1Url: '#produk',
          slide1Img: Data.ASSET_IMAGES.skincareSerum,
          slide2Title: 'Nikmati Signature Blend & Menu Baru',
          slide2Sub: 'Racikan kopi artisan dan pastry segar siap antar atau dine-in.',
          slide2Cta: 'Lihat Menu',
          slide2Url: '#katalog',
          slide2Img: Data.ASSET_IMAGES.artisanCoffee,
          slide3Title: 'Koleksi Jaket & Apparel Musim Ini',
          slide3Sub: 'Material premium nyaman dipakai harian dengan garansi tukar ukuran.',
          slide3Cta: 'Eksplor Gaya',
          slide3Url: '#fashion',
          slide3Img: Data.ASSET_IMAGES.fashionJacket
        };
      }
    },
    {
      type: 'carousel',
      category: 'layout',
      label: 'Card Carousel',
      desc: 'Carousel geser horizontal untuk galeri/promo',
      defaultSettings: function () {
        return {
          heading: 'Highlight & Kategori Pilihan',
          subheading: 'Geser ke samping untuk melihat penawaran menarik lainnya.',
          card1Badge: 'NEW ARRIVAL',
          card1Title: 'Skincare Brightening',
          card1Sub: 'Formula lembut teruji klinis',
          card1Img: Data.ASSET_IMAGES.skincareSerum,
          card2Badge: 'FAVORIT',
          card2Title: 'Kopi Susu Gula Aren',
          card2Sub: 'Best seller setiap pagi',
          card2Img: Data.ASSET_IMAGES.artisanCoffee,
          card3Badge: 'TRENDING',
          card3Title: 'Outerwear Koleksi Baru',
          card3Sub: 'Potongan modern & ringan',
          card3Img: Data.ASSET_IMAGES.fashionJacket,
          card4Badge: 'MEMBER VIP',
          card4Title: 'Loyalty Stamp 30 Kotak',
          card4Sub: 'Kumpulkan cap & klaim hadiah',
          card4Img: Data.ASSET_IMAGES.adminAvatar
        };
      }
    },
    {
      type: 'split',
      category: 'layout',
      label: 'Image + Text Split',
      desc: 'Konten 2 kolom gambar dan teks',
      defaultSettings: function () {
        return {
          eyebrow: 'CERITA KAMI',
          heading: 'Kualitas Terbaik untuk Setiap Pelanggan',
          body: '<p>Gabungkan narasi visual dengan foto produk asli agar halaman terlihat profesional seperti builder WordPress Elementor.</p>',
          image: Data.ASSET_IMAGES.artisanCoffee,
          imageSide: 'left',
          ctaText: 'Pelajari Selengkapnya',
          ctaUrl: '/about'
        };
      }
    },
    {
      type: 'product_grid',
      category: 'ecommerce',
      label: 'List / Grid Produk',
      desc: 'Best Seller, Promo, Stok, Custom Select',
      defaultSettings: function () {
        return {
          heading: 'Katalog Produk Pilihan',
          subheading: 'Produk langsung terhubung dengan data inventori toko Anda.',
          sourceMode: 'bestseller',
          categoryFilter: 'All',
          selectedProductIds: [],
          layout: 'grid-3',
          maxItems: '6',
          badgeText: 'BEST SELLER',
          ctaText: 'Beli Sekarang',
          trackEvent: 'AddToCart'
        };
      }
    },
    {
      type: 'product',
      category: 'ecommerce',
      label: 'Produk Spotlight',
      desc: 'Sorotan 1 produk unggulan / custom promo',
      defaultSettings: function () {
        return {
          linkedProductId: '',
          badge: 'REKOMENDASI',
          title: 'Paket Bundling Signature',
          price: 'Rp 199.000',
          description: 'Dapatkan kombinasi produk favorit lengkap dengan bonus stamp loyalty ganda.',
          image: Data.ASSET_IMAGES.fashionJacket,
          buttonText: 'Beli Paket Ini',
          trackEvent: 'InitiateCheckout'
        };
      }
    },
    {
      type: 'richtext',
      category: 'content',
      label: 'Rich Text Block',
      desc: 'Artikel, syarat ketentuan, paragraf WYSIWYG',
      defaultSettings: function () {
        return {
          heading: 'Judul Bagian Konten',
          html: '<p>Tulis paragraf informasi lengkap menggunakan <b>Rich Text Editor</b>. Anda dapat menambahkan daftar poin, kutipan, serta tautan penting.</p><ul><li>Informasi poin pertama</li><li>Informasi poin kedua</li></ul>'
        };
      }
    },
    {
      type: 'features',
      category: 'content',
      label: '3-Col Feature Grid',
      desc: '3 kartu keunggulan sejajar',
      defaultSettings: function () {
        return {
          heading: 'Mengapa Memilih Layanan Kami',
          subheading: 'Tiga keunggulan utama yang langsung dirasakan oleh member dan pelanggan.',
          item1Title: 'Pengiriman Cepat',
          item1Desc: 'Pesanan diproses di hari yang sama dengan pelacakan resi otomatis.',
          item2Title: 'Loyalty Stamp 30 Kotak',
          item2Desc: 'Setiap order memberi stempel bertanggal dan hadiah gratis di kasir.',
          item3Title: 'Pembayaran Lengkap',
          item3Desc: 'Mendukung QRIS, Transfer Bank, E-Wallet, dan pembayaran di toko.'
        };
      }
    },
    {
      type: 'testimonial',
      category: 'content',
      label: 'Testimoni Pelanggan',
      desc: 'Bukti sosial & ulasan bintang 5',
      defaultSettings: function () {
        return {
          heading: 'Apa Kata Pelanggan Kami',
          t1Name: 'Dian Sastro',
          t1Role: 'Member Platinum',
          t1Quote: 'Kualitas produk sangat konsisten, pengiriman cepat dan poin loyalty selalu terhitung rapi.',
          t2Name: 'Budi Santoso',
          t2Role: 'Member Gold',
          t2Quote: 'Suka sekali dengan promo stamp kalender, sudah 2 kali klaim es kopi gratis di kasir!',
          t3Name: 'Rina Wijaya',
          t3Role: 'Pelanggan Baru',
          t3Quote: 'Proses checkout QRIS instan dan admin sangat responsif membantu pemesanan.'
        };
      }
    },
    {
      type: 'faq',
      category: 'content',
      label: 'FAQ / Accordion',
      desc: 'Tanya jawab interaktif bisa buka/tutup',
      defaultSettings: function () {
        return {
          heading: 'Pertanyaan yang Sering Diajukan',
          q1: 'Bagaimana cara klaim hadiah loyalty stamp?',
          a1: 'Tunjukkan kartu member atau sebutkan nomor HP Anda saat transaksi di kasir POS.',
          q2: 'Apakah pesanan bisa dikirim ke luar kota?',
          a2: 'Ya, kami melayani pengiriman ke seluruh Indonesia setiap hari kerja.',
          q3: 'Berapa lama garansi penukaran produk?',
          a3: 'Pelanggan mendapatkan garansi retur maksimal 7 hari sejak barang diterima.'
        };
      }
    },
    {
      type: 'cta',
      category: 'content',
      label: 'Call To Action',
      desc: 'Banner ajakan konversi + event klik',
      defaultSettings: function () {
        return {
          heading: 'Tertarik Bergabung Jadi Member VIP?',
          subheading: 'Hubungi tim kami atau lakukan transaksi pertama Anda hari ini.',
          buttonText: 'Daftar Sekarang',
          buttonUrl: '/contact',
          trackEvent: 'Lead',
          theme: 'brand'
        };
      }
    },
    {
      type: 'newsletter_form',
      category: 'content',
      label: 'Form Lead & Kontak',
      desc: 'Form input nama/WA/email + event tracking',
      defaultSettings: function () {
        return {
          heading: 'Dapatkan Info Promo & Voucher Member',
          subheading: 'Masukkan nama, email, dan WhatsApp Anda untuk menerima kode voucher spesial.',
          buttonText: 'Kirim & Klaim Voucher',
          successMessage: 'Terima kasih! Data Anda telah terkirim dan tim kami akan segera menghubungi Anda.',
          trackEvent: 'Lead'
        };
      }
    },
    {
      type: 'custom_html',
      category: 'dev',
      label: 'Custom HTML / CSS / JS',
      desc: 'Embed peta, widget pihak ke-3, kode bebas',
      defaultSettings: function () {
        return {
          label: 'Blok Custom HTML / Embed',
          htmlCode: '<div style="padding:20px;border-radius:14px;border:1px dashed #6366f1;text-align:center;">\n  <h4 style="margin:0 0 6px;font-weight:700;">Area Custom HTML Widget</h4>\n  <p style="margin:0;font-size:13px;opacity:.8;">Anda dapat menempelkan iframe Google Maps, YouTube, tabel HTML, atau banner custom di sini.</p>\n</div>',
          cssCode: '/* Optional Custom CSS untuk blok ini */\n',
          jsCode: '// Optional JavaScript saat halaman frontend dimuat\n'
        };
      }
    },
    {
      type: 'pixel_event',
      category: 'dev',
      label: 'Pixel & Event Tracker',
      desc: 'Meta Pixel, GA4, TikTok Pixel & Event Klik',
      defaultSettings: function () {
        return {
          title: 'Konversi & Analytics Tracker',
          metaPixelId: '123456789012345',
          ga4Id: 'G-XXXXXXXXXX',
          tiktokPixelId: '',
          pageEvent: 'ViewContent',
          eventValue: '150000',
          currency: 'IDR',
          clickSelector: '.acms-btn, [data-acms-event]',
          clickEventName: 'InitiateCheckout'
        };
      }
    }
  ];

  var cmsFilterStatus = 'All';
  var cmsWidgetSearchQuery = '';
  var cmsBuilderState = {
    page: null,
    selectedSectionId: null,
    device: 'desktop',
    activeSideTab: 'widgets',
    dragSource: null, // 'widget' | 'section'
    dragWidgetType: null,
    dragIndex: null,
    sliderIndexMap: {}
  };

  function getWidgetMeta(type) {
    return CMS_WIDGET_DEFINITIONS.find(function (w) { return w.type === type; }) || CMS_WIDGET_DEFINITIONS[0];
  }

  function resolveProductsForGridSection(s) {
    var products = Store.getState().products || [];
    var mode = s.sourceMode || 'bestseller';
    var maxItems = Math.max(1, Number(s.maxItems) || 6);
    var list = products.slice();

    if (mode === 'custom') {
      var ids = Array.isArray(s.selectedProductIds) ? s.selectedProductIds : [];
      var picked = products.filter(function (p) { return ids.indexOf(p.id) !== -1; });
      list = picked.length > 0 ? picked : products.slice(0, maxItems);
    } else if (mode === 'bestseller') {
      list.sort(function (a, b) { return (b.soldCount || 0) - (a.soldCount || 0); });
    } else if (mode === 'promo') {
      list.sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
    } else if (mode === 'instock') {
      list = list.filter(function (p) { return p.stock > 0; });
    } else if (mode === 'category' && s.categoryFilter && s.categoryFilter !== 'All') {
      list = list.filter(function (p) { return p.category === s.categoryFilter; });
    }
    return list.slice(0, maxItems);
  }

  function renderCmsSectionMarkup(sec, opts) {
    opts = opts || {};
    var s = (sec && sec.settings) || {};
    var type = sec.type;
    var symbol = Store.getState().currentClient.currencySymbol || 'Rp';

    if (type === 'hero') {
      var isBrand = s.theme === 'brand';
      var isDark = s.theme === 'dark';
      var bgCls = isBrand
        ? 'bg-primary text-white'
        : isDark
          ? 'bg-slate-900 text-white'
          : 'bg-surface-subtle text-text';
      var subCls = (isBrand || isDark) ? 'text-white/80' : 'text-muted';
      var btnCls = (isBrand || isDark)
        ? 'bg-white text-slate-900 hover:bg-slate-100'
        : 'bg-primary text-white hover:opacity-90';
      var isCenter = s.align === 'center';

      return (
        '<section class="p-6 md:p-10 ' + bgCls + '">' +
          '<div class="max-w-5xl mx-auto ' + (isCenter ? 'text-center space-y-5' : 'grid grid-cols-1 md:grid-cols-12 gap-6 items-center') + '">' +
            '<div class="' + (isCenter ? 'max-w-2xl mx-auto space-y-3' : 'md:col-span-7 space-y-3') + '">' +
              (s.eyebrow ? '<div class="text-[11px] font-bold uppercase tracking-widest opacity-85">' + U.escapeHtml(s.eyebrow) + '</div>' : '') +
              '<h2 class="text-2xl md:text-3xl font-extrabold leading-tight">' + U.escapeHtml(s.heading || 'Hero Heading') + '</h2>' +
              '<p class="text-xs md:text-sm leading-relaxed ' + subCls + '">' + U.escapeHtml(s.subheading || '') + '</p>' +
              (s.ctaText ? '<div class="pt-1"><span class="inline-flex items-center px-4 py-2 rounded-lg text-xs font-bold shadow-sm ' + btnCls + '">' + U.escapeHtml(s.ctaText) + '</span></div>' : '') +
            '</div>' +
            '<div class="' + (isCenter ? 'max-w-md mx-auto' : 'md:col-span-5') + '">' +
              '<img src="' + U.escapeHtml(s.image || Data.ASSET_IMAGES.skincareSerum) + '" alt="Hero" class="w-full h-48 md:h-56 object-cover rounded-2xl border border-white/20 shadow-lg" referrerPolicy="no-referrer" />' +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'slider') {
      var slides = [
        { title: s.slide1Title, sub: s.slide1Sub, cta: s.slide1Cta, url: s.slide1Url, img: s.slide1Img || Data.ASSET_IMAGES.skincareSerum },
        { title: s.slide2Title, sub: s.slide2Sub, cta: s.slide2Cta, url: s.slide2Url, img: s.slide2Img || Data.ASSET_IMAGES.artisanCoffee },
        { title: s.slide3Title, sub: s.slide3Sub, cta: s.slide3Cta, url: s.slide3Url, img: s.slide3Img || Data.ASSET_IMAGES.fashionJacket }
      ].filter(function (sl) { return sl.title || sl.img; });
      if (slides.length === 0) slides = [{ title: 'Slide 1', sub: 'Tambahkan konten slide', cta: 'Lihat', img: Data.ASSET_IMAGES.skincareSerum }];
      var curIdx = Number(cmsBuilderState.sliderIndexMap[sec.id] || 0) % slides.length;
      var activeSlide = slides[curIdx];
      var hPx = Math.max(220, Number(s.height) || 320);

      return (
        '<section class="relative w-full overflow-hidden bg-slate-900 text-white" style="height:' + hPx + 'px;">' +
          '<img src="' + U.escapeHtml(activeSlide.img) + '" alt="Slide" class="absolute inset-0 w-full h-full object-cover opacity-60" referrerPolicy="no-referrer" />' +
          '<div class="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-transparent"></div>' +
          '<div class="relative z-10 h-full max-w-5xl mx-auto px-6 md:px-10 flex flex-col justify-center space-y-2.5">' +
            '<span class="inline-flex w-fit px-2 py-0.5 rounded bg-primary text-white text-[10px] font-bold">SLIDE ' + (curIdx + 1) + ' / ' + slides.length + '</span>' +
            '<h2 class="text-xl md:text-3xl font-extrabold max-w-xl leading-tight">' + U.escapeHtml(activeSlide.title || '') + '</h2>' +
            '<p class="text-xs md:text-sm text-white/85 max-w-lg">' + U.escapeHtml(activeSlide.sub || '') + '</p>' +
            (activeSlide.cta ? '<div class="pt-1"><span class="inline-flex items-center px-4 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold shadow">' + U.escapeHtml(activeSlide.cta) + '</span></div>' : '') +
          '</div>' +
          '<button type="button" class="cms-slider-nav-btn absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center text-sm" data-sec-id="' + sec.id + '" data-dir="-1">&lsaquo;</button>' +
          '<button type="button" class="cms-slider-nav-btn absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center text-sm" data-sec-id="' + sec.id + '" data-dir="1">&rsaquo;</button>' +
          '<div class="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">' +
            slides.map(function (_, idx) {
              return '<button type="button" class="cms-slider-dot-btn w-2.5 h-2.5 rounded-full transition-all ' + (idx === curIdx ? 'bg-white scale-110' : 'bg-white/40') + '" data-sec-id="' + sec.id + '" data-slide="' + idx + '"></button>';
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'carousel') {
      var cards = [
        { b: s.card1Badge, t: s.card1Title, sub: s.card1Sub, img: s.card1Img || Data.ASSET_IMAGES.skincareSerum },
        { b: s.card2Badge, t: s.card2Title, sub: s.card2Sub, img: s.card2Img || Data.ASSET_IMAGES.artisanCoffee },
        { b: s.card3Badge, t: s.card3Title, sub: s.card3Sub, img: s.card3Img || Data.ASSET_IMAGES.fashionJacket },
        { b: s.card4Badge, t: s.card4Title, sub: s.card4Sub, img: s.card4Img || Data.ASSET_IMAGES.adminAvatar }
      ];
      return (
        '<section class="p-6 md:p-8 bg-surface">' +
          '<div class="max-w-5xl mx-auto space-y-4">' +
            '<div class="flex items-end justify-between gap-4">' +
              '<div>' +
                '<h3 class="text-lg font-bold text-text">' + U.escapeHtml(s.heading || 'Card Carousel') + '</h3>' +
                '<p class="text-xs text-muted">' + U.escapeHtml(s.subheading || '') + '</p>' +
              '</div>' +
              '<span class="text-[11px] font-semibold text-primary">4 Item Carousel &rarr;</span>' +
            '</div>' +
            '<div class="flex gap-3 overflow-x-auto pb-2 snap-x">' +
              cards.map(function (c) {
                return (
                  '<div class="min-w-[210px] w-[210px] shrink-0 snap-start rounded-xl border border-border bg-surface-subtle overflow-hidden shadow-xs">' +
                    '<div class="relative h-28 w-full overflow-hidden bg-surface">' +
                      '<img src="' + U.escapeHtml(c.img) + '" alt="' + U.escapeHtml(c.t) + '" class="w-full h-full object-cover" referrerPolicy="no-referrer" />' +
                      (c.b ? '<span class="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-bold">' + U.escapeHtml(c.b) + '</span>' : '') +
                    '</div>' +
                    '<div class="p-3 space-y-0.5">' +
                      '<div class="font-bold text-xs text-text truncate">' + U.escapeHtml(c.t || '') + '</div>' +
                      '<div class="text-[11px] text-muted truncate">' + U.escapeHtml(c.sub || '') + '</div>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'product_grid') {
      var prodList = resolveProductsForGridSection(s);
      var layout = s.layout || 'grid-3';
      var badgeLbl = s.badgeText || (s.sourceMode === 'bestseller' ? 'BEST SELLER' : s.sourceMode === 'promo' ? 'PROMO' : '');
      var gridCls = layout === 'grid-4'
        ? 'grid grid-cols-2 md:grid-cols-4 gap-3.5'
        : layout === 'grid-2'
          ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
          : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4';

      var itemsMarkup = layout === 'list'
        ? '<div class="space-y-2.5">' + prodList.map(function (pr) {
            return (
              '<div class="p-3 rounded-xl border border-border bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
                '<div class="flex items-center gap-3 min-w-0">' +
                  '<img src="' + U.escapeHtml(pr.image || Data.ASSET_IMAGES.skincareSerum) + '" alt="' + U.escapeHtml(pr.name) + '" class="w-16 h-16 rounded-xl object-cover border border-border shrink-0" referrerPolicy="no-referrer" />' +
                  '<div class="min-w-0">' +
                    '<div class="flex items-center gap-1.5 flex-wrap">' +
                      (badgeLbl ? '<span class="badge badge-primary text-[9px]">' + U.escapeHtml(badgeLbl) + '</span>' : '') +
                      '<span class="text-[10px] text-muted">' + U.escapeHtml(pr.category) + '</span>' +
                    '</div>' +
                    '<div class="font-bold text-xs text-text truncate mt-0.5">' + U.escapeHtml(pr.name) + '</div>' +
                    '<div class="text-[11px] text-muted">Terjual ' + pr.soldCount + ' · Stok ' + pr.stock + '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">' +
                  '<div class="font-extrabold text-sm text-primary tabular-nums">' + U.formatCurrency(pr.price, symbol) + '</div>' +
                  '<span class="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold">' + U.escapeHtml(s.ctaText || 'Beli') + '</span>' +
                '</div>' +
              '</div>'
            );
          }).join('') + '</div>'
        : '<div class="' + gridCls + '">' + prodList.map(function (pr) {
            return (
              '<div class="rounded-xl border border-border bg-surface-subtle overflow-hidden flex flex-col justify-between shadow-xs">' +
                '<div>' +
                  '<div class="relative w-full h-36 bg-surface overflow-hidden border-b border-border">' +
                    '<img src="' + U.escapeHtml(pr.image || Data.ASSET_IMAGES.skincareSerum) + '" alt="' + U.escapeHtml(pr.name) + '" class="w-full h-full object-cover" referrerPolicy="no-referrer" />' +
                    (badgeLbl ? '<span class="absolute top-2 left-2 px-2 py-0.5 rounded bg-primary text-white text-[9px] font-bold shadow">' + U.escapeHtml(badgeLbl) + '</span>' : '') +
                  '</div>' +
                  '<div class="p-3 space-y-1">' +
                    '<div class="text-[10px] text-muted uppercase tracking-wider">' + U.escapeHtml(pr.category) + '</div>' +
                    '<div class="font-bold text-xs text-text line-clamp-2">' + U.escapeHtml(pr.name) + '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="px-3 pb-3 pt-2 border-t border-border/60 flex items-center justify-between gap-2">' +
                  '<div class="font-extrabold text-xs text-primary tabular-nums">' + U.formatCurrency(pr.price, symbol) + '</div>' +
                  '<span class="px-2.5 py-1 rounded-md bg-primary text-white text-[10px] font-bold">' + U.escapeHtml(s.ctaText || 'Beli') + '</span>' +
                '</div>' +
              '</div>'
            );
          }).join('') + '</div>';

      return (
        '<section class="p-6 md:p-8 bg-surface">' +
          '<div class="max-w-5xl mx-auto space-y-4">' +
            '<div class="flex flex-wrap items-end justify-between gap-2">' +
              '<div>' +
                '<h3 class="text-lg font-bold text-text">' + U.escapeHtml(s.heading || 'Katalog Produk') + '</h3>' +
                '<p class="text-xs text-muted">' + U.escapeHtml(s.subheading || '') + '</p>' +
              '</div>' +
              '<span class="badge badge-neutral">' + U.escapeHtml((s.sourceMode || 'bestseller').toUpperCase()) + ' · ' + prodList.length + ' produk</span>' +
            '</div>' +
            itemsMarkup +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'richtext') {
      return (
        '<section class="p-6 md:p-8 bg-surface text-text">' +
          '<div class="max-w-3xl mx-auto space-y-3">' +
            (s.heading ? '<h3 class="text-lg md:text-xl font-bold text-text">' + U.escapeHtml(s.heading) + '</h3>' : '') +
            '<div class="rte-editor !p-0 !max-h-none !min-h-0 text-xs md:text-sm leading-relaxed">' + (s.html || '<p>Kosong</p>') + '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'split') {
      var imgRight = s.imageSide === 'right';
      var imgCol = '<div class="' + (imgRight ? 'md:order-2' : 'md:order-1') + '"><img src="' + U.escapeHtml(s.image || Data.ASSET_IMAGES.artisanCoffee) + '" alt="Split" class="w-full h-52 object-cover rounded-2xl border border-border shadow-sm" referrerPolicy="no-referrer" /></div>';
      var txtCol = '<div class="' + (imgRight ? 'md:order-1' : 'md:order-2') + ' space-y-2.5">' +
        (s.eyebrow ? '<div class="text-[11px] font-bold uppercase tracking-wider text-primary">' + U.escapeHtml(s.eyebrow) + '</div>' : '') +
        '<h3 class="text-lg md:text-xl font-bold text-text">' + U.escapeHtml(s.heading || 'Split Title') + '</h3>' +
        '<div class="rte-editor !p-0 !max-h-none !min-h-0 text-xs leading-relaxed text-muted">' + (s.body || '') + '</div>' +
        (s.ctaText ? '<div class="pt-1"><span class="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold">' + U.escapeHtml(s.ctaText) + '</span></div>' : '') +
      '</div>';
      return '<section class="p-6 md:p-8 bg-surface"><div class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">' + imgCol + txtCol + '</div></section>';
    }

    if (type === 'features') {
      var items = [
        { num: '01', t: s.item1Title, d: s.item1Desc },
        { num: '02', t: s.item2Title, d: s.item2Desc },
        { num: '03', t: s.item3Title, d: s.item3Desc }
      ];
      return (
        '<section class="p-6 md:p-8 bg-surface-subtle">' +
          '<div class="max-w-5xl mx-auto space-y-5">' +
            '<div class="text-center max-w-2xl mx-auto space-y-1">' +
              '<h3 class="text-lg md:text-xl font-bold text-text">' + U.escapeHtml(s.heading || 'Keunggulan') + '</h3>' +
              '<p class="text-xs text-muted">' + U.escapeHtml(s.subheading || '') + '</p>' +
            '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' +
              items.map(function (it) {
                return (
                  '<div class="p-4 rounded-xl bg-surface border border-border shadow-xs space-y-1.5">' +
                    '<div class="w-7 h-7 rounded-lg bg-primary/10 text-primary font-mono font-bold text-xs flex items-center justify-center">' + it.num + '</div>' +
                    '<div class="font-bold text-xs text-text">' + U.escapeHtml(it.t || '') + '</div>' +
                    '<p class="text-[11px] text-muted leading-relaxed">' + U.escapeHtml(it.d || '') + '</p>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'testimonial') {
      var tCards = [
        { n: s.t1Name, r: s.t1Role, q: s.t1Quote },
        { n: s.t2Name, r: s.t2Role, q: s.t2Quote },
        { n: s.t3Name, r: s.t3Role, q: s.t3Quote }
      ];
      return (
        '<section class="p-6 md:p-8 bg-surface">' +
          '<div class="max-w-5xl mx-auto space-y-4">' +
            '<h3 class="text-lg font-bold text-text text-center">' + U.escapeHtml(s.heading || 'Testimoni') + '</h3>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' +
              tCards.map(function (tc) {
                return (
                  '<div class="p-4 rounded-xl border border-border bg-surface-subtle space-y-2">' +
                    '<div class="text-amber-500 text-xs">★★★★★</div>' +
                    '<p class="text-xs text-text leading-relaxed italic">&ldquo;' + U.escapeHtml(tc.q || '') + '&rdquo;</p>' +
                    '<div class="pt-1 border-t border-border/60">' +
                      '<div class="font-bold text-xs text-text">' + U.escapeHtml(tc.n || '') + '</div>' +
                      '<div class="text-[10px] text-muted">' + U.escapeHtml(tc.r || '') + '</div>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'product') {
      return (
        '<section class="p-6 md:p-8 bg-surface">' +
          '<div class="max-w-3xl mx-auto p-5 rounded-2xl border border-border bg-surface-subtle flex flex-col sm:flex-row items-center gap-5">' +
            '<img src="' + U.escapeHtml(s.image || Data.ASSET_IMAGES.fashionJacket) + '" alt="Product" class="w-full sm:w-44 h-40 object-cover rounded-xl border border-border shrink-0" referrerPolicy="no-referrer" />' +
            '<div class="flex-1 space-y-2">' +
              (s.badge ? '<span class="badge badge-primary">' + U.escapeHtml(s.badge) + '</span>' : '') +
              '<h3 class="text-lg font-bold text-text">' + U.escapeHtml(s.title || 'Produk Pilihan') + '</h3>' +
              '<div class="text-base font-extrabold text-primary tabular-nums">' + U.escapeHtml(s.price || '') + '</div>' +
              '<p class="text-xs text-muted leading-relaxed">' + U.escapeHtml(s.description || '') + '</p>' +
              (s.buttonText ? '<div class="pt-1"><span class="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold">' + U.escapeHtml(s.buttonText) + '</span></div>' : '') +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'cta') {
      var darkCta = s.theme === 'dark';
      return (
        '<section class="p-6 md:p-8 ' + (darkCta ? 'bg-slate-900 text-white' : 'bg-primary text-white') + '">' +
          '<div class="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">' +
            '<div class="space-y-1">' +
              '<h3 class="text-lg md:text-xl font-bold">' + U.escapeHtml(s.heading || 'Siap Memulai?') + '</h3>' +
              '<p class="text-xs text-white/80">' + U.escapeHtml(s.subheading || '') + '</p>' +
            '</div>' +
            '<span class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold shrink-0 shadow-sm">' + U.escapeHtml(s.buttonText || 'Klik Di Sini') + '</span>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'newsletter_form') {
      return (
        '<section class="p-6 md:p-8 bg-surface-subtle">' +
          '<div class="max-w-xl mx-auto p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-3">' +
            '<div class="text-center space-y-1">' +
              '<h3 class="text-base font-bold text-text">' + U.escapeHtml(s.heading || 'Hubungi Kami') + '</h3>' +
              '<p class="text-xs text-muted">' + U.escapeHtml(s.subheading || '') + '</p>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
              '<input type="text" class="form-input text-xs" placeholder="Nama Lengkap" disabled />' +
              '<input type="text" class="form-input text-xs" placeholder="No. WhatsApp / Email" disabled />' +
            '</div>' +
            '<div class="flex items-center justify-between gap-2 pt-1">' +
              '<span class="text-[10px] font-mono text-muted">Event: ' + U.escapeHtml(s.trackEvent || 'Lead') + '</span>' +
              '<span class="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold">' + U.escapeHtml(s.buttonText || 'Kirim') + '</span>' +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'faq') {
      var faqs = [
        { q: s.q1, a: s.a1 },
        { q: s.q2, a: s.a2 },
        { q: s.q3, a: s.a3 }
      ].filter(function (f) { return f.q; });
      return (
        '<section class="p-6 md:p-8 bg-surface-subtle">' +
          '<div class="max-w-3xl mx-auto space-y-3">' +
            '<h3 class="text-lg font-bold text-text text-center">' + U.escapeHtml(s.heading || 'FAQ') + '</h3>' +
            faqs.map(function (f) {
              return (
                '<div class="p-4 rounded-xl bg-surface border border-border space-y-1">' +
                  '<div class="font-bold text-xs text-text flex items-center justify-between"><span>' + U.escapeHtml(f.q) + '</span><span class="text-primary">+</span></div>' +
                  '<p class="text-xs text-muted leading-relaxed">' + U.escapeHtml(f.a || '') + '</p>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'custom_html') {
      return (
        '<section class="p-6 md:p-8 bg-surface">' +
          '<div class="max-w-5xl mx-auto space-y-2">' +
            '<div class="flex items-center justify-between text-[10px] text-muted font-mono">' +
              '<span>&lt;/&gt; ' + U.escapeHtml(s.label || 'Custom HTML Block') + '</span>' +
              '<span>' + (s.cssCode && s.cssCode.trim() ? '+ Custom CSS ' : '') + (s.jsCode && s.jsCode.trim() ? '+ Custom JS' : '') + '</span>' +
            '</div>' +
            (s.cssCode && s.cssCode.trim() ? '<style>' + s.cssCode + '</style>' : '') +
            '<div class="rounded-xl overflow-hidden">' + (s.htmlCode || '') + '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (type === 'pixel_event') {
      return (
        '<section class="p-4 md:p-6 bg-slate-900 text-slate-100">' +
          '<div class="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">' +
            '<div class="space-y-1">' +
              '<div class="flex items-center gap-2">' +
                '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">PIXEL &amp; EVENT ACTIVE</span>' +
                '<span class="font-bold">' + U.escapeHtml(s.title || 'Analytics Tracker') + '</span>' +
              '</div>' +
              '<div class="text-[11px] text-slate-400 font-mono">' +
                (s.metaPixelId ? 'Meta: ' + U.escapeHtml(s.metaPixelId) + ' · ' : '') +
                (s.ga4Id ? 'GA4: ' + U.escapeHtml(s.ga4Id) + ' · ' : '') +
                (s.tiktokPixelId ? 'TikTok: ' + U.escapeHtml(s.tiktokPixelId) : '') +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2 text-[10px] font-mono">' +
              '<span class="px-2 py-1 rounded bg-slate-800 border border-slate-700">PageView: ' + U.escapeHtml(s.pageEvent || 'ViewContent') + '</span>' +
              '<span class="px-2 py-1 rounded bg-slate-800 border border-slate-700">Click (' + U.escapeHtml(s.clickSelector || '.acms-btn') + '): ' + U.escapeHtml(s.clickEventName || 'Lead') + '</span>' +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    return '<section class="p-6 text-xs text-muted">Unknown Widget Type</section>';
  }

  /* ========================================================================
     STANDALONE FRONTEND ASSETS GENERATOR (CSS, JS & HTML EXPORT)
     ======================================================================== */
  function generateStandaloneFrontendCss(client) {
    var primary = (client && client.primaryColor) || '#4f46e5';
    var secondary = (client && client.secondaryColor) || '#0ea5e9';
    return [
      '/* ==========================================================================',
      '   aura-cms-frontend.css — Scoped Standalone Frontend Stylesheet (AuraMaster CMS)',
      '   Semua selector dikunci ke .aura-cms-root / [data-aura-cms-root] agar',
      '   TIDAK bentrok dengan CSS bawaan website frontend Anda (Bootstrap/Tailwind/Custom).',
      '   ========================================================================== */',
      '.aura-cms-root,',
      '[data-aura-cms-root] {',
      '  --acms-primary: ' + primary + ';',
      '  --acms-secondary: ' + secondary + ';',
      '  --acms-bg: #ffffff;',
      '  --acms-surface: #f8fafc;',
      '  --acms-text: #0f172a;',
      '  --acms-muted: #64748b;',
      '  --acms-border: #e2e8f0;',
      '  --acms-radius: 14px;',
      '  --acms-font: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;',
      '  font-family: var(--acms-font);',
      '  color: var(--acms-text);',
      '  line-height: 1.6;',
      '  box-sizing: border-box;',
      '  isolation: isolate;',
      '}',
      '.aura-cms-root *,',
      '.aura-cms-root *::before,',
      '.aura-cms-root *::after,',
      '[data-aura-cms-root] *,',
      '[data-aura-cms-root] *::before,',
      '[data-aura-cms-root] *::after {',
      '  box-sizing: border-box;',
      '}',
      '.aura-cms-root.acms-page { background: var(--acms-bg); }',
      '.aura-cms-root h1, .aura-cms-root h2, .aura-cms-root h3, .aura-cms-root h4 { margin: 0 0 8px; line-height: 1.25; font-weight: 700; color: inherit; }',
      '.aura-cms-root p { margin: 0 0 12px; }',
      '.aura-cms-root .acms-container { max-width: 1120px; margin: 0 auto; padding: 0 20px; }',
      '.aura-cms-root .acms-section { padding: 48px 0; }',
      '.aura-cms-root .acms-btn { appearance: none; display: inline-flex; align-items: center; justify-content: center; padding: 11px 22px; border-radius: 10px; font-family: inherit; font-weight: 700; font-size: 14px; line-height: 1.3; text-decoration: none; border: none; cursor: pointer; background: var(--acms-primary); color: #fff; transition: opacity .2s ease, transform .15s ease; }',
      '.aura-cms-root .acms-btn:hover { opacity: .92; transform: translateY(-1px); color: #fff; text-decoration: none; }',
      '.aura-cms-root .acms-btn-light { background: #ffffff; color: #0f172a; }',
      '.aura-cms-root .acms-btn-light:hover { color: #0f172a; }',
      '',
      '/* Hero & Split */',
      '.aura-cms-root .acms-hero { padding: 56px 0; }',
      '.aura-cms-root .acms-hero--brand { background: var(--acms-primary); color: #fff; }',
      '.aura-cms-root .acms-hero--dark { background: #0f172a; color: #fff; }',
      '.aura-cms-root .acms-hero--light { background: var(--acms-surface); color: var(--acms-text); }',
      '.aura-cms-root .acms-grid-2 { display: grid; grid-template-columns: 1fr; gap: 32px; align-items: center; }',
      '.aura-cms-root .acms-grid-3 { display: grid; grid-template-columns: 1fr; gap: 20px; }',
      '.aura-cms-root .acms-grid-4 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }',
      '@media (min-width: 768px) {',
      '  .aura-cms-root .acms-grid-2 { grid-template-columns: repeat(2, 1fr); }',
      '  .aura-cms-root .acms-grid-3 { grid-template-columns: repeat(3, 1fr); }',
      '  .aura-cms-root .acms-grid-4 { grid-template-columns: repeat(4, 1fr); }',
      '}',
      '.aura-cms-root .acms-img { width: 100%; max-width: 100%; height: auto; border-radius: var(--acms-radius); object-fit: cover; display: block; }',
      '',
      '/* Slider */',
      '.aura-cms-root .acms-slider { position: relative; overflow: hidden; background: #0f172a; color: #fff; }',
      '.aura-cms-root .acms-slide { display: none; position: relative; min-height: 340px; align-items: center; }',
      '.aura-cms-root .acms-slide.is-active { display: flex; }',
      '.aura-cms-root .acms-slide-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .55; }',
      '.aura-cms-root .acms-slide-body { position: relative; z-index: 2; padding: 48px 20px; max-width: 640px; }',
      '.aura-cms-root .acms-slider-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 5; width: 38px; height: 38px; border-radius: 50%; border: none; background: rgba(0,0,0,.45); color: #fff; font-size: 20px; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; }',
      '.aura-cms-root .acms-slider-prev { left: 14px; } .aura-cms-root .acms-slider-next { right: 14px; }',
      '.aura-cms-root .acms-slider-dots { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; z-index: 5; }',
      '.aura-cms-root .acms-slider-dot { width: 10px; height: 10px; padding: 0; border-radius: 50%; border: none; background: rgba(255,255,255,.45); cursor: pointer; }',
      '.aura-cms-root .acms-slider-dot.is-active { background: #ffffff; transform: scale(1.15); }',
      '',
      '/* Carousel & Cards */',
      '.aura-cms-root .acms-carousel-track { display: flex; gap: 16px; overflow-x: auto; scroll-behavior: smooth; padding-bottom: 10px; }',
      '.aura-cms-root .acms-card { border: 1px solid var(--acms-border); border-radius: var(--acms-radius); background: #fff; color: var(--acms-text); overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }',
      '.aura-cms-root .acms-carousel-card { min-width: 240px; max-width: 260px; flex-shrink: 0; }',
      '.aura-cms-root .acms-card-body { padding: 16px; }',
      '.aura-cms-root .acms-price { font-weight: 800; font-size: 16px; color: var(--acms-primary); }',
      '.aura-cms-root .acms-badge { display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; background: var(--acms-primary); color: #fff; }',
      '',
      '/* FAQ & Lead Form */',
      '.aura-cms-root .acms-faq-item { border: 1px solid var(--acms-border); border-radius: 12px; background: #fff; color: var(--acms-text); margin-bottom: 10px; overflow: hidden; }',
      '.aura-cms-root .acms-faq-q { width: 100%; text-align: left; padding: 15px 18px; font-family: inherit; font-weight: 700; font-size: 14px; color: inherit; background: transparent; border: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }',
      '.aura-cms-root .acms-faq-a { display: none; padding: 0 18px 16px; font-size: 14px; color: var(--acms-muted); }',
      '.aura-cms-root .acms-faq-item.is-open .acms-faq-a { display: block; }',
      '.aura-cms-root .acms-input { width: 100%; padding: 10px 14px; border: 1px solid var(--acms-border); border-radius: 10px; font-family: inherit; font-size: 14px; color: var(--acms-text); background: #fff; }'
    ].join('\n');
  }

  function generateStandaloneFrontendJs() {
    return [
      '/* ==========================================================================',
      '   aura-cms-frontend.js — Scoped Runtime Slider, Carousel, FAQ, Form & Pixel',
      '   Semua selector & event listener dikunci hanya di dalam .aura-cms-root /',
      '   [data-aura-cms-root] agar tidak memengaruhi elemen frontend lainnya.',
      '   ========================================================================== */',
      '(function () {',
      '  "use strict";',
      '',
      '  var ROOT_SELECTOR = ".aura-cms-root, [data-aura-cms-root]";',
      '',
      '  if (!window.AuraFrontendTracker) {',
      '    window.AuraFrontendTracker = {',
      '      track: function (eventName, params) {',
      '        if (!eventName) return;',
      '        var data = params || {};',
      '        if (typeof window.fbq === "function") window.fbq("track", eventName, data);',
      '        if (typeof window.gtag === "function") window.gtag("event", eventName, data);',
      '        if (window.ttq && typeof window.ttq.track === "function") window.ttq.track(eventName, data);',
      '        window.dataLayer = window.dataLayer || [];',
      '        window.dataLayer.push(Object.assign({ event: eventName }, data));',
      '      }',
      '    };',
      '  }',
      '',
      '  function initSliders(root) {',
      '    root.querySelectorAll("[data-acms-slider]").forEach(function (slider) {',
      '      if (slider.getAttribute("data-acms-bound") === "1") return;',
      '      slider.setAttribute("data-acms-bound", "1");',
      '      var slides = slider.querySelectorAll(".acms-slide");',
      '      var dots = slider.querySelectorAll(".acms-slider-dot");',
      '      if (!slides.length) return;',
      '      var current = 0;',
      '      var show = function (idx) {',
      '        current = (idx + slides.length) % slides.length;',
      '        slides.forEach(function (el, i) { el.classList.toggle("is-active", i === current); });',
      '        dots.forEach(function (el, i) { el.classList.toggle("is-active", i === current); });',
      '      };',
      '      var prev = slider.querySelector(".acms-slider-prev");',
      '      var next = slider.querySelector(".acms-slider-next");',
      '      if (prev) prev.addEventListener("click", function () { show(current - 1); });',
      '      if (next) next.addEventListener("click", function () { show(current + 1); });',
      '      dots.forEach(function (dot, i) { dot.addEventListener("click", function () { show(i); }); });',
      '      if (slider.getAttribute("data-autoplay") === "true") {',
      '        var timer = setInterval(function () {',
      '          if (!document.body.contains(slider)) { clearInterval(timer); return; }',
      '          show(current + 1);',
      '        }, 5000);',
      '      }',
      '    });',
      '  }',
      '',
      '  function initAccordions(root) {',
      '    root.querySelectorAll(".acms-faq-q").forEach(function (btn) {',
      '      if (btn.getAttribute("data-acms-bound") === "1") return;',
      '      btn.setAttribute("data-acms-bound", "1");',
      '      btn.addEventListener("click", function () {',
      '        var item = btn.closest(".acms-faq-item");',
      '        if (item && root.contains(item)) item.classList.toggle("is-open");',
      '      });',
      '    });',
      '  }',
      '',
      '  function initTrackingAndForms(root) {',
      '    root.querySelectorAll("[data-acms-pixel]").forEach(function (el) {',
      '      if (el.getAttribute("data-acms-bound") === "1") return;',
      '      el.setAttribute("data-acms-bound", "1");',
      '      var ev = el.getAttribute("data-page-event") || "ViewContent";',
      '      var val = Number(el.getAttribute("data-event-value") || 0);',
      '      var cur = el.getAttribute("data-currency") || "IDR";',
      '      window.AuraFrontendTracker.track(ev, { value: val, currency: cur });',
      '    });',
      '    if (root.getAttribute("data-acms-click-bound") !== "1") {',
      '      root.setAttribute("data-acms-click-bound", "1");',
      '      root.addEventListener("click", function (e) {',
      '        var target = e.target.closest("[data-acms-event]");',
      '        if (target && root.contains(target)) {',
      '          window.AuraFrontendTracker.track(target.getAttribute("data-acms-event"), {',
      '            label: target.textContent.trim()',
      '          });',
      '        }',
      '      });',
      '    }',
      '    root.querySelectorAll("[data-acms-form]").forEach(function (form) {',
      '      if (form.getAttribute("data-acms-bound") === "1") return;',
      '      form.setAttribute("data-acms-bound", "1");',
      '      form.addEventListener("submit", function (e) {',
      '        e.preventDefault();',
      '        var evName = form.getAttribute("data-event") || "Lead";',
      '        window.AuraFrontendTracker.track(evName, { form: true });',
      '        var msg = form.querySelector(".acms-form-success");',
      '        if (msg) msg.style.display = "block";',
      '        form.reset();',
      '      });',
      '    });',
      '  }',
      '',
      '  function initRoot(root) {',
      '    if (!root || typeof root.querySelectorAll !== "function") return;',
      '    initSliders(root);',
      '    initAccordions(root);',
      '    initTrackingAndForms(root);',
      '  }',
      '',
      '  function initAll(scopeContainer) {',
      '    if (scopeContainer) {',
      '      if (scopeContainer.matches && scopeContainer.matches(ROOT_SELECTOR)) {',
      '        initRoot(scopeContainer);',
      '        return;',
      '      }',
      '      scopeContainer.querySelectorAll(ROOT_SELECTOR).forEach(initRoot);',
      '      return;',
      '    }',
      '    document.querySelectorAll(ROOT_SELECTOR).forEach(initRoot);',
      '  }',
      '',
      '  window.AuraCmsFrontend = {',
      '    scopeSelector: ROOT_SELECTOR,',
      '    init: initAll',
      '  };',
      '',
      '  if (document.readyState === "loading") {',
      '    document.addEventListener("DOMContentLoaded", function () { initAll(); });',
      '  } else {',
      '    initAll();',
      '  }',
      '})();'
    ].join('\n');
  }

  function buildScopedCmsSectionsHtml(page) {
    if (!page) return '';
    var symbol = Store.getState().currentClient.currencySymbol || 'Rp';
    var sections = Array.isArray(page.sections) ? page.sections : [];

    var bodySections = sections.map(function (sec) {
      var s = sec.settings || {};
      if (sec.type === 'hero') {
        var cls = s.theme === 'dark' ? 'acms-hero--dark' : s.theme === 'light' ? 'acms-hero--light' : 'acms-hero--brand';
        return '<section class="acms-hero ' + cls + '"><div class="acms-container acms-grid-2"><div><small>' + U.escapeHtml(s.eyebrow || '') + '</small><h1>' + U.escapeHtml(s.heading || '') + '</h1><p>' + U.escapeHtml(s.subheading || '') + '</p><a href="' + U.escapeHtml(s.ctaUrl || '#') + '" class="acms-btn acms-btn-light" data-acms-event="' + U.escapeHtml(s.trackEvent || 'ViewContent') + '">' + U.escapeHtml(s.ctaText || 'Beli') + '</a></div><div><img class="acms-img" src="' + U.escapeHtml(s.image || '') + '" alt="Hero"/></div></div></section>';
      }
      if (sec.type === 'slider') {
        var slides = [
          { t: s.slide1Title, sub: s.slide1Sub, cta: s.slide1Cta, url: s.slide1Url, img: s.slide1Img },
          { t: s.slide2Title, sub: s.slide2Sub, cta: s.slide2Cta, url: s.slide2Url, img: s.slide2Img },
          { t: s.slide3Title, sub: s.slide3Sub, cta: s.slide3Cta, url: s.slide3Url, img: s.slide3Img }
        ].filter(function (sl) { return sl.t || sl.img; });
        return '<section class="acms-slider" data-acms-slider data-autoplay="' + (s.autoplay === 'true' ? 'true' : 'false') + '">' +
          slides.map(function (sl, i) {
            return '<div class="acms-slide ' + (i === 0 ? 'is-active' : '') + '"><img class="acms-slide-bg" src="' + U.escapeHtml(sl.img || '') + '" alt=""/><div class="acms-container acms-slide-body"><h2>' + U.escapeHtml(sl.t || '') + '</h2><p>' + U.escapeHtml(sl.sub || '') + '</p><a href="' + U.escapeHtml(sl.url || '#') + '" class="acms-btn acms-btn-light">' + U.escapeHtml(sl.cta || 'Lihat') + '</a></div></div>';
          }).join('') +
          '<button type="button" class="acms-slider-arrow acms-slider-prev">&lsaquo;</button><button type="button" class="acms-slider-arrow acms-slider-next">&rsaquo;</button>' +
          '<div class="acms-slider-dots">' + slides.map(function (_, i) { return '<button type="button" class="acms-slider-dot ' + (i === 0 ? 'is-active' : '') + '"></button>'; }).join('') + '</div></section>';
      }
      if (sec.type === 'carousel') {
        var cards = [
          { b: s.card1Badge, t: s.card1Title, sub: s.card1Sub, img: s.card1Img },
          { b: s.card2Badge, t: s.card2Title, sub: s.card2Sub, img: s.card2Img },
          { b: s.card3Badge, t: s.card3Title, sub: s.card3Sub, img: s.card3Img },
          { b: s.card4Badge, t: s.card4Title, sub: s.card4Sub, img: s.card4Img }
        ];
        return '<section class="acms-section"><div class="acms-container"><h2>' + U.escapeHtml(s.heading || '') + '</h2><p>' + U.escapeHtml(s.subheading || '') + '</p><div class="acms-carousel-track">' +
          cards.map(function (c) { return '<div class="acms-card acms-carousel-card"><img class="acms-img" style="height:150px;border-radius:0;" src="' + U.escapeHtml(c.img || '') + '" alt=""/><div class="acms-card-body"><span class="acms-badge">' + U.escapeHtml(c.b || '') + '</span><h4>' + U.escapeHtml(c.t || '') + '</h4><p>' + U.escapeHtml(c.sub || '') + '</p></div></div>'; }).join('') +
          '</div></div></section>';
      }
      if (sec.type === 'product_grid') {
        var prods = resolveProductsForGridSection(s);
        var gCls = s.layout === 'grid-4' ? 'acms-grid-4' : s.layout === 'grid-2' ? 'acms-grid-2' : 'acms-grid-3';
        return '<section class="acms-section"><div class="acms-container"><h2>' + U.escapeHtml(s.heading || 'Produk') + '</h2><p>' + U.escapeHtml(s.subheading || '') + '</p><div class="' + gCls + '">' +
          prods.map(function (p) {
            return '<div class="acms-card"><img class="acms-img" style="height:180px;border-radius:0;" src="' + U.escapeHtml(p.image || '') + '" alt="' + U.escapeHtml(p.name) + '"/><div class="acms-card-body"><h4>' + U.escapeHtml(p.name) + '</h4><div class="acms-price">' + U.formatCurrency(p.price, symbol) + '</div><button type="button" class="acms-btn" style="margin-top:10px;width:100%;" data-acms-event="' + U.escapeHtml(s.trackEvent || 'AddToCart') + '">' + U.escapeHtml(s.ctaText || 'Beli') + '</button></div></div>';
          }).join('') +
          '</div></div></section>';
      }
      if (sec.type === 'split') {
        return '<section class="acms-section"><div class="acms-container acms-grid-2"><div><img class="acms-img" src="' + U.escapeHtml(s.image || '') + '" alt="Split"/></div><div><small style="color:var(--acms-primary);font-weight:700;">' + U.escapeHtml(s.eyebrow || '') + '</small><h2>' + U.escapeHtml(s.heading || '') + '</h2><div>' + (s.body || '') + '</div>' + (s.ctaText ? '<a href="' + U.escapeHtml(s.ctaUrl || '#') + '" class="acms-btn" style="margin-top:12px;">' + U.escapeHtml(s.ctaText) + '</a>' : '') + '</div></div></section>';
      }
      if (sec.type === 'features') {
        var fItems = [{ n: '01', t: s.item1Title, d: s.item1Desc }, { n: '02', t: s.item2Title, d: s.item2Desc }, { n: '03', t: s.item3Title, d: s.item3Desc }].filter(function (it) { return it.t; });
        return '<section class="acms-section" style="background:var(--acms-surface);"><div class="acms-container"><h2>' + U.escapeHtml(s.heading || 'Keunggulan') + '</h2><p>' + U.escapeHtml(s.subheading || '') + '</p><div class="acms-grid-3">' +
          fItems.map(function (it) { return '<div class="acms-card acms-card-body"><span class="acms-badge">' + it.n + '</span><h4 style="margin:10px 0 4px;">' + U.escapeHtml(it.t) + '</h4><p style="font-size:13px;color:var(--acms-muted);margin:0;">' + U.escapeHtml(it.d || '') + '</p></div>'; }).join('') +
          '</div></div></section>';
      }
      if (sec.type === 'testimonial') {
        var tList = [{ n: s.t1Name, r: s.t1Role, q: s.t1Quote }, { n: s.t2Name, r: s.t2Role, q: s.t2Quote }, { n: s.t3Name, r: s.t3Role, q: s.t3Quote }].filter(function (tc) { return tc.n || tc.q; });
        return '<section class="acms-section"><div class="acms-container"><h2>' + U.escapeHtml(s.heading || 'Testimoni') + '</h2><div class="acms-grid-3">' +
          tList.map(function (tc) { return '<div class="acms-card acms-card-body"><div style="color:#f59e0b;font-size:12px;">★★★★★</div><p style="font-size:13px;font-style:italic;">&ldquo;' + U.escapeHtml(tc.q || '') + '&rdquo;</p><strong>' + U.escapeHtml(tc.n || '') + '</strong><div style="font-size:12px;color:var(--acms-muted);">' + U.escapeHtml(tc.r || '') + '</div></div>'; }).join('') +
          '</div></div></section>';
      }
      if (sec.type === 'product') {
        return '<section class="acms-section"><div class="acms-container"><div class="acms-card acms-card-body acms-grid-2"><img class="acms-img" src="' + U.escapeHtml(s.image || '') + '" alt="' + U.escapeHtml(s.title || 'Produk') + '"/><div>' + (s.badge ? '<span class="acms-badge">' + U.escapeHtml(s.badge) + '</span>' : '') + '<h3>' + U.escapeHtml(s.title || 'Produk Pilihan') + '</h3><div class="acms-price">' + U.escapeHtml(s.price || '') + '</div><p>' + U.escapeHtml(s.description || '') + '</p>' + (s.buttonText ? '<a href="' + U.escapeHtml(s.buttonUrl || '#') + '" class="acms-btn" data-acms-event="AddToCart">' + U.escapeHtml(s.buttonText) + '</a>' : '') + '</div></div></div></section>';
      }
      if (sec.type === 'cta') {
        var ctaBg = s.theme === 'dark' ? '#0f172a' : 'var(--acms-primary)';
        return '<section class="acms-section" style="background:' + ctaBg + ';color:#fff;"><div class="acms-container" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;"><div><h2 style="margin:0;">' + U.escapeHtml(s.heading || '') + '</h2><p style="margin:4px 0 0;opacity:.85;">' + U.escapeHtml(s.subheading || '') + '</p></div><a href="' + U.escapeHtml(s.buttonUrl || '#') + '" class="acms-btn acms-btn-light" data-acms-event="InitiateCheckout">' + U.escapeHtml(s.buttonText || 'Klik Di Sini') + '</a></div></section>';
      }
      if (sec.type === 'richtext') {
        return '<section class="acms-section"><div class="acms-container"><h2>' + U.escapeHtml(s.heading || '') + '</h2>' + (s.html || '') + '</div></section>';
      }
      if (sec.type === 'faq') {
        var fq = [{ q: s.q1, a: s.a1 }, { q: s.q2, a: s.a2 }, { q: s.q3, a: s.a3 }].filter(function (f) { return f.q; });
        return '<section class="acms-section"><div class="acms-container"><h2>' + U.escapeHtml(s.heading || 'FAQ') + '</h2>' +
          fq.map(function (f) { return '<div class="acms-faq-item"><button type="button" class="acms-faq-q">' + U.escapeHtml(f.q) + '<span>+</span></button><div class="acms-faq-a">' + U.escapeHtml(f.a || '') + '</div></div>'; }).join('') +
          '</div></section>';
      }
      if (sec.type === 'newsletter_form') {
        return '<section class="acms-section"><div class="acms-container"><form data-acms-form data-event="' + U.escapeHtml(s.trackEvent || 'Lead') + '" class="acms-card acms-card-body"><h3>' + U.escapeHtml(s.heading || '') + '</h3><p>' + U.escapeHtml(s.subheading || '') + '</p><div class="acms-grid-2" style="gap:12px;margin-bottom:12px;"><input class="acms-input" required placeholder="Nama Lengkap"/><input class="acms-input" required placeholder="Email / WhatsApp"/></div><button type="submit" class="acms-btn">' + U.escapeHtml(s.buttonText || 'Kirim') + '</button><p class="acms-form-success" style="display:none;color:#10b981;font-weight:700;margin-top:10px;">' + U.escapeHtml(s.successMessage || 'Terkirim!') + '</p></form></div></section>';
      }
      if (sec.type === 'custom_html') {
        return '<section class="acms-section"><div class="acms-container">' +
          (s.cssCode && s.cssCode.trim() ? '<style>' + s.cssCode + '</style>' : '') +
          (s.htmlCode || '') +
          (s.jsCode && s.jsCode.trim() ? '<script>' + s.jsCode + '</script>' : '') +
          '</div></section>';
      }
      if (sec.type === 'pixel_event') {
        return '<div data-acms-pixel data-page-event="' + U.escapeHtml(s.pageEvent || 'ViewContent') + '" data-event-value="' + U.escapeHtml(s.eventValue || '0') + '" data-currency="' + U.escapeHtml(s.currency || 'IDR') + '" data-tiktok-id="' + U.escapeHtml(s.tiktokPixelId || '') + '"></div>';
      }
      return '<section class="acms-section"><div class="acms-container"><h3>' + U.escapeHtml(s.heading || s.title || sec.type) + '</h3><p>' + U.escapeHtml(s.subheading || s.description || '') + '</p></div></section>';
    }).join('\n    ');

    return '<div class="aura-cms-root acms-page" data-aura-cms-root>\n    ' + bodySections + '\n  </div>';
  }

  function exportCmsPageAsStandaloneHtml(page) {
    if (!page) return '';
    var extraCss = page.customCss || '';
    var extraJs = page.customJs || '';
    var pixelHeadSnippets = [];

    if (page.metaPixelId) {
      pixelHeadSnippets.push('<!-- Meta Pixel ID: ' + U.escapeHtml(page.metaPixelId) + ' -->\n<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","' + U.escapeHtml(page.metaPixelId) + '");fbq("track","PageView");</script>');
    }
    if (page.ga4Id) {
      pixelHeadSnippets.push('<!-- Google Analytics 4: ' + U.escapeHtml(page.ga4Id) + ' -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=' + U.escapeHtml(page.ga4Id) + '"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","' + U.escapeHtml(page.ga4Id) + '");</script>');
    }

    var scopedSectionHtml = buildScopedCmsSectionsHtml(page);

    return [
      '<!DOCTYPE html>',
      '<html lang="id">',
      '<head>',
      '  <meta charset="UTF-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      '  <title>' + U.escapeHtml(page.seoTitle || page.title) + '</title>',
      '  <meta name="description" content="' + U.escapeHtml(page.seoDescription || '') + '" />',
      '  <!-- 1. CSS Terisolasi: hanya berlaku di dalam .aura-cms-root (aman untuk frontend existing) -->',
      '  <link rel="stylesheet" href="aura-cms-frontend.css" />',
      extraCss ? '  <style>\n' + extraCss + '\n  </style>' : '',
      pixelHeadSnippets.length ? '  ' + pixelHeadSnippets.join('\n  ') : '',
      '</head>',
      '<body>',
      '  <!-- Bungkus section CMS dengan .aura-cms-root agar CSS & JS terisolasi -->',
      '  ' + scopedSectionHtml,
      '',
      '  <!-- 2. JS Terisolasi: hanya menargetkan elemen di dalam .aura-cms-root -->',
      '  <script src="aura-cms-frontend.js"></script>',
      extraJs ? '  <script>\n' + extraJs + '\n  </script>' : '',
      '</body>',
      '</html>'
    ].filter(Boolean).join('\n');
  }

  function downloadTextFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function copyTextToClipboard(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        U.showToast({ title: 'Berhasil Disalin', message: label + ' disalin ke clipboard.', type: 'success', duration: 1800 });
      });
    } else {
      U.showToast({ title: 'Siap Disalin', message: 'Blok teks lalu tekan Ctrl+C / Cmd+C.', type: 'info' });
    }
  }

  function openFrontendGuideModal(targetPage) {
    var state = Store.getState();
    var page = targetPage || (state.cmsPages && state.cmsPages[0]) || { title: 'Landing Page', slug: '/landing', sections: [] };
    var cssCode = generateStandaloneFrontendCss(state.currentClient);
    var jsCode = generateStandaloneFrontendJs();
    var htmlCode = exportCmsPageAsStandaloneHtml(page);
    var embedSnippetCode = buildScopedCmsSectionsHtml(page);

    U.openModal({
      title: 'Panduan & Aset Frontend Terpisah — ' + page.title,
      size: 'xl',
      bodyHtml:
        '<div id="cms-fg-modal" class="space-y-4 text-xs">' +
          '<div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 leading-relaxed">' +
            '<b>Aman &amp; Anti-Bentrok CSS/JS:</b> Seluruh style di <code>aura-cms-frontend.css</code> dan script di <code>aura-cms-frontend.js</code> kini <b>terisolasi ketat</b> ke head class <code>.aura-cms-root</code> (<code>data-aura-cms-root</code>), sehingga tidak akan bentrok dengan CSS atau script asli website frontend Anda.' +
          '</div>' +

          '<div class="flex flex-wrap border-b border-border gap-1" id="cms-fg-tabs">' +
            '<button type="button" class="cms-fg-tab-btn px-3.5 py-2 font-bold border-b-2 border-primary text-primary" data-tab="guide">1. Langkah Setup</button>' +
            '<button type="button" class="cms-fg-tab-btn px-3.5 py-2 font-bold border-b-2 border-transparent text-muted hover:text-text" data-tab="css">2. aura-cms-frontend.css</button>' +
            '<button type="button" class="cms-fg-tab-btn px-3.5 py-2 font-bold border-b-2 border-transparent text-muted hover:text-text" data-tab="js">3. aura-cms-frontend.js</button>' +
            '<button type="button" class="cms-fg-tab-btn px-3.5 py-2 font-bold border-b-2 border-transparent text-muted hover:text-text" data-tab="html">4. Export HTML &amp; Section</button>' +
          '</div>' +

          '<div id="cms-fg-panel-guide" class="cms-fg-panel space-y-3">' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-3">' +
              '<div class="p-3.5 rounded-xl border border-border bg-surface-subtle space-y-1.5">' +
                '<div class="badge badge-primary">Langkah 1 · CSS Terisolasi</div>' +
                '<div class="font-bold text-text">Simpan aura-cms-frontend.css</div>' +
                '<p class="text-[11px] text-muted leading-relaxed">Unduh <code>aura-cms-frontend.css</code> lalu muat di <code>&lt;head&gt;</code>. Semua rule hanya menargetkan <code>.aura-cms-root</code> sehingga aman berdampingan dengan CSS asli website Anda.</p>' +
              '</div>' +
              '<div class="p-3.5 rounded-xl border border-border bg-surface-subtle space-y-1.5">' +
                '<div class="badge badge-primary">Langkah 2 · JS Scoped</div>' +
                '<div class="font-bold text-text">Simpan aura-cms-frontend.js</div>' +
                '<p class="text-[11px] text-muted leading-relaxed">Unduh <code>aura-cms-frontend.js</code> untuk menjalankan Slider, FAQ, Form, &amp; Pixel <b>hanya</b> pada elemen di dalam <code>.aura-cms-root</code>.</p>' +
              '</div>' +
              '<div class="p-3.5 rounded-xl border border-border bg-surface-subtle space-y-1.5">' +
                '<div class="badge badge-primary">Langkah 3 · Bungkus .aura-cms-root</div>' +
                '<div class="font-bold text-text">Tempel Section / HTML</div>' +
                '<p class="text-[11px] text-muted leading-relaxed">Untuk website yang sudah ada, cukup salin blok <code>&lt;div class="aura-cms-root"&gt;...&lt;/div&gt;</code> di Tab 4 lalu tempel ke halaman frontend Anda.</p>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2 pt-1">' +
              '<button type="button" id="cms-fg-dl-css-quick" class="btn btn-primary btn-sm text-xs">Download aura-cms-frontend.css</button>' +
              '<button type="button" id="cms-fg-dl-js-quick" class="btn btn-primary btn-sm text-xs">Download aura-cms-frontend.js</button>' +
              '<button type="button" id="cms-fg-dl-html-quick" class="btn btn-secondary btn-sm text-xs">Download ' + U.escapeHtml(U.slugify(page.title) || 'page') + '.html</button>' +
            '</div>' +
          '</div>' +

          '<div id="cms-fg-panel-css" class="cms-fg-panel hidden space-y-2">' +
            '<div class="flex items-center justify-between">' +
              '<span class="font-bold text-text">Kode File Tambahan: <code>aura-cms-frontend.css</code> (Scoped <code>.aura-cms-root</code>)</span>' +
              '<div class="space-x-1.5">' +
                '<button type="button" id="cms-fg-copy-css" class="btn btn-secondary btn-sm text-[11px]">Copy CSS</button>' +
                '<button type="button" id="cms-fg-dl-css" class="btn btn-primary btn-sm text-[11px]">Download .css</button>' +
              '</div>' +
            '</div>' +
            '<textarea readonly class="form-textarea font-mono text-[11px] h-72 bg-surface-subtle">' + U.escapeHtml(cssCode) + '</textarea>' +
          '</div>' +

          '<div id="cms-fg-panel-js" class="cms-fg-panel hidden space-y-2">' +
            '<div class="flex items-center justify-between">' +
              '<span class="font-bold text-text">Kode File Tambahan: <code>aura-cms-frontend.js</code> (Scoped <code>.aura-cms-root</code>)</span>' +
              '<div class="space-x-1.5">' +
                '<button type="button" id="cms-fg-copy-js" class="btn btn-secondary btn-sm text-[11px]">Copy JS</button>' +
                '<button type="button" id="cms-fg-dl-js" class="btn btn-primary btn-sm text-[11px]">Download .js</button>' +
              '</div>' +
            '</div>' +
            '<textarea readonly class="form-textarea font-mono text-[11px] h-72 bg-surface-subtle">' + U.escapeHtml(jsCode) + '</textarea>' +
          '</div>' +

          '<div id="cms-fg-panel-html" class="cms-fg-panel hidden space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<span class="font-bold text-text">Output HTML Siap Tayang (' + U.escapeHtml(page.slug) + ')</span>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" id="cms-fg-copy-embed" class="btn btn-outline-primary btn-sm text-[11px]">Copy Section .aura-cms-root Saja</button>' +
                '<button type="button" id="cms-fg-copy-html" class="btn btn-secondary btn-sm text-[11px]">Copy Full HTML</button>' +
                '<button type="button" id="cms-fg-dl-html" class="btn btn-primary btn-sm text-[11px]">Download .html</button>' +
              '</div>' +
            '</div>' +
            '<textarea readonly class="form-textarea font-mono text-[11px] h-72 bg-surface-subtle">' + U.escapeHtml(htmlCode) + '</textarea>' +
          '</div>' +
        '</div>',
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Tutup Panduan</button>'
    });

    $('#cms-fg-tabs').off('click', '.cms-fg-tab-btn').on('click', '.cms-fg-tab-btn', function () {
      var tab = $(this).data('tab');
      $('.cms-fg-tab-btn').removeClass('border-primary text-primary').addClass('border-transparent text-muted');
      $(this).addClass('border-primary text-primary').removeClass('border-transparent text-muted');
      $('.cms-fg-panel').addClass('hidden');
      $('#cms-fg-panel-' + tab).removeClass('hidden');
    });

    var slugFile = (U.slugify(page.title) || 'cms-page') + '.html';
    $('#cms-fg-copy-css').on('click', function () { copyTextToClipboard(cssCode, 'aura-cms-frontend.css'); });
    $('#cms-fg-copy-js').on('click', function () { copyTextToClipboard(jsCode, 'aura-cms-frontend.js'); });
    $('#cms-fg-copy-embed').on('click', function () { copyTextToClipboard(embedSnippetCode, 'Section Embed (.aura-cms-root)'); });
    $('#cms-fg-copy-html').on('click', function () { copyTextToClipboard(htmlCode, slugFile); });
    $('#cms-fg-dl-css, #cms-fg-dl-css-quick').on('click', function () { downloadTextFile('aura-cms-frontend.css', cssCode, 'text/css'); });
    $('#cms-fg-dl-js, #cms-fg-dl-js-quick').on('click', function () { downloadTextFile('aura-cms-frontend.js', jsCode, 'application/javascript'); });
    $('#cms-fg-dl-html, #cms-fg-dl-html-quick').on('click', function () { downloadTextFile(slugFile, htmlCode, 'text/html'); });
  }

  function hydrateCmsPages() {
    var pages = Store.getState().cmsPages || [];
    var totalPublished = pages.filter(function (p) { return p.status === 'Published'; }).length;
    var totalDraft = pages.filter(function (p) { return p.status !== 'Published'; }).length;
    var totalBlocks = pages.reduce(function (sum, p) { return sum + (Array.isArray(p.sections) ? p.sections.length : 0); }, 0);

    $('#cms-kpi-total').text(pages.length);
    $('#cms-kpi-published').text(totalPublished);
    $('#cms-kpi-draft').text(totalDraft);
    $('#cms-kpi-blocks').text(totalBlocks);

    var filtered = cmsFilterStatus === 'All'
      ? pages
      : pages.filter(function (p) { return p.status === cmsFilterStatus; });

    U.destroyDataTable('#table-cms-pages');
    $('#cms-pages-tbody').html(filtered.map(function (p) {
      var cover = p.featuredImage || Data.ASSET_IMAGES.skincareSerum;
      var blockCount = Array.isArray(p.sections) ? p.sections.length : 0;
      var isPub = p.status === 'Published';
      return (
        '<tr>' +
          '<td>' +
            '<div class="flex items-center gap-3">' +
              '<img src="' + U.escapeHtml(cover) + '" alt="' + U.escapeHtml(p.title) + '" class="w-12 h-9 rounded-lg object-cover border border-border shrink-0" referrerPolicy="no-referrer" />' +
              '<div class="min-w-0">' +
                '<div class="font-bold text-xs text-text truncate max-w-[260px]">' + U.escapeHtml(p.title) + '</div>' +
                '<div class="text-[11px] text-muted truncate max-w-[260px]">' + U.escapeHtml(p.seoDescription || 'Belum ada deskripsi SEO') + '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td class="font-mono text-xs text-primary">' + U.escapeHtml(p.slug) + '</td>' +
          '<td><span class="badge badge-neutral">' + U.escapeHtml(p.template || 'Landing Page') + '</span></td>' +
          '<td class="font-mono text-xs tabular-nums">' + blockCount + ' blok</td>' +
          '<td class="text-xs text-muted tabular-nums">' + U.escapeHtml(p.updated || '-') + '</td>' +
          '<td>' +
            '<button type="button" class="cms-toggle-pub-btn badge ' + (isPub ? 'badge-success' : 'badge-warning') + ' cursor-pointer" data-id="' + p.id + '" title="Klik untuk ganti Published / Draft">' +
              U.escapeHtml(p.status) +
            '</button>' +
          '</td>' +
          '<td class="text-right space-x-1 whitespace-nowrap">' +
            '<button type="button" class="cms-edit-btn btn btn-primary btn-sm text-xs" data-id="' + p.id + '">Edit Elementor</button>' +
            '<button type="button" class="cms-preview-btn btn btn-secondary btn-sm text-xs" data-id="' + p.id + '">Preview</button>' +
            '<button type="button" class="cms-export-btn btn btn-secondary btn-sm text-xs" data-id="' + p.id + '">Export</button>' +
            '<button type="button" class="cms-dup-btn btn btn-secondary btn-sm text-xs" data-id="' + p.id + '">Duplikat</button>' +
            '<button type="button" class="cms-del-btn btn btn-ghost btn-sm text-rose-500 text-xs" data-id="' + p.id + '">Hapus</button>' +
          '</td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-cms-pages', { columnDefs: [{ orderable: false, targets: [6] }] });
  }

  function openCmsPagePreviewModal(page) {
    if (!page) return;
    var sections = Array.isArray(page.sections) ? page.sections : [];
    var contentHtml = sections.length === 0
      ? '<div class="p-10 text-center text-xs text-muted">Halaman ini belum memiliki blok konten.</div>'
      : sections.map(renderCmsSectionMarkup).join('');

    U.openModal({
      title: 'Live Preview: ' + page.title + ' (' + page.slug + ')',
      size: 'xl',
      bodyHtml:
        '<div class="space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-subtle border border-border text-xs">' +
            '<div class="font-mono text-primary truncate">' + U.escapeHtml(page.slug) + '</div>' +
            '<div class="flex items-center gap-2">' +
              '<span class="badge ' + (page.status === 'Published' ? 'badge-success' : 'badge-warning') + '">' + U.escapeHtml(page.status) + '</span>' +
              '<span class="text-[11px] text-muted">' + sections.length + ' section</span>' +
            '</div>' +
          '</div>' +
          '<div class="rounded-xl border border-border overflow-y-auto overflow-x-hidden max-h-[70vh] bg-surface shadow-sm">' +
            contentHtml +
          '</div>' +
        '</div>',
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Tutup Preview</button>'
    });
  }

  function syncBuilderHeader() {
    var p = cmsBuilderState.page;
    if (!p) return;
    $('#cms-bld-top-title').text(p.title || 'Untitled Page');
    $('#cms-bld-top-slug').text((p.slug || '/untitled') + ' · ' + (p.template || 'Landing Page'));
    var isPub = p.status === 'Published';
    $('#cms-bld-status-badge')
      .text(p.status || 'Draft')
      .removeClass('badge-success badge-warning')
      .addClass(isPub ? 'badge-success' : 'badge-warning');
  }

  function switchBuilderSideTab(tab) {
    cmsBuilderState.activeSideTab = tab;
    $('.cms-bld-side-tab').each(function () {
      var isOn = $(this).data('tab') === tab;
      $(this)
        .toggleClass('border-primary text-primary bg-surface', isOn)
        .toggleClass('border-transparent text-muted hover:text-text', !isOn);
    });
    $('.cms-side-panel').addClass('hidden');
    $('#cms-side-' + tab).removeClass('hidden');
  }

  function renderWidgetCatalog() {
    var q = cmsWidgetSearchQuery.toLowerCase().trim();
    var html = CMS_WIDGET_CATEGORIES.map(function (cat) {
      var list = CMS_WIDGET_DEFINITIONS.filter(function (w) {
        if (w.category !== cat.key) return false;
        if (!q) return true;
        return w.label.toLowerCase().indexOf(q) !== -1 || w.desc.toLowerCase().indexOf(q) !== -1;
      });
      if (!list.length) return '';
      return (
        '<div class="space-y-2">' +
          '<div class="text-[10px] font-bold uppercase tracking-wider text-muted">' + U.escapeHtml(cat.title) + '</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            list.map(function (w) {
              return (
                '<div class="cms-add-widget-btn select-none p-2.5 rounded-xl border border-border bg-surface-subtle hover:border-primary hover:bg-primary/5 transition-all space-y-1" draggable="true" data-type="' + w.type + '">' +
                  '<div class="flex items-center justify-between gap-1">' +
                    '<span class="text-[11px] font-bold text-text leading-tight">' + U.escapeHtml(w.label) + '</span>' +
                    '<span class="text-[10px] text-muted font-mono">⋮⋮</span>' +
                  '</div>' +
                  '<div class="text-[10px] text-muted leading-snug line-clamp-2">' + U.escapeHtml(w.desc) + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');

    $('#cms-widget-catalog').html(html || '<div class="p-4 text-center text-xs text-muted">Widget tidak ditemukan.</div>');
  }

  function renderBuilderCanvas() {
    var p = cmsBuilderState.page;
    if (!p) return;
    var sections = p.sections || [];
    if (sections.length === 0) {
      $('#cms-bld-canvas').html(
        '<div class="p-12 text-center space-y-2">' +
          '<div class="text-sm font-bold text-text">Kanvas Halaman Masih Kosong</div>' +
          '<p class="text-xs text-muted">Drag &amp; drop widget dari panel kiri ke kanvas ini, atau klik kartu widget di sebelah kiri.</p>' +
        '</div>'
      );
      return;
    }

    $('#cms-bld-canvas').html(sections.map(function (sec, idx) {
      var meta = getWidgetMeta(sec.type);
      var isSel = sec.id === cmsBuilderState.selectedSectionId;
      return (
        '<div class="cms-bld-section ' + (isSel ? 'is-selected' : '') + '" draggable="true" data-sec-id="' + sec.id + '" data-idx="' + idx + '">' +
          '<div class="cms-bld-section-badge">' + U.escapeHtml(meta.label) + '</div>' +
          '<div class="cms-bld-section-controls">' +
            '<button type="button" class="cms-sec-up-btn btn btn-secondary btn-sm text-[10px] px-1.5 py-0.5" data-sec-id="' + sec.id + '" title="Naikkan">&uarr;</button>' +
            '<button type="button" class="cms-sec-down-btn btn btn-secondary btn-sm text-[10px] px-1.5 py-0.5" data-sec-id="' + sec.id + '" title="Turunkan">&darr;</button>' +
            '<button type="button" class="cms-sec-dup-btn btn btn-secondary btn-sm text-[10px] px-1.5 py-0.5" data-sec-id="' + sec.id + '" title="Duplikat">Copy</button>' +
            '<button type="button" class="cms-sec-del-btn btn btn-danger btn-sm text-[10px] px-1.5 py-0.5" data-sec-id="' + sec.id + '" title="Hapus">Hapus</button>' +
          '</div>' +
          renderCmsSectionMarkup(sec) +
        '</div>'
      );
    }).join(''));
  }

  function renderBuilderInspector() {
    var p = cmsBuilderState.page;
    var $host = $('#cms-bld-inspector-body');
    if (!p) return;
    var sec = (p.sections || []).find(function (x) { return x.id === cmsBuilderState.selectedSectionId; });
    if (!sec) {
      $host.html(
        '<div class="p-6 text-center rounded-xl border border-dashed border-border text-xs text-muted">' +
          'Klik salah satu blok di kanvas untuk mengedit properti, produk, pixel event, atau kodenya.' +
        '</div>'
      );
      return;
    }

    var meta = getWidgetMeta(sec.type);
    var s = sec.settings || {};
    var fieldHtml = function (key, label, type, options) {
      var val = s[key] !== undefined ? s[key] : '';
      if (type === 'textarea') {
        return '<div><label class="form-label text-[11px]">' + label + '</label><textarea class="cms-insp-input form-textarea h-20 text-xs" data-key="' + key + '">' + U.escapeHtml(val) + '</textarea></div>';
      }
      if (type === 'code') {
        return '<div><label class="form-label text-[11px]">' + label + '</label><textarea class="cms-insp-input form-textarea font-mono h-28 text-[11px]" data-key="' + key + '">' + U.escapeHtml(val) + '</textarea></div>';
      }
      if (type === 'select') {
        return '<div><label class="form-label text-[11px]">' + label + '</label><select class="cms-insp-input form-select text-xs" data-key="' + key + '">' +
          options.map(function (opt) {
            return '<option value="' + U.escapeHtml(opt.v) + '" ' + (String(val) === String(opt.v) ? 'selected' : '') + '>' + U.escapeHtml(opt.l) + '</option>';
          }).join('') +
        '</select></div>';
      }
      return '<div><label class="form-label text-[11px]">' + label + '</label><input type="text" class="cms-insp-input form-input text-xs" data-key="' + key + '" value="' + U.escapeHtml(val) + '" /></div>';
    };

    var bodyFields = '';
    var imageBindings = [];
    var hasRteKey = null;
    var allProducts = Store.getState().products || [];

    if (sec.type === 'hero') {
      imageBindings.push({ id: 'cms-sec-img', key: 'image', label: 'Gambar Banner Hero', def: Data.ASSET_IMAGES.skincareSerum });
      bodyFields =
        fieldHtml('eyebrow', 'Teks Eyebrow', 'text') +
        fieldHtml('heading', 'Judul Utama (H1)', 'text') +
        fieldHtml('subheading', 'Subjudul / Deskripsi', 'textarea') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('ctaText', 'Teks Tombol CTA', 'text') +
          fieldHtml('ctaUrl', 'Link CTA', 'text') +
        '</div>' +
        fieldHtml('trackEvent', 'Pixel Event Saat Klik CTA', 'text') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('theme', 'Tema Warna', 'select', [{ v: 'brand', l: 'Brand Primary' }, { v: 'dark', l: 'Dark Slate' }, { v: 'light', l: 'Light Minimal' }]) +
          fieldHtml('align', 'Perataan', 'select', [{ v: 'left', l: 'Kiri + Gambar' }, { v: 'center', l: 'Rata Tengah' }]) +
        '</div>' +
        U.renderImageUploadField({ id: 'cms-sec-img', label: 'Gambar Banner Hero', value: s.image || Data.ASSET_IMAGES.skincareSerum, hint: 'Upload foto hero' });
    } else if (sec.type === 'slider') {
      imageBindings.push({ id: 'cms-sl1-img', key: 'slide1Img', def: Data.ASSET_IMAGES.skincareSerum });
      imageBindings.push({ id: 'cms-sl2-img', key: 'slide2Img', def: Data.ASSET_IMAGES.artisanCoffee });
      imageBindings.push({ id: 'cms-sl3-img', key: 'slide3Img', def: Data.ASSET_IMAGES.fashionJacket });
      bodyFields =
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('autoplay', 'Autoplay Slider', 'select', [{ v: 'true', l: 'Aktif (5 detik)' }, { v: 'false', l: 'Manual' }]) +
          fieldHtml('height', 'Tinggi Slider (px)', 'text') +
        '</div>' +
        '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
          '<div class="font-bold text-[11px] text-primary">Slide 1</div>' +
          fieldHtml('slide1Title', 'Judul Slide 1', 'text') +
          fieldHtml('slide1Sub', 'Subjudul Slide 1', 'text') +
          fieldHtml('slide1Cta', 'Tombol Slide 1', 'text') +
          U.renderImageUploadField({ id: 'cms-sl1-img', label: 'Gambar Slide 1', value: s.slide1Img || Data.ASSET_IMAGES.skincareSerum }) +
        '</div>' +
        '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
          '<div class="font-bold text-[11px] text-primary">Slide 2</div>' +
          fieldHtml('slide2Title', 'Judul Slide 2', 'text') +
          fieldHtml('slide2Sub', 'Subjudul Slide 2', 'text') +
          fieldHtml('slide2Cta', 'Tombol Slide 2', 'text') +
          U.renderImageUploadField({ id: 'cms-sl2-img', label: 'Gambar Slide 2', value: s.slide2Img || Data.ASSET_IMAGES.artisanCoffee }) +
        '</div>' +
        '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
          '<div class="font-bold text-[11px] text-primary">Slide 3</div>' +
          fieldHtml('slide3Title', 'Judul Slide 3', 'text') +
          fieldHtml('slide3Sub', 'Subjudul Slide 3', 'text') +
          fieldHtml('slide3Cta', 'Tombol Slide 3', 'text') +
          U.renderImageUploadField({ id: 'cms-sl3-img', label: 'Gambar Slide 3', value: s.slide3Img || Data.ASSET_IMAGES.fashionJacket }) +
        '</div>';
    } else if (sec.type === 'carousel') {
      imageBindings.push({ id: 'cms-cr1-img', key: 'card1Img', def: Data.ASSET_IMAGES.skincareSerum });
      imageBindings.push({ id: 'cms-cr2-img', key: 'card2Img', def: Data.ASSET_IMAGES.artisanCoffee });
      imageBindings.push({ id: 'cms-cr3-img', key: 'card3Img', def: Data.ASSET_IMAGES.fashionJacket });
      imageBindings.push({ id: 'cms-cr4-img', key: 'card4Img', def: Data.ASSET_IMAGES.adminAvatar });
      bodyFields =
        fieldHtml('heading', 'Judul Carousel', 'text') +
        fieldHtml('subheading', 'Subjudul', 'text') +
        [1, 2, 3, 4].map(function (n) {
          return (
            '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
              '<div class="font-bold text-[11px] text-primary">Kartu #' + n + '</div>' +
              '<div class="grid grid-cols-2 gap-2">' +
                fieldHtml('card' + n + 'Badge', 'Badge', 'text') +
                fieldHtml('card' + n + 'Title', 'Judul', 'text') +
              '</div>' +
              fieldHtml('card' + n + 'Sub', 'Keterangan', 'text') +
              U.renderImageUploadField({ id: 'cms-cr' + n + '-img', label: 'Foto Kartu #' + n, value: s['card' + n + 'Img'] || Data.ASSET_IMAGES.skincareSerum }) +
            '</div>'
          );
        }).join('');
    } else if (sec.type === 'product_grid') {
      var cats = ['All'];
      allProducts.forEach(function (pr) { if (cats.indexOf(pr.category) === -1) cats.push(pr.category); });
      var pickedIds = Array.isArray(s.selectedProductIds) ? s.selectedProductIds : [];

      bodyFields =
        fieldHtml('heading', 'Judul Section Produk', 'text') +
        fieldHtml('subheading', 'Subjudul Katalog', 'text') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('sourceMode', 'Sumber Data Produk', 'select', [
            { v: 'bestseller', l: 'Best Seller (Terlaris)' },
            { v: 'promo', l: 'Promo / Harga Hemat' },
            { v: 'instock', l: 'Stok Tersedia' },
            { v: 'category', l: 'Filter Kategori' },
            { v: 'custom', l: 'Custom Select (Pilih Sendiri)' }
          ]) +
          fieldHtml('layout', 'Tampilan List / Grid', 'select', [
            { v: 'grid-3', l: 'Grid 3 Kolom' },
            { v: 'grid-4', l: 'Grid 4 Kolom' },
            { v: 'grid-2', l: 'Grid 2 Kolom' },
            { v: 'list', l: 'List Horizontal' }
          ]) +
        '</div>' +
        (s.sourceMode === 'category'
          ? fieldHtml('categoryFilter', 'Pilih Kategori', 'select', cats.map(function (ct) { return { v: ct, l: ct === 'All' ? 'Semua Kategori' : ct }; }))
          : '') +
        (s.sourceMode === 'custom'
          ? '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-1.5">' +
              '<div class="font-bold text-[11px] text-primary">Pilih Produk Custom (' + pickedIds.length + ' dipilih)</div>' +
              '<div class="max-h-40 overflow-y-auto space-y-1">' +
                allProducts.map(function (pr) {
                  var chk = pickedIds.indexOf(pr.id) !== -1;
                  return '<label class="flex items-center gap-2 p-1.5 rounded bg-surface border border-border cursor-pointer">' +
                    '<input type="checkbox" class="cms-prod-pick-chk" value="' + pr.id + '" ' + (chk ? 'checked' : '') + ' />' +
                    '<span class="text-[11px] truncate flex-1">' + U.escapeHtml(pr.name) + '</span>' +
                  '</label>';
                }).join('') +
              '</div>' +
            '</div>'
          : '') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('maxItems', 'Jumlah Maksimal', 'select', [{ v: '3', l: '3 Produk' }, { v: '4', l: '4 Produk' }, { v: '6', l: '6 Produk' }, { v: '8', l: '8 Produk' }, { v: '12', l: '12 Produk' }]) +
          fieldHtml('badgeText', 'Teks Badge', 'text') +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('ctaText', 'Teks Tombol Beli', 'text') +
          fieldHtml('trackEvent', 'Pixel Event Klik', 'text') +
        '</div>';
    } else if (sec.type === 'product') {
      imageBindings.push({ id: 'cms-sec-img', key: 'image', def: Data.ASSET_IMAGES.fashionJacket });
      bodyFields =
        '<div><label class="form-label text-[11px]">Isi Otomatis dari Katalog Toko</label>' +
          '<select id="cms-prod-spotlight-pick" class="form-select text-xs">' +
            '<option value="">-- Pilih Produk atau Edit Manual --</option>' +
            allProducts.map(function (pr) {
              return '<option value="' + pr.id + '" ' + (s.linkedProductId === pr.id ? 'selected' : '') + '>' + U.escapeHtml(pr.name) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('badge', 'Label Badge', 'text') +
          fieldHtml('price', 'Harga Tampil', 'text') +
        '</div>' +
        fieldHtml('title', 'Nama Produk / Paket', 'text') +
        fieldHtml('description', 'Deskripsi Singkat', 'textarea') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('buttonText', 'Teks Tombol', 'text') +
          fieldHtml('trackEvent', 'Pixel Event', 'text') +
        '</div>' +
        U.renderImageUploadField({ id: 'cms-sec-img', label: 'Foto Produk Spotlight', value: s.image || Data.ASSET_IMAGES.fashionJacket });
    } else if (sec.type === 'richtext') {
      hasRteKey = 'html';
      bodyFields =
        fieldHtml('heading', 'Judul Section', 'text') +
        U.renderRichTextEditor({ id: 'cms-sec-rte', label: 'Isi Konten (Rich Text Editor)', value: s.html || '', minHeight: 200 });
    } else if (sec.type === 'split') {
      imageBindings.push({ id: 'cms-sec-img', key: 'image', def: Data.ASSET_IMAGES.artisanCoffee });
      hasRteKey = 'body';
      bodyFields =
        fieldHtml('eyebrow', 'Eyebrow', 'text') +
        fieldHtml('heading', 'Judul Split Section', 'text') +
        U.renderRichTextEditor({ id: 'cms-sec-rte', label: 'Isi Paragraf', value: s.body || '', minHeight: 160 }) +
        fieldHtml('imageSide', 'Posisi Gambar', 'select', [{ v: 'left', l: 'Gambar di Kiri' }, { v: 'right', l: 'Gambar di Kanan' }]) +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('ctaText', 'Teks Tombol', 'text') +
          fieldHtml('ctaUrl', 'URL Tombol', 'text') +
        '</div>' +
        U.renderImageUploadField({ id: 'cms-sec-img', label: 'Foto Section Split', value: s.image || Data.ASSET_IMAGES.artisanCoffee });
    } else if (sec.type === 'features') {
      bodyFields =
        fieldHtml('heading', 'Judul Grid Fitur', 'text') +
        fieldHtml('subheading', 'Subjudul', 'textarea') +
        [1, 2, 3].map(function (n) {
          return (
            '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
              fieldHtml('item' + n + 'Title', 'Fitur ' + n + ' - Judul', 'text') +
              fieldHtml('item' + n + 'Desc', 'Fitur ' + n + ' - Deskripsi', 'textarea') +
            '</div>'
          );
        }).join('');
    } else if (sec.type === 'testimonial') {
      bodyFields =
        fieldHtml('heading', 'Judul Testimoni', 'text') +
        [1, 2, 3].map(function (n) {
          return (
            '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
              '<div class="grid grid-cols-2 gap-2">' +
                fieldHtml('t' + n + 'Name', 'Nama #' + n, 'text') +
                fieldHtml('t' + n + 'Role', 'Status / Tier', 'text') +
              '</div>' +
              fieldHtml('t' + n + 'Quote', 'Ulasan #' + n, 'textarea') +
            '</div>'
          );
        }).join('');
    } else if (sec.type === 'cta') {
      bodyFields =
        fieldHtml('heading', 'Judul Ajakan (CTA)', 'text') +
        fieldHtml('subheading', 'Teks Pendukung', 'textarea') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('buttonText', 'Teks Tombol', 'text') +
          fieldHtml('buttonUrl', 'URL Tujuan', 'text') +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('trackEvent', 'Pixel Event Klik', 'text') +
          fieldHtml('theme', 'Warna Latar', 'select', [{ v: 'brand', l: 'Brand Primary' }, { v: 'dark', l: 'Dark Slate' }]) +
        '</div>';
    } else if (sec.type === 'newsletter_form') {
      bodyFields =
        fieldHtml('heading', 'Judul Form', 'text') +
        fieldHtml('subheading', 'Deskripsi Ajakan', 'textarea') +
        fieldHtml('buttonText', 'Teks Tombol Kirim', 'text') +
        fieldHtml('successMessage', 'Pesan Sukses Submit', 'textarea') +
        fieldHtml('trackEvent', 'Pixel Event Saat Submit (e.g. Lead)', 'text');
    } else if (sec.type === 'faq') {
      bodyFields =
        fieldHtml('heading', 'Judul FAQ', 'text') +
        [1, 2, 3].map(function (n) {
          return (
            '<div class="p-2.5 rounded-lg border border-border bg-surface-subtle space-y-2">' +
              fieldHtml('q' + n, 'Pertanyaan ' + n, 'text') +
              fieldHtml('a' + n, 'Jawaban ' + n, 'textarea') +
            '</div>'
          );
        }).join('');
    } else if (sec.type === 'custom_html') {
      bodyFields =
        fieldHtml('label', 'Label Blok', 'text') +
        fieldHtml('htmlCode', 'Kode HTML / Embed Iframe', 'code') +
        fieldHtml('cssCode', 'Custom CSS (khusus blok ini)', 'code') +
        fieldHtml('jsCode', 'Custom JS (berjalan saat export frontend)', 'code');
    } else if (sec.type === 'pixel_event') {
      bodyFields =
        fieldHtml('title', 'Nama Konfigurasi Pixel', 'text') +
        fieldHtml('metaPixelId', 'Meta (Facebook) Pixel ID', 'text') +
        fieldHtml('ga4Id', 'Google Analytics 4 / GTM ID', 'text') +
        fieldHtml('tiktokPixelId', 'TikTok Pixel ID (Opsional)', 'text') +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('pageEvent', 'Event Saat Halaman Dibuka', 'select', [
            { v: 'PageView', l: 'PageView' },
            { v: 'ViewContent', l: 'ViewContent' },
            { v: 'Lead', l: 'Lead' },
            { v: 'InitiateCheckout', l: 'InitiateCheckout' },
            { v: 'Purchase', l: 'Purchase' }
          ]) +
          fieldHtml('eventValue', 'Nilai Konversi', 'text') +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          fieldHtml('clickSelector', 'CSS Selector Event Klik', 'text') +
          fieldHtml('clickEventName', 'Nama Event Klik', 'text') +
        '</div>';
    }

    $host.html(
      '<div class="space-y-3 text-xs">' +
        '<div class="flex items-center justify-between pb-2 border-b border-border">' +
          '<div>' +
            '<div class="font-bold text-text">Edit: ' + U.escapeHtml(meta.label) + '</div>' +
            '<div class="text-[10px] text-muted">Perubahan langsung tampil di kanvas</div>' +
          '</div>' +
          '<button type="button" id="cms-insp-del-btn" class="btn btn-ghost btn-sm text-rose-500 text-[11px]">Hapus Blok</button>' +
        '</div>' +
        '<div class="space-y-2.5">' + bodyFields + '</div>' +
      '</div>'
    );

    $host.off('input change', '.cms-insp-input').on('input change', '.cms-insp-input', function () {
      var key = $(this).data('key');
      sec.settings[key] = $(this).val();
      renderBuilderCanvas();
      if (key === 'sourceMode') renderBuilderInspector();
    });

    $host.off('change', '.cms-prod-pick-chk').on('change', '.cms-prod-pick-chk', function () {
      var checked = $host.find('.cms-prod-pick-chk:checked').map(function () { return $(this).val(); }).get();
      sec.settings.selectedProductIds = checked;
      renderBuilderCanvas();
    });

    $host.off('change', '#cms-prod-spotlight-pick').on('change', '#cms-prod-spotlight-pick', function () {
      var pid = $(this).val();
      var foundProd = allProducts.find(function (pr) { return pr.id === pid; });
      if (!foundProd) return;
      sec.settings.linkedProductId = foundProd.id;
      sec.settings.title = foundProd.name;
      sec.settings.price = U.formatCurrency(foundProd.price, Store.getState().currentClient.currencySymbol || 'Rp');
      sec.settings.image = foundProd.image || Data.ASSET_IMAGES.fashionJacket;
      sec.settings.badge = foundProd.category;
      renderBuilderCanvas();
      renderBuilderInspector();
    });

    imageBindings.forEach(function (ib) {
      U.bindImageUploadField(ib.id, function (url) {
        sec.settings[ib.key] = url;
        renderBuilderCanvas();
      });
    });

    if (hasRteKey) {
      U.bindRichTextEditor('cms-sec-rte', {
        onChange: function (html) {
          sec.settings[hasRteKey] = html;
          renderBuilderCanvas();
        }
      });
    }

    $('#cms-insp-del-btn').off('click').on('click', function () {
      p.sections = (p.sections || []).filter(function (x) { return x.id !== sec.id; });
      cmsBuilderState.selectedSectionId = p.sections[0] ? p.sections[0].id : null;
      renderBuilderCanvas();
      renderBuilderInspector();
    });
  }

  function renderBuilderSettings() {
    var p = cmsBuilderState.page;
    if (!p) return;
    var $host = $('#cms-bld-settings-body');
    $host.html(
      '<div><label class="form-label text-[11px]">Judul Halaman</label><input id="cms-set-title" type="text" class="form-input text-xs" value="' + U.escapeHtml(p.title || '') + '" /></div>' +
      '<div><label class="form-label text-[11px]">URL Slug</label><input id="cms-set-slug" type="text" class="form-input font-mono text-xs" value="' + U.escapeHtml(p.slug || '') + '" /></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
        '<div><label class="form-label text-[11px]">Template</label><select id="cms-set-template" class="form-select text-xs">' +
          ['Landing Page', 'Showcase Story', 'Legal Document', 'Support Guide', 'Promo Campaign'].map(function (tpl) {
            return '<option value="' + tpl + '" ' + (p.template === tpl ? 'selected' : '') + '>' + tpl + '</option>';
          }).join('') +
        '</select></div>' +
        '<div><label class="form-label text-[11px]">Status Publikasi</label><select id="cms-set-status" class="form-select text-xs">' +
          '<option value="Published" ' + (p.status === 'Published' ? 'selected' : '') + '>Published</option>' +
          '<option value="Draft" ' + (p.status !== 'Published' ? 'selected' : '') + '>Draft</option>' +
        '</select></div>' +
      '</div>' +
      U.renderImageUploadField({ id: 'cms-set-cover', label: 'Featured Image Halaman', value: p.featuredImage || Data.ASSET_IMAGES.skincareSerum, hint: 'Gambar thumbnail & SEO share' }) +
      '<div class="p-3 rounded-xl border border-border bg-surface-subtle space-y-2">' +
        '<div class="font-bold text-[11px] text-primary uppercase tracking-wider">Global Pixel &amp; Tracking Halaman</div>' +
        '<div><label class="form-label text-[11px]">Meta (Facebook) Pixel ID</label><input id="cms-set-meta-pixel" type="text" class="form-input font-mono text-xs" value="' + U.escapeHtml(p.metaPixelId || '') + '" placeholder="123456789012345" /></div>' +
        '<div><label class="form-label text-[11px]">Google Analytics 4 ID</label><input id="cms-set-ga4" type="text" class="form-input font-mono text-xs" value="' + U.escapeHtml(p.ga4Id || '') + '" placeholder="G-XXXXXXXXXX" /></div>' +
      '</div>' +
      '<div><label class="form-label text-[11px]">SEO Meta Title</label><input id="cms-set-seo-title" type="text" class="form-input text-xs" value="' + U.escapeHtml(p.seoTitle || '') + '" /></div>' +
      '<div><label class="form-label text-[11px]">SEO Meta Description</label><textarea id="cms-set-seo-desc" class="form-textarea h-16 text-xs">' + U.escapeHtml(p.seoDescription || '') + '</textarea></div>' +
      '<div><label class="form-label text-[11px]">Custom CSS Tambahan (Frontend)</label><textarea id="cms-set-custom-css" class="form-textarea font-mono h-20 text-[11px]" placeholder=".aura-cms-root .acms-hero { border-radius: 0; }">' + U.escapeHtml(p.customCss || '') + '</textarea></div>' +
      '<div><label class="form-label text-[11px]">Custom JavaScript Tambahan (Frontend)</label><textarea id="cms-set-custom-js" class="form-textarea font-mono h-20 text-[11px]" placeholder="console.log(&quot;Frontend Ready&quot;);">' + U.escapeHtml(p.customJs || '') + '</textarea></div>'
    );

    U.bindImageUploadField('cms-set-cover', function (url) {
      p.featuredImage = url;
    });

    $('#cms-set-title').off('input').on('input', function () { p.title = $(this).val(); syncBuilderHeader(); });
    $('#cms-set-slug').off('input').on('input', function () {
      var v = String($(this).val() || '');
      p.slug = v.charAt(0) === '/' ? v : '/' + v;
      syncBuilderHeader();
    });
    $('#cms-set-template').off('change').on('change', function () { p.template = $(this).val(); syncBuilderHeader(); });
    $('#cms-set-status').off('change').on('change', function () { p.status = $(this).val(); syncBuilderHeader(); });
    $('#cms-set-meta-pixel').off('input').on('input', function () { p.metaPixelId = $(this).val(); });
    $('#cms-set-ga4').off('input').on('input', function () { p.ga4Id = $(this).val(); });
    $('#cms-set-seo-title').off('input').on('input', function () { p.seoTitle = $(this).val(); });
    $('#cms-set-seo-desc').off('input').on('input', function () { p.seoDescription = $(this).val(); });
    $('#cms-set-custom-css').off('input').on('input', function () { p.customCss = $(this).val(); });
    $('#cms-set-custom-js').off('input').on('input', function () { p.customJs = $(this).val(); });
  }

  function addSectionToBuilder(widgetType, insertIndex) {
    var p = cmsBuilderState.page;
    if (!p) return;
    var meta = getWidgetMeta(widgetType);
    var newSec = {
      id: 'sec-' + Date.now() + '-' + Math.floor(Math.random() * 100),
      type: meta.type,
      settings: meta.defaultSettings()
    };
    p.sections = Array.isArray(p.sections) ? p.sections.slice() : [];
    if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= p.sections.length) {
      p.sections.splice(insertIndex, 0, newSec);
    } else {
      p.sections.push(newSec);
    }
    cmsBuilderState.selectedSectionId = newSec.id;
    renderBuilderCanvas();
    renderBuilderInspector();
    switchBuilderSideTab('inspector');
    U.showToast({ title: 'Widget Ditambahkan', message: meta.label + ' masuk ke kanvas.', type: 'success', duration: 1500 });
  }

  function openCmsBuilder(pageId) {
    var found = (Store.getState().cmsPages || []).find(function (x) { return x.id === pageId; });
    if (!found) return;
    cmsBuilderState.page = JSON.parse(JSON.stringify(found));
    cmsBuilderState.selectedSectionId = (cmsBuilderState.page.sections && cmsBuilderState.page.sections[0])
      ? cmsBuilderState.page.sections[0].id
      : null;

    $('#cms-list-view').addClass('hidden');
    $('#cms-builder-view').removeClass('hidden');
    $('#cms-widget-search').val('');
    cmsWidgetSearchQuery = '';

    renderWidgetCatalog();
    syncBuilderHeader();
    renderBuilderSettings();
    renderBuilderCanvas();
    renderBuilderInspector();
    switchBuilderSideTab('widgets');
  }

  function saveCurrentBuilderPage(targetStatus) {
    var p = cmsBuilderState.page;
    if (!p) return;
    if (!String(p.title || '').trim()) {
      U.showToast({ title: 'Judul Kosong', message: 'Lengkapi judul halaman di tab Page & Pixel.', type: 'warning' });
      switchBuilderSideTab('settings');
      return;
    }
    p.status = targetStatus;
    var saved = Store.upsertCmsPage(p);
    cmsBuilderState.page = JSON.parse(JSON.stringify(saved));
    syncBuilderHeader();
    renderBuilderSettings();
    hydrateCmsPages();
    U.showToast({
      title: targetStatus === 'Published' ? 'Halaman Berhasil Dipublish!' : 'Draft Disimpan',
      message: saved.title + ' (' + saved.slug + ') tersimpan.',
      type: targetStatus === 'Published' ? 'success' : 'info'
    });
  }

  global.AuraViews.handlers['cms-pages'] = function () {
    $('#cms-builder-view').addClass('hidden');
    $('#cms-list-view').removeClass('hidden');
    hydrateCmsPages();

    $('.cms-filter-btn').off('click').on('click', function () {
      cmsFilterStatus = $(this).data('status');
      $('.cms-filter-btn').removeClass('btn-primary').addClass('btn-secondary');
      $(this).removeClass('btn-secondary').addClass('btn-primary');
      hydrateCmsPages();
    });

    $('#btn-cms-frontend-guide').off('click').on('click', function () {
      openFrontendGuideModal(null);
    });

    $('#btn-new-cms-page').off('click').on('click', function () {
      U.openModal({
        title: 'Buat Halaman CMS Baru (Elementor)',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            U.renderImageUploadField({ id: 'cms-new-cover', label: 'Featured Image Halaman', value: Data.ASSET_IMAGES.skincareSerum, hint: 'Thumbnail cover halaman' }) +
            '<div><label class="form-label">Judul Halaman</label><input id="cms-pg-title" type="text" class="form-input" placeholder="Misal: Promo Ramadhan Special" /></div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="form-label">URL Slug</label><input id="cms-pg-slug" type="text" class="form-input font-mono" placeholder="/promo-ramadhan" /></div>' +
              '<div><label class="form-label">Template Awal</label><select id="cms-pg-tpl" class="form-select"><option>Landing Page</option><option>Showcase Story</option><option>Promo Campaign</option><option>Legal Document</option><option>Support Guide</option></select></div>' +
            '</div>' +
            '<div><label class="form-label">Deskripsi SEO Singkat</label><textarea id="cms-pg-seo" class="form-textarea h-16" placeholder="Deskripsi halaman untuk preview &amp; pencarian..."></textarea></div>' +
          '</div>',
        footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Batal</button><button type="button" id="cms-pg-create-btn" class="btn btn-primary btn-sm">Buat &amp; Buka Elementor Builder</button>'
      });
      var coverUp = U.bindImageUploadField('cms-new-cover');
      $('#cms-pg-title').off('input').on('input', function () {
        $('#cms-pg-slug').val('/' + U.slugify($(this).val()));
      });
      $('#cms-pg-create-btn').off('click').on('click', function () {
        var title = String($('#cms-pg-title').val() || '').trim();
        if (!title) {
          U.showToast({ title: 'Judul Wajib Diisi', message: 'Masukkan judul halaman baru.', type: 'warning' });
          return;
        }
        var rawSlug = String($('#cms-pg-slug').val() || '/' + U.slugify(title)).trim();
        var cleanSlug = rawSlug.charAt(0) === '/' ? rawSlug : '/' + rawSlug;
        var tpl = String($('#cms-pg-tpl').val() || 'Landing Page');
        var newPage = Store.upsertCmsPage({
          id: 'pg-' + Date.now(),
          title: title,
          slug: cleanSlug,
          template: tpl,
          status: 'Draft',
          author: Store.getState().currentClient.adminName,
          featuredImage: coverUp.getValue() || Data.ASSET_IMAGES.skincareSerum,
          seoTitle: title,
          seoDescription: String($('#cms-pg-seo').val() || ''),
          sections: [
            {
              id: 'sec-' + Date.now(),
              type: tpl === 'Legal Document' ? 'richtext' : 'hero',
              settings: tpl === 'Legal Document'
                ? { heading: title, html: '<p>Silakan edit isi dokumen halaman ini menggunakan Rich Text Editor.</p>' }
                : Object.assign(getWidgetMeta('hero').defaultSettings(), { heading: title })
            }
          ]
        });
        U.closeModal();
        hydrateCmsPages();
        openCmsBuilder(newPage.id);
      });
    });

    $('#table-cms-pages').off('click')
      .on('click', '.cms-edit-btn', function () { openCmsBuilder($(this).data('id')); })
      .on('click', '.cms-preview-btn', function () {
        var id = $(this).data('id');
        var pg = (Store.getState().cmsPages || []).find(function (x) { return x.id === id; });
        openCmsPagePreviewModal(pg);
      })
      .on('click', '.cms-export-btn', function () {
        var id = $(this).data('id');
        var pg = (Store.getState().cmsPages || []).find(function (x) { return x.id === id; });
        openFrontendGuideModal(pg);
      })
      .on('click', '.cms-toggle-pub-btn', function () {
        Store.togglePublishCmsPage($(this).data('id'));
        hydrateCmsPages();
        U.showToast({ title: 'Status Halaman Diperbarui', message: 'Status publikasi berhasil diubah.', type: 'success', duration: 1800 });
      })
      .on('click', '.cms-dup-btn', function () {
        var id = $(this).data('id');
        var pg = (Store.getState().cmsPages || []).find(function (x) { return x.id === id; });
        if (!pg) return;
        var copy = JSON.parse(JSON.stringify(pg));
        copy.id = 'pg-' + Date.now();
        copy.title = pg.title + ' (Salinan)';
        copy.slug = pg.slug + '-copy';
        copy.status = 'Draft';
        Store.upsertCmsPage(copy);
        hydrateCmsPages();
        U.showToast({ title: 'Halaman Diduplikasi', message: copy.title + ' dibuat sebagai Draft.', type: 'success' });
      })
      .on('click', '.cms-del-btn', function () {
        var id = $(this).data('id');
        var pg = (Store.getState().cmsPages || []).find(function (x) { return x.id === id; });
        U.confirmAction({
          title: 'Hapus Halaman CMS?',
          message: 'Halaman "' + (pg ? pg.title : id) + '" beserta seluruh blok Elementor-nya akan dihapus permanen.',
          confirmText: 'Ya, Hapus',
          danger: true,
          onConfirm: function () {
            Store.deleteCmsPage(id);
            hydrateCmsPages();
            U.showToast({ title: 'Halaman Dihapus', message: 'Halaman berhasil dihapus dari CMS.', type: 'info' });
          }
        });
      });

    // Builder Top & Sidebar Controls
    $('#cms-bld-back').off('click').on('click', function () {
      $('#cms-builder-view').addClass('hidden');
      $('#cms-list-view').removeClass('hidden');
      hydrateCmsPages();
    });
    $('.cms-bld-side-tab').off('click').on('click', function () { switchBuilderSideTab($(this).data('tab')); });
    $('.cms-bld-device-btn').off('click').on('click', function () {
      var dev = $(this).data('device');
      cmsBuilderState.device = dev;
      $('.cms-bld-device-btn').removeClass('bg-primary text-white').addClass('text-muted hover:text-text');
      $(this).removeClass('text-muted hover:text-text').addClass('bg-primary text-white');
      $('#cms-bld-viewport').removeClass('device-desktop device-tablet device-mobile').addClass('device-' + dev);
    });
    $('#cms-bld-frontend-guide-btn').off('click').on('click', function () { openFrontendGuideModal(cmsBuilderState.page); });
    $('#cms-bld-preview-btn').off('click').on('click', function () { openCmsPagePreviewModal(cmsBuilderState.page); });
    $('#cms-bld-save-draft-btn').off('click').on('click', function () { saveCurrentBuilderPage('Draft'); });
    $('#cms-bld-publish-btn').off('click').on('click', function () { saveCurrentBuilderPage('Published'); });
    $('#cms-bld-add-bottom-btn').off('click').on('click', function () { switchBuilderSideTab('widgets'); });

    $('#cms-widget-search').off('input').on('input', function () {
      cmsWidgetSearchQuery = $(this).val() || '';
      renderWidgetCatalog();
    });

    // Widget Catalog: Click OR Drag Start from Left Sidebar -> Right Canvas
    $('#cms-widget-catalog')
      .off('click dragstart dragend')
      .on('click', '.cms-add-widget-btn', function () {
        addSectionToBuilder($(this).data('type'));
      })
      .on('dragstart', '.cms-add-widget-btn', function (e) {
        var wType = $(this).data('type');
        cmsBuilderState.dragSource = 'widget';
        cmsBuilderState.dragWidgetType = wType;
        cmsBuilderState.dragIndex = null;
        if (e.originalEvent && e.originalEvent.dataTransfer) {
          e.originalEvent.dataTransfer.effectAllowed = 'copy';
          e.originalEvent.dataTransfer.setData('text/plain', 'widget:' + wType);
        }
        $('#cms-bld-viewport').addClass('is-drop-ready');
      })
      .on('dragend', '.cms-add-widget-btn', function () {
        $('#cms-bld-viewport').removeClass('is-drop-ready');
        $('.cms-bld-section, #cms-bld-dropzone').removeClass('is-drag-over');
        cmsBuilderState.dragSource = null;
        cmsBuilderState.dragWidgetType = null;
      });

    // Canvas Section Interactions + Slider Preview Controls
    $('#cms-bld-canvas').off('click')
      .on('click', '.cms-slider-nav-btn', function (e) {
        e.stopPropagation();
        var sid = $(this).data('sec-id');
        var dir = Number($(this).data('dir')) || 1;
        var secObj = (cmsBuilderState.page.sections || []).find(function (x) { return x.id === sid; });
        var st = secObj ? (secObj.settings || {}) : {};
        var count = Math.max(1, [
          st.slide1Title || st.slide1Img,
          st.slide2Title || st.slide2Img,
          st.slide3Title || st.slide3Img
        ].filter(Boolean).length);
        var cur = Number(cmsBuilderState.sliderIndexMap[sid] || 0);
        cmsBuilderState.sliderIndexMap[sid] = (cur + dir + count) % count;
        renderBuilderCanvas();
      })
      .on('click', '.cms-slider-dot-btn', function (e) {
        e.stopPropagation();
        var sid = $(this).data('sec-id');
        cmsBuilderState.sliderIndexMap[sid] = Number($(this).data('slide')) || 0;
        renderBuilderCanvas();
      })
      .on('click', '.cms-bld-section', function (e) {
        if ($(e.target).closest('.cms-bld-section-controls').length) return;
        cmsBuilderState.selectedSectionId = $(this).data('sec-id');
        renderBuilderCanvas();
        renderBuilderInspector();
        switchBuilderSideTab('inspector');
      })
      .on('click', '.cms-sec-up-btn', function (e) {
        e.stopPropagation();
        var sid = $(this).data('sec-id');
        var arr = cmsBuilderState.page.sections;
        var idx = arr.findIndex(function (x) { return x.id === sid; });
        if (idx > 0) {
          var tmp = arr[idx - 1];
          arr[idx - 1] = arr[idx];
          arr[idx] = tmp;
          renderBuilderCanvas();
        }
      })
      .on('click', '.cms-sec-down-btn', function (e) {
        e.stopPropagation();
        var sid = $(this).data('sec-id');
        var arr = cmsBuilderState.page.sections;
        var idx = arr.findIndex(function (x) { return x.id === sid; });
        if (idx >= 0 && idx < arr.length - 1) {
          var tmp = arr[idx + 1];
          arr[idx + 1] = arr[idx];
          arr[idx] = tmp;
          renderBuilderCanvas();
        }
      })
      .on('click', '.cms-sec-dup-btn', function (e) {
        e.stopPropagation();
        var sid = $(this).data('sec-id');
        var arr = cmsBuilderState.page.sections;
        var idx = arr.findIndex(function (x) { return x.id === sid; });
        if (idx >= 0) {
          var clone = JSON.parse(JSON.stringify(arr[idx]));
          clone.id = 'sec-' + Date.now();
          arr.splice(idx + 1, 0, clone);
          cmsBuilderState.selectedSectionId = clone.id;
          renderBuilderCanvas();
          renderBuilderInspector();
        }
      })
      .on('click', '.cms-sec-del-btn', function (e) {
        e.stopPropagation();
        var sid = $(this).data('sec-id');
        cmsBuilderState.page.sections = cmsBuilderState.page.sections.filter(function (x) { return x.id !== sid; });
        if (cmsBuilderState.selectedSectionId === sid) {
          cmsBuilderState.selectedSectionId = cmsBuilderState.page.sections[0] ? cmsBuilderState.page.sections[0].id : null;
        }
        renderBuilderCanvas();
        renderBuilderInspector();
      });

    // Drag & Drop onto Right Canvas (Both Sidebar Widgets & Section Reordering)
    $('#cms-bld-canvas')
      .off('dragstart dragover dragleave drop dragend')
      .on('dragstart', '.cms-bld-section', function (e) {
        cmsBuilderState.dragSource = 'section';
        cmsBuilderState.dragIndex = Number($(this).data('idx'));
        cmsBuilderState.dragWidgetType = null;
        if (e.originalEvent && e.originalEvent.dataTransfer) {
          e.originalEvent.dataTransfer.effectAllowed = 'move';
          e.originalEvent.dataTransfer.setData('text/plain', 'section:' + cmsBuilderState.dragIndex);
        }
        $(this).addClass('is-dragging');
      })
      .on('dragover', '.cms-bld-section', function (e) {
        e.preventDefault();
        $(this).addClass('is-drag-over');
      })
      .on('dragleave', '.cms-bld-section', function () {
        $(this).removeClass('is-drag-over');
      })
      .on('drop', '.cms-bld-section', function (e) {
        e.preventDefault();
        e.stopPropagation();
        $(this).removeClass('is-drag-over');
        $('#cms-bld-viewport').removeClass('is-drop-ready');
        var targetIdx = Number($(this).data('idx'));

        if (cmsBuilderState.dragSource === 'widget' && cmsBuilderState.dragWidgetType) {
          addSectionToBuilder(cmsBuilderState.dragWidgetType, targetIdx);
        } else if (cmsBuilderState.dragSource === 'section') {
          var fromIdx = cmsBuilderState.dragIndex;
          if (fromIdx !== null && !isNaN(fromIdx) && fromIdx !== targetIdx) {
            var arr = cmsBuilderState.page.sections;
            var moved = arr.splice(fromIdx, 1)[0];
            arr.splice(targetIdx, 0, moved);
            renderBuilderCanvas();
          }
        }
        cmsBuilderState.dragSource = null;
        cmsBuilderState.dragWidgetType = null;
        cmsBuilderState.dragIndex = null;
      })
      .on('dragover', function (e) {
        if (!$(e.target).closest('.cms-bld-section').length) {
          e.preventDefault();
        }
      })
      .on('drop', function (e) {
        if ($(e.target).closest('.cms-bld-section').length) return;
        e.preventDefault();
        $('#cms-bld-viewport').removeClass('is-drop-ready');
        if (cmsBuilderState.dragSource === 'widget' && cmsBuilderState.dragWidgetType) {
          addSectionToBuilder(cmsBuilderState.dragWidgetType);
          cmsBuilderState.dragSource = null;
          cmsBuilderState.dragWidgetType = null;
        }
      })
      .on('dragend', '.cms-bld-section', function () {
        $(this).removeClass('is-dragging');
        $('.cms-bld-section, #cms-bld-dropzone').removeClass('is-drag-over');
        $('#cms-bld-viewport').removeClass('is-drop-ready');
        cmsBuilderState.dragSource = null;
        cmsBuilderState.dragIndex = null;
      });

    $('#cms-bld-dropzone')
      .off('dragover dragleave drop')
      .on('dragover', function (e) {
        e.preventDefault();
        $(this).addClass('is-drag-over');
      })
      .on('dragleave', function () {
        $(this).removeClass('is-drag-over');
      })
      .on('drop', function (e) {
        e.preventDefault();
        $(this).removeClass('is-drag-over');
        $('#cms-bld-viewport').removeClass('is-drop-ready');
        if (cmsBuilderState.dragSource === 'widget' && cmsBuilderState.dragWidgetType) {
          addSectionToBuilder(cmsBuilderState.dragWidgetType);
        } else if (cmsBuilderState.dragSource === 'section' && cmsBuilderState.dragIndex !== null) {
          var arr = cmsBuilderState.page.sections;
          var moved = arr.splice(cmsBuilderState.dragIndex, 1)[0];
          arr.push(moved);
          renderBuilderCanvas();
        }
        cmsBuilderState.dragSource = null;
        cmsBuilderState.dragWidgetType = null;
        cmsBuilderState.dragIndex = null;
      });
  };

  /* ========================================================================
     13. ABOUT US CMS
     ======================================================================== */
  global.AuraViews.handlers['about-cms'] = function () {
    var client = Store.getState().currentClient;
    $('#about-leader-avatar').attr('src', client.aboutAvatar || Data.ASSET_IMAGES.adminAvatar);
    $('#about-leader-name').text(client.adminName);
    $('#about-leader-role').text(client.adminRole + ' · ' + client.name);
    $('#about-banner-host').html(
      U.renderImageUploadField({
        id: 'about-banner-img',
        label: 'Brand Story Banner Image',
        value: client.aboutBanner || Data.ASSET_IMAGES.skincareSerum,
        hint: 'Upload gambar hero halaman About Us'
      })
    );
    var aboutBannerUp = U.bindImageUploadField('about-banner-img', function (url) {
      var cur = Store.getState().currentClient;
      Store.setState({ currentClient: Object.assign({}, cur, { aboutBanner: url }) });
    });

    $('#about-leader-upload-btn, #about-leader-avatar').off('click').on('click', function () {
      $('#about-leader-file').trigger('click');
    });
    $('#about-leader-file').off('change').on('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      U.readImageFileAsDataUrl(file, 480, function (dataUrl) {
        $('#about-leader-avatar').attr('src', dataUrl);
        var cur = Store.getState().currentClient;
        Store.setState({ currentClient: Object.assign({}, cur, { aboutAvatar: dataUrl }) });
        U.showToast({ title: 'Foto Leader Diperbarui', message: 'Foto profil leadership tersimpan.', type: 'success' });
      });
    });

    $('#btn-publish-about').off('click').on('click', function () {
      var cur = Store.getState().currentClient;
      Store.setState({ currentClient: Object.assign({}, cur, { aboutBanner: aboutBannerUp.getValue() }) });
      U.showToast({ title: 'About Page Published', message: 'Brand story, foto & leadership bio saved.', type: 'success' });
    });
  };

  /* ========================================================================
     14. FAQ ACCORDION
     ======================================================================== */
  function hydrateFaqDom() {
    var faqs = Store.getState().faqs;
    $('#faq-accordion-list').html(faqs.map(function (f) {
      return (
        '<div class="card p-4 space-y-2">' +
          '<div class="flex items-start justify-between gap-3">' +
            '<div><span class="badge badge-primary mb-1">' + U.escapeHtml(f.category) + '</span><h3 class="font-bold text-sm text-text">' + U.escapeHtml(f.question) + '</h3></div>' +
            '<button type="button" class="faq-del-btn text-xs text-rose-500 hover:underline" data-id="' + f.id + '">Delete</button>' +
          '</div>' +
          '<p class="text-xs text-muted leading-relaxed">' + U.escapeHtml(f.answer) + '</p>' +
        '</div>'
      );
    }).join(''));
  }

  global.AuraViews.handlers.faq = function () {
    hydrateFaqDom();
    $('#btn-add-faq').off('click').on('click', function () {
      U.openModal({
        title: 'Add FAQ Question',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            '<div><label class="form-label">Question</label><input id="fq-q" type="text" class="form-input" placeholder="How do loyalty points expire?" /></div>' +
            '<div><label class="form-label">Category</label><input id="fq-c" type="text" class="form-input" value="Loyalty &amp; POS" /></div>' +
            '<div><label class="form-label">Answer</label><textarea id="fq-a" class="form-textarea h-24"></textarea></div>' +
          '</div>',
        footerHtml: '<button type="button" id="fq-save" class="btn btn-primary btn-sm">Add FAQ</button>'
      });
      $('#fq-save').on('click', function () {
        var q = String($('#fq-q').val() || '').trim();
        if (!q) return;
        Store.setState({ faqs: Store.getState().faqs.concat([{ id: 'faq-' + Date.now(), question: q, category: String($('#fq-c').val() || 'General'), answer: String($('#fq-a').val() || ''), status: 'Published', order: 9 }]) });
        U.closeModal();
        hydrateFaqDom();
        U.showToast({ title: 'FAQ Added', message: 'Question added to Help Center.', type: 'success' });
      });
    });
    $('#faq-accordion-list').off('click', '.faq-del-btn').on('click', '.faq-del-btn', function () {
      var id = $(this).data('id');
      Store.setState({ faqs: Store.getState().faqs.filter(function (f) { return f.id !== id; }) });
      hydrateFaqDom();
    });
  };

  /* ========================================================================
     15. MEDIA LIBRARY
     ======================================================================== */
  function hydrateMediaDom() {
    var list = Store.getState().mediaAssets || [];
    $('#media-grid').html(list.map(function (m) {
      return (
        '<div class="card overflow-hidden flex flex-col">' +
          '<div class="aspect-square bg-surface-subtle overflow-hidden"><img src="' + m.url + '" alt="' + U.escapeHtml(m.name) + '" class="w-full h-full object-cover" /></div>' +
          '<div class="p-3 space-y-2">' +
            '<div class="font-bold text-xs text-text truncate">' + U.escapeHtml(m.name) + '</div>' +
            '<div class="flex items-center justify-between text-[11px] text-muted"><span>' + U.escapeHtml(m.size) + '</span>' +
            '<button type="button" class="med-copy-btn text-primary font-semibold hover:underline" data-url="' + U.escapeHtml(m.url) + '">Copy Path</button></div>' +
          '</div>' +
        '</div>'
      );
    }).join(''));
  }

  global.AuraViews.handlers.media = function () {
    hydrateMediaDom();
    $('#btn-upload-media-trigger, #media-dropzone').off('click').on('click', function () {
      $('#media-file-input').trigger('click');
    });
    $('#media-file-input').off('change').on('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      U.readImageFileAsDataUrl(file, 720, function (dataUrl) {
        Store.addMediaAsset({
          id: 'med-' + Date.now(),
          name: file.name,
          size: Math.max(1, Math.round(file.size / 1024)) + ' KB',
          url: dataUrl
        });
        hydrateMediaDom();
        U.showToast({ title: 'Image Uploaded', message: file.name + ' added to gallery.', type: 'success' });
      });
    });
    $('#media-grid').off('click', '.med-copy-btn').on('click', '.med-copy-btn', function () {
      var url = $(this).data('url');
      if (navigator.clipboard) navigator.clipboard.writeText(url);
      U.showToast({ title: 'Path Copied', message: 'Image URL / Data copied.', type: 'info' });
    });
  };

  /* ========================================================================
     16. BACKUP & EXPORT JSON
     ======================================================================== */
  function hydrateBackupDom() {
    var backups = Store.getState().backups;
    $('#bk-kpi-count').text(String(backups.length));
    if (backups.length) $('#bk-kpi-last').text(backups[0].date);
    U.destroyDataTable('#table-backups');
    $('#backups-tbody').html(backups.map(function (b) {
      return (
        '<tr>' +
          '<td class="font-mono font-bold text-xs text-primary">' + U.escapeHtml(b.filename) + '</td>' +
          '<td class="text-xs text-muted">' + U.escapeHtml(b.date) + '</td>' +
          '<td class="font-mono text-xs">' + U.escapeHtml(b.size) + '</td>' +
          '<td class="text-xs">' + b.tablesCount + ' modules</td>' +
          '<td><span class="badge badge-neutral">' + U.escapeHtml(b.type) + '</span></td>' +
          '<td><span class="badge badge-success">' + U.escapeHtml(b.status) + '</span></td>' +
          '<td class="text-right"><button type="button" class="bk-dl-btn btn btn-secondary btn-sm text-xs" data-name="' + U.escapeHtml(b.filename) + '">Download JSON</button></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-backups', { columnDefs: [{ orderable: false, targets: [6] }] });
  }

  global.AuraViews.handlers.backup = function () {
    hydrateBackupDom();
    $('#btn-generate-backup').off('click').on('click', function () {
      var payload = Store.exportAllDataPayload();
      var fname = 'auramaster_backup_' + new Date().toISOString().slice(0, 10) + '.json';
      U.downloadJSON(fname, payload);
      var newBk = { id: 'bk-' + Date.now(), filename: fname, date: new Date().toISOString().slice(0, 19).replace('T', ' '), size: Math.round(JSON.stringify(payload).length / 1024) + ' KB', tablesCount: 11, status: 'Completed', type: 'Manual' };
      Store.setState({ backups: [newBk].concat(Store.getState().backups) });
      hydrateBackupDom();
      U.showToast({ title: 'JSON Backup Exported', message: fname + ' downloaded.', type: 'success' });
    });
    $('#table-backups').off('click', '.bk-dl-btn').on('click', '.bk-dl-btn', function () {
      U.downloadJSON($(this).data('name'), Store.exportAllDataPayload());
    });
    $('#backup-restore-input').off('change').on('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var ok = Store.importAllDataPayload(JSON.parse(ev.target.result));
          if (ok) U.showToast({ title: 'Database Restored', message: 'Snapshot JSON loaded into LocalStorage.', type: 'success' });
        } catch (err) {
          U.showToast({ title: 'Invalid JSON', message: 'Selected file is not a valid AuraMaster backup.', type: 'danger' });
        }
      };
      reader.readAsText(file);
    });
    $('#btn-backup-reset-demo').off('click').on('click', function () {
      U.confirmAction({
        title: 'Reset All Demo Data?',
        message: 'Clear LocalStorage and restore original sample catalog, orders, and loyalty points?',
        confirmText: 'Reset Now',
        isDanger: true,
        onConfirm: function () { Store.resetDemoData(); hydrateBackupDom(); U.showToast({ title: 'Demo Restored', message: 'Default datasets restored.', type: 'info' }); }
      });
    });
  };

  /* ========================================================================
     17. CONTACT INBOX
     ======================================================================== */
  function hydrateInboxDom() {
    var msgs = Store.getState().messages;
    var badgeCls = { Unread: 'badge-warning', Read: 'badge-neutral', Replied: 'badge-success' };
    U.destroyDataTable('#table-contact-inbox');
    $('#contact-inbox-tbody').html(msgs.map(function (m) {
      return (
        '<tr>' +
          '<td><div class="font-bold text-xs text-text">' + U.escapeHtml(m.sender) + '</div><div class="text-[11px] text-muted">' + U.escapeHtml(m.email) + '</div></td>' +
          '<td><div class="font-semibold text-xs text-text">' + U.escapeHtml(m.subject) + '</div><div class="text-[11px] text-muted truncate max-w-md">' + U.escapeHtml(m.message) + '</div></td>' +
          '<td class="text-xs text-muted">' + U.escapeHtml(m.date) + '</td>' +
          '<td><span class="badge ' + (badgeCls[m.status] || 'badge-neutral') + '">' + U.escapeHtml(m.status) + '</span></td>' +
          '<td class="text-right"><button type="button" class="msg-view-btn btn btn-secondary btn-sm text-xs" data-id="' + m.id + '">Read &amp; Reply</button></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-contact-inbox', { columnDefs: [{ orderable: false, targets: [4] }] });
  }

  global.AuraViews.handlers.contact = function () {
    hydrateInboxDom();
    $('#btn-mark-inbox-read').off('click').on('click', function () {
      Store.setState({ messages: Store.getState().messages.map(function (m) { return Object.assign({}, m, { status: 'Read' }); }) });
      hydrateInboxDom();
    });
    $('#table-contact-inbox').off('click', '.msg-view-btn').on('click', '.msg-view-btn', function () {
      var id = $(this).data('id');
      var m = Store.getState().messages.find(function (x) { return x.id === id; });
      if (!m) return;
      U.openModal({
        title: m.subject,
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            '<div class="p-3 bg-surface-subtle rounded-lg border border-border"><strong>From:</strong> ' + U.escapeHtml(m.sender) + ' (' + U.escapeHtml(m.email) + ')</div>' +
            '<p class="leading-relaxed text-text">' + U.escapeHtml(m.message) + '</p>' +
            '<div><label class="form-label">Quick Reply</label><textarea id="msg-reply-txt" class="form-textarea h-20" placeholder="Write response..."></textarea></div>' +
          '</div>',
        footerHtml: '<button type="button" id="msg-send-reply" class="btn btn-primary btn-sm">Send Reply</button>'
      });
      $('#msg-send-reply').on('click', function () {
        Store.setState({ messages: Store.getState().messages.map(function (x) { return x.id === id ? Object.assign({}, x, { status: 'Replied' }) : x; }) });
        U.closeModal();
        hydrateInboxDom();
        U.showToast({ title: 'Reply Sent', message: 'Response logged for ' + m.sender, type: 'success' });
      });
    });
  };

  /* ========================================================================
     18. ACTIVITY LOGS
     ======================================================================== */
  global.AuraViews.handlers['activity-logs'] = function () {
    var logs = Store.getState().logs;
    $('#activity-logs-tbody').html(logs.map(function (l) {
      return (
        '<tr>' +
          '<td class="font-mono text-xs text-muted">' + U.escapeHtml(l.date) + '</td>' +
          '<td class="font-semibold text-xs text-text">' + U.escapeHtml(l.user) + '</td>' +
          '<td><span class="badge badge-neutral">' + U.escapeHtml(l.module) + '</span></td>' +
          '<td class="text-xs">' + U.escapeHtml(l.action) + '</td>' +
          '<td class="text-xs text-muted">' + U.escapeHtml(l.ip) + '</td>' +
          '<td><span class="badge ' + (l.status === 'Success' ? 'badge-success' : 'badge-warning') + '">' + U.escapeHtml(l.status) + '</span></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-activity-logs', { order: [[0, 'desc']] });

    $('#btn-export-logs-csv').off('click').on('click', function () {
      var rows = Store.getState().logs.map(function (l) { return [l.date, l.user, l.module, l.action, l.status]; });
      U.downloadCSV('auramaster_audit_logs.csv', ['Timestamp', 'User', 'Module', 'Action', 'Status'], rows);
    });
  };

  /* ========================================================================
     19. ADMIN USERS & RBAC
     ======================================================================== */
  var adminUsersList = null;

  function ensureAdminUsersLoaded() {
    if (Array.isArray(adminUsersList)) return adminUsersList;
    var loaded = Data.parseAdminUsers(document.getElementById('app-main-content'));
    adminUsersList = Array.isArray(loaded) ? loaded.slice() : [];
    return adminUsersList;
  }

  function hydrateUsersDom() {
    var list = ensureAdminUsersLoaded();
    U.destroyDataTable('#table-admin-users');
    $('#admin-users-tbody').html(list.map(function (u) {
      return (
        '<tr>' +
          '<td><div class="flex items-center gap-2.5"><img src="' + U.escapeHtml(u.avatar || Data.ASSET_IMAGES.adminAvatar) + '" class="w-8 h-8 rounded-full object-cover border border-border shrink-0" />' +
          '<div><div class="font-bold text-xs text-text">' + U.escapeHtml(u.name) + '</div><div class="text-[11px] text-muted">' + U.escapeHtml(u.email) + '</div></div></div></td>' +
          '<td><span class="badge badge-primary">' + U.escapeHtml(u.role) + '</span></td>' +
          '<td><span class="badge ' + (u.twoFa === 'Enabled' ? 'badge-success' : 'badge-warning') + '">' + U.escapeHtml(u.twoFa) + '</span></td>' +
          '<td class="text-xs text-muted">' + U.escapeHtml(u.active) + '</td>' +
          '<td><span class="badge badge-success">' + U.escapeHtml(u.status) + '</span></td>' +
          '<td class="text-right"><button type="button" class="usr-del-btn btn btn-ghost btn-sm text-rose-500 text-xs" data-id="' + u.id + '">Remove</button></td>' +
        '</tr>'
      );
    }).join(''));
    U.initDataTable('#table-admin-users', { columnDefs: [{ orderable: false, targets: [5] }] });
  }

  global.AuraViews.handlers['users-roles'] = function () {
    hydrateUsersDom();
    $('#btn-invite-admin').off('click').on('click', function () {
      U.openModal({
        title: 'Invite Staff Member',
        size: 'md',
        bodyHtml:
          '<div class="space-y-3 text-xs">' +
            U.renderImageUploadField({ id: 'iu-avatar', label: 'Foto Profil Staff', value: Data.ASSET_IMAGES.adminAvatar, square: true, hint: 'Upload foto staff / kasir' }) +
            '<div><label class="form-label">Staff Name</label><input id="iu-name" type="text" class="form-input" placeholder="Budi Kasir" /></div>' +
            '<div><label class="form-label">Work Email</label><input id="iu-email" type="email" class="form-input" placeholder="budi@store.id" /></div>' +
            '<div><label class="form-label">Assigned Role</label><select id="iu-role" class="form-select"><option>POS Cashier</option><option>Store Manager</option><option>Content Editor</option><option>Super Admin</option></select></div>' +
          '</div>',
        footerHtml: '<button type="button" id="iu-save" class="btn btn-primary btn-sm">Send Invite</button>'
      });
      var staffAvatarUp = U.bindImageUploadField('iu-avatar');
      $('#iu-save').on('click', function () {
        var name = String($('#iu-name').val() || '').trim();
        if (!name) return;
        adminUsersList.push({
          id: 'u-' + Date.now(),
          name: name,
          email: String($('#iu-email').val() || 'staff@store.id'),
          role: String($('#iu-role').val()),
          twoFa: 'Pending',
          active: 'Invited',
          status: 'Active',
          avatar: staffAvatarUp.getValue() || Data.ASSET_IMAGES.adminAvatar
        });
        U.closeModal();
        hydrateUsersDom();
        U.showToast({ title: 'Staff Invited', message: name + ' added to directory.', type: 'success' });
      });
    });
    $('#table-admin-users').off('click', '.usr-del-btn').on('click', '.usr-del-btn', function () {
      var id = $(this).data('id');
      adminUsersList = adminUsersList.filter(function (u) { return u.id !== id; });
      hydrateUsersDom();
    });
  };

  /* ========================================================================
     20. WEBSITE SETTINGS (12 TABS)
     ======================================================================== */
  var activeSettingsTab = 'tab-general';

  function getMidtransChannelOptions() {
    return Array.isArray(Data.MIDTRANS_CHANNEL_OPTIONS) ? Data.MIDTRANS_CHANNEL_OPTIONS : [];
  }

  function midtransPhpUrl(action) {
    return U.resolveAppUrl('api/midtrans.php?action=' + encodeURIComponent(action));
  }

  function requestMidtransPhp(action, method, bodyObj) {
    return new Promise(function (resolve, reject) {
      $.ajax({
        url: midtransPhpUrl(action),
        method: method || 'GET',
        contentType: bodyObj ? 'application/json; charset=utf-8' : undefined,
        data: bodyObj ? JSON.stringify(bodyObj) : undefined,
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
        reject(new Error(errThrown || textStatus || 'Gagal menghubungi api/midtrans.php'));
      });
    });
  }

  function hydrateMidtransSettingsTab(showToastFeedback) {
    var $box = $('#settings-midtrans-status-box');
    var $channels = $('#settings-midtrans-channels');
    if (!$box.length) return;

    var channelOptions = getMidtransChannelOptions();
    var enabled = Store.getState().midtransEnabledPayments || channelOptions.map(function (c) { return c.id; });
    $channels.html(channelOptions.map(function (ch) {
      var isOn = enabled.indexOf(ch.id) !== -1;
      return (
        '<label class="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-surface-subtle cursor-pointer hover:border-primary/50 transition-colors">' +
          '<input type="checkbox" class="midtrans-channel-cb w-4 h-4 rounded text-primary" value="' + ch.id + '" ' + (isOn ? 'checked' : '') + ' />' +
          '<span class="font-medium text-text">' + U.escapeHtml(ch.label) + '</span>' +
        '</label>'
      );
    }).join(''));

    requestMidtransPhp('config', 'GET')
      .then(function (cfg) {
        var webhookUrl = window.location.origin + midtransPhpUrl('notification');
        var isReady = Boolean(cfg.configured);

        if ($('#mt-cfg-env').length) {
          $('#mt-cfg-env').val(cfg.isProduction ? 'production' : 'sandbox');
          $('#mt-cfg-merchant').val(cfg.merchantId || '');
          $('#mt-cfg-client-key').val(cfg.clientKey || '');
          $('#mt-cfg-server-key').val('').attr('placeholder', cfg.serverKeyConfigured ? 'Sudah tersimpan (isi untuk mengganti)' : 'SB-Mid-server-... atau Mid-server-...');
        }

        var helpMsg = cfg.keyLooksLikeLabel
          ? '<div class="text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed"><b>Perhatian:</b> <code>M...-DEFAULT-PAYMENT-CLIENT</code> adalah <b>Nama / ID Server Key</b> (simpan di <code>Merchant ID</code>). Untuk <b>Server Key</b>, isi dengan token <code>Mid-server-...</code> (Production) atau <code>SB-Mid-server-...</code> (Sandbox) pada form di bawah atau di <code>backend/midtrans_config.php</code>.</div>'
          : (!isReady
              ? '<div class="text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed">Isi <b>Client Key</b> &amp; <b>Server Key</b> melalui form konfigurasi Midtrans di bawah lalu klik <b>Simpan Key Midtrans</b>, atau atur langsung di <code>backend/midtrans_config.php</code> / file <code>.env</code>.</div>'
              : '<div class="text-[11px] text-emerald-700 dark:text-emerald-300">Server Key &amp; Client Key aktif aman di backend PHP Native (<code>api/midtrans.php</code>). Endpoint Snap &amp; verifikasi signature webhook siap digunakan.</div>');

        $box.html(
          '<div class="p-4 rounded-xl border ' + (isReady ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-amber-500/30 bg-amber-500/5') + ' space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex items-center gap-2">' +
                '<span class="badge ' + (isReady ? 'badge-success' : 'badge-warning') + '">' + (isReady ? 'Midtrans PHP Terhubung' : 'Menunggu Konfigurasi Key') + '</span>' +
                '<span class="badge badge-neutral">Mode: ' + U.escapeHtml(cfg.modeLabel || 'Sandbox') + '</span>' +
              '</div>' +
              (cfg.merchantId ? '<span class="font-mono text-[11px] text-muted">Key/Merchant ID: ' + U.escapeHtml(cfg.merchantId) + '</span>' : '') +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">' +
              '<div class="p-2.5 rounded-lg bg-surface border border-border flex items-center justify-between">' +
                '<span class="font-mono text-muted">Server / Signature Secret Key</span>' +
                '<span class="font-bold ' + ((cfg.signatureSecretConfigured && !cfg.keyLooksLikeLabel) ? 'text-emerald-600' : 'text-amber-600') + '">' + (cfg.keyLooksLikeLabel ? 'Berisi Nama Key' : ((cfg.signatureSecretConfigured || cfg.serverKeyConfigured) ? 'Tersedia di PHP Server' : 'Belum Diatur')) + '</span>' +
              '</div>' +
              '<div class="p-2.5 rounded-lg bg-surface border border-border flex items-center justify-between">' +
                '<span class="font-mono text-muted">Client Key</span>' +
                '<span class="font-bold ' + (cfg.clientKeyConfigured ? 'text-emerald-600' : 'text-amber-600') + '">' + (cfg.clientKeyConfigured ? 'Tersedia di PHP Server' : 'Belum Diatur') + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="p-2.5 rounded-lg bg-surface border border-border space-y-1">' +
              '<div class="text-[10px] font-bold uppercase text-muted">Notification / Webhook URL (Midtrans Dashboard)</div>' +
              '<div class="flex items-center justify-between gap-2">' +
                '<code class="text-[11px] font-mono text-primary truncate">' + U.escapeHtml(webhookUrl) + '</code>' +
                '<button type="button" id="btn-copy-midtrans-webhook" class="btn btn-secondary btn-sm text-[10px] px-2 py-0.5 shrink-0">Copy URL</button>' +
              '</div>' +
            '</div>' +
            helpMsg +
            '<div id="settings-midtrans-live-test-result"></div>' +
          '</div>'
        );

        $('#btn-copy-midtrans-webhook').off('click').on('click', function () {
          copyTextToClipboard(webhookUrl, 'Webhook URL Midtrans');
        });
        if (showToastFeedback) {
          if (!isReady) {
            U.showToast({
              title: 'Konfigurasi Midtrans Belum Lengkap',
              message: 'Isi Client Key & Server Key pada form Midtrans di tab Payment Gateway.',
              type: 'warning'
            });
            return;
          }
          requestMidtransPhp('test', 'POST')
            .then(function (testRes) {
              var $resEl = $('#settings-midtrans-live-test-result');
              if (testRes.ok && testRes.connected) {
                $resEl.html('<div class="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">✓ ' + U.escapeHtml(testRes.message) + '</div>');
                U.showToast({ title: 'Koneksi Midtrans Terverifikasi', message: testRes.message, type: 'success' });
              } else {
                $resEl.html('<div class="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-[11px] font-semibold">✕ ' + U.escapeHtml(testRes.error || 'Otentikasi Midtrans gagal.') + '</div>');
                U.showToast({ title: 'Verifikasi Midtrans Gagal', message: testRes.error || 'Periksa Server Key & mode Sandbox/Production.', type: 'danger', duration: 5000 });
              }
            })
            .catch(function (err) {
              U.showToast({ title: 'Network Error', message: err.message, type: 'danger' });
            });
        }
      })
      .catch(function () {
        $box.html('<div class="p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 text-xs">Gagal memeriksa endpoint <code>api/midtrans.php?action=config</code>.</div>');
      });
  }

  global.AuraViews.handlers.settings = function () {
    var client = Store.getState().currentClient;
    $('#set-general-name').val(client.name);
    $('#set-general-url').val('https://' + client.id + '.store.id');
    $('#set-general-tagline').val(client.tagline);
    $('#set-brand-primary, #set-brand-primary-hex').val(client.primaryColor);
    $('#set-brand-secondary, #set-brand-secondary-hex').val(client.secondaryColor);
    $('#set-seo-title').val(client.name + ' | Official Website & Online Store');
    $('#set-contact-email').val('hello@' + client.id + '.id');

    $('#set-brand-logo-host').html(
      U.renderImageUploadField({
        id: 'set-brand-logo',
        label: 'Logo Toko / Brand (Digunakan juga di Stamp Loyalty)',
        value: client.logoImage || Data.ASSET_IMAGES.artisanCoffee,
        square: true,
        hint: 'Upload logo toko PNG/JPG untuk branding & stempel loyalty'
      })
    );
    var brandLogoUp = U.bindImageUploadField('set-brand-logo');

    hydrateMidtransSettingsTab(false);

    $('#btn-test-midtrans-conn').off('click').on('click', function () {
      hydrateMidtransSettingsTab(true);
    });

    $('#btn-save-midtrans-php-cfg').off('click').on('click', function () {
      var $btn = $(this).prop('disabled', true).text('Menyimpan...');
      requestMidtransPhp('save_config', 'POST', {
        isProduction: String($('#mt-cfg-env').val()) === 'production',
        merchantId: String($('#mt-cfg-merchant').val() || '').trim(),
        clientKey: String($('#mt-cfg-client-key').val() || '').trim(),
        serverKey: String($('#mt-cfg-server-key').val() || '').trim()
      }).then(function (res) {
        $btn.prop('disabled', false).text('Simpan Key Midtrans');
        if (res && res.ok) {
          U.showToast({ title: 'Key Midtrans Disimpan', message: res.message || 'Konfigurasi PHP diperbarui.', type: 'success' });
          hydrateMidtransSettingsTab(false);
        } else {
          U.showToast({ title: 'Gagal Menyimpan', message: (res && res.error) || 'Terjadi kesalahan.', type: 'danger', duration: 5000 });
        }
      }).catch(function (err) {
        $btn.prop('disabled', false).text('Simpan Key Midtrans');
        U.showToast({ title: 'Network Error', message: err.message, type: 'danger' });
      });
    });

    $('#settings-midtrans-channels').off('change', '.midtrans-channel-cb').on('change', '.midtrans-channel-cb', function () {
      var selected = $('.midtrans-channel-cb:checked').map(function () { return String($(this).val()); }).get();
      Store.setState({ midtransEnabledPayments: selected });
      U.showToast({ title: 'Channel Midtrans Diperbarui', message: selected.length + ' metode pembayaran aktif.', type: 'success', duration: 1500 });
    });

    $('.settings-nav-btn').off('click').on('click', function () {
      activeSettingsTab = String($(this).data('tab'));
      $('.settings-nav-btn').removeClass('bg-primary text-white shadow-sm').addClass('text-slate-600 dark:text-slate-400');
      $(this).addClass('bg-primary text-white shadow-sm').removeClass('text-slate-600 dark:text-slate-400');
      $('.settings-panel').addClass('hidden');
      $('#' + activeSettingsTab).removeClass('hidden');
    });

    $('.settings-nav-btn[data-tab="' + activeSettingsTab + '"]').trigger('click');

    $('#set-brand-primary').off('input').on('input', function () {
      var val = String($(this).val());
      $('#set-brand-primary-hex').val(val);
      document.documentElement.style.setProperty('--primary', val);
    });
    $('#set-brand-primary-hex').off('input').on('input', function () {
      var val = String($(this).val());
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        $('#set-brand-primary').val(val);
        document.documentElement.style.setProperty('--primary', val);
      }
    });
    $('#set-brand-secondary').off('input').on('input', function () {
      var val = String($(this).val());
      $('#set-brand-secondary-hex').val(val);
      document.documentElement.style.setProperty('--secondary', val);
    });

    $('#btn-save-all-settings').off('click').on('click', function () {
      var selectedChannels = $('.midtrans-channel-cb:checked').map(function () { return String($(this).val()); }).get();
      var updated = Object.assign({}, Store.getState().currentClient, {
        name: String($('#set-general-name').val() || client.name),
        tagline: String($('#set-general-tagline').val() || client.tagline),
        primaryColor: String($('#set-brand-primary-hex').val() || client.primaryColor),
        secondaryColor: String($('#set-brand-secondary-hex').val() || client.secondaryColor),
        logoImage: brandLogoUp.getValue()
      });
      Store.setState({
        currentClient: updated,
        midtransEnabledPayments: selectedChannels.length ? selectedChannels : Store.getState().midtransEnabledPayments
      });
      Store.applyThemeVariables(updated, Store.getState().theme);
      U.showToast({ title: 'Settings Saved', message: 'Website settings, logo & payment channels saved.', type: 'success' });
    });

    $('#btn-settings-reset-demo').off('click').on('click', function () {
      U.confirmAction({
        title: 'Reset Demo Data?',
        message: 'Restore all LocalStorage settings and records back to original defaults?',
        confirmText: 'Reset Now',
        isDanger: true,
        onConfirm: function () { Store.resetDemoData(); U.showToast({ title: 'Demo Restored', message: 'Settings & datasets reset.', type: 'info' }); }
      });
    });
  };

  /* ========================================================================
     21. UI COMPONENT LIBRARY (UTILITIES)
     ======================================================================== */
  global.AuraViews.handlers.utilities = function () {
    $('.btn-copy-code-snippet').off('click').on('click', function () {
      var snippet = $(this).closest('.ui-component-card').find('.ui-code-snippet').text();
      if (snippet && navigator.clipboard) {
        navigator.clipboard.writeText(snippet);
        U.showToast({ title: 'Code Snippet Copied!', message: 'Paste into your HTML template.', type: 'info' });
      }
    });
    $('#demo-btn-open-modal').off('click').on('click', function () {
      U.openModal({ title: 'Standard UI Modal', size: 'md', bodyHtml: '<p class="text-xs text-muted">Pure HTML5 + jQuery modal with ESC dismissal.</p>', footerHtml: '<button type="button" class="btn btn-secondary btn-sm modal-cancel-btn">Close</button>' });
    });
    $('#demo-toast-success').off('click').on('click', function () { U.showToast({ title: 'Success Notice', message: 'Item updated.', type: 'success' }); });
    $('#demo-toast-warning').off('click').on('click', function () { U.showToast({ title: 'Warning Notice', message: 'Session expiring soon.', type: 'warning' }); });
  };

  /* ========================================================================
     22. AUTH & ERROR PAGES
     ======================================================================== */
  global.AuraViews.initAuth = function (authType) {
    var client = Store.getState().currentClient;
    $('.auth-panel').addClass('hidden');
    $('.auth-panel[data-auth-panel="' + authType + '"]').removeClass('hidden');
    $('.auth-switch-btn').removeClass('bg-primary text-white font-bold').addClass('text-slate-300');
    $('.auth-switch-btn[data-view="' + authType + '"]').addClass('bg-primary text-white font-bold').removeClass('text-slate-300');

    $('.auth-client-initial').text(client.name.charAt(0));
    $('.auth-client-name').text(client.name);
    $('#login-email, #forgot-email').val(client.adminEmail);
    $('#lock-admin-avatar').attr('src', Data.ASSET_IMAGES.adminAvatar);
    $('#lock-admin-name').text(client.adminName);
    $('#lock-admin-role').text(client.adminRole);

    $('#toggle-password-visibility').off('click').on('click', function () {
      var $inp = $('#login-password');
      $inp.attr('type', $inp.attr('type') === 'password' ? 'text' : 'password');
    });
    $('#btn-submit-login').off('click').on('click', function () {
      U.showToast({ title: 'Welcome Back', message: 'Authentication verified. Loading dashboard...', type: 'success' });
      setTimeout(function () { Store.navigate('dashboard'); }, 400);
    });
    $('.btn-social-login').off('click').on('click', function () {
      U.showToast({ title: 'SSO Demo', message: 'Signed in using demo SSO profile.', type: 'info' });
      setTimeout(function () { Store.navigate('dashboard'); }, 400);
    });
    $('#btn-submit-register').off('click').on('click', function () {
      U.showToast({ title: 'Registration Received', message: 'Demo operator account created.', type: 'success' });
      setTimeout(function () { Store.navigate('auth-login'); }, 450);
    });
    $('#btn-submit-forgot').off('click').on('click', function () {
      U.showToast({ title: 'Reset Link Sent', message: 'Instructions prepared.', type: 'info' });
      setTimeout(function () { Store.navigate('auth-login'); }, 450);
    });
    $('#btn-unlock-screen').off('click').on('click', function () {
      U.showToast({ title: 'Screen Unlocked', message: 'Session restored.', type: 'success' });
      Store.navigate('dashboard');
    });
  };
})(window, window.jQuery);
