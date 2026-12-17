export const habitDb = {
  admin_users: [
    { id: 1, username: 'admin', email: 'admin@habitgroup.id', full_name: 'Super Admin Habit Group', role: 'superadmin', is_active: 1 }
  ],

  web_settings: {
    id: 1,
    site_name: 'Habit Group',
    site_tagline: 'Kolektif Gaya Hidup, Kuliner & Ruang Kreatif',
    meta_title: 'Habit Group — Kolektif Gaya Hidup, Kuliner & Ruang Kreatif',
    meta_description: 'Company profile resmi Habit Group yang menaungi Someware Coffee, Habbit Coffee, Ulin Ka Lebak, RM. TOEAN AJAM, Villa Like Ubud, dan Toko Donat Penatu.',
    og_image_url: '/assets/images/artisan_coffee.jpg',
    default_theme: 'dark',
    hq_eyebrow: 'Habit Group HQ',
    hq_location_short: 'Sukabumi · Jawa Barat',
    hq_address: 'Jl. Bhayangkara No. 91, Gunungpuyuh, Kota Sukabumi, Jawa Barat 43122',
    hq_email: 'hello@habitgroup.id',
    hq_phone: '+62 811-9420-100',
    footer_headline: 'Mari bertumbuh bersama Habit Group.',
    footer_cta_label: 'Ajukan Kolaborasi bersama kami',
    footer_copyright: '© 2026 Habit Group Indonesia',
    intro_enabled: 1,
    intro_eyebrow: 'Habit Group Indonesia',
    intro_word_1: 'Habit',
    intro_word_2: 'Group',
    intro_footer_left: 'Sukabumi · Jawa Barat',
    intro_footer_right: 'Welcome to Habit Group',
    intro_bg_image: '/assets/images/artisan_coffee.jpg',
    intro_duration_ms: 2650,
    coming_soon_badge: 'Coming Soon · 2027',
    coming_soon_headline: 'Brand terbaru kami segera hadir.',
    coming_soon_description: 'Konsep listening bar, restoran open-fire, dan penginapan tropis terbaru sedang kami siapkan untuk membuka pintu di Yogyakarta dan Bali.',
    coming_soon_cta_label: 'Ikuti Kabar Pembukaan',
    coming_soon_bg_image: '/assets/images/artisan_coffee.jpg',
    divider_eyebrow: 'Ruang · Cita Rasa · Kebersamaan',
    divider_headline: 'Setiap ruang kami rancang agar selalu terasa hangat untuk pulang.',
    divider_subcopy: 'Dari seduhan kopi pertama di pagi hari hingga jamuan makan malam dan vila tenang—setiap detail hadir untuk menjaga ritme hidup yang lebih bermakna.',
    divider_bg_image: '/assets/images/artisan_coffee.jpg',
    newsletter_eyebrow: 'What’s New',
    newsletter_headline: 'Dapatkan kabar pembukaan brand baru, kolaborasi & agenda kami'
  },

  intro_triptych_cards: [
    { id: 1, setting_id: 1, position_slot: 'left', label: '01 · Ruang Kopi', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 1 },
    { id: 2, setting_id: 1, position_slot: 'center', label: '02 · Alam & Bambu', image_url: '/assets/images/skincare_serum.jpg', sort_order: 2 },
    { id: 3, setting_id: 1, position_slot: 'right', label: '03 · Vila & Rasa', image_url: '/assets/images/fashion_jacket.jpg', sort_order: 3 }
  ],

  page_settings: [
    { id: 1, page_key: 'home', menu_index: '01', nav_label: 'Home', url_path: '/', show_in_topbar: 1, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'Ruang · Rasa · Gaya Hidup', cover_title: 'Habit Group.', cover_subtitle: 'Ruang singgah & cita rasa autentik dalam satu ekosistem.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'Habit Group — Kolektif Gaya Hidup, Kuliner & Ruang Kreatif', seo_description: '', sort_order: 1 },
    { id: 2, page_key: 'brands', menu_index: '02', nav_label: 'Brands', url_path: '/brand', show_in_topbar: 1, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'Our Brands · Habit Group', cover_title: 'Our Brands', cover_subtitle: 'Setiap brand memiliki konsep arsitektur, menu, tim, dan pengalaman yang berbeda.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'Brands — Habit Group Indonesia', seo_description: '', sort_order: 2 },
    { id: 3, page_key: 'about', menu_index: '03', nav_label: 'About', url_path: '/about', show_in_topbar: 1, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'About Us · Sejak 2022', cover_title: 'About Habit Group', cover_subtitle: 'Menghadirkan ruang sosial, kuliner berkualitas, dan layanan hospitality berkelas.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'About — Habit Group Indonesia', seo_description: '', sort_order: 3 },
    { id: 4, page_key: 'journal', menu_index: '04', nav_label: 'Journal', url_path: '/journal', show_in_topbar: 1, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'Editorial & Stories', cover_title: 'Journal', cover_subtitle: 'Cerita seputar arsitektur ruang, kopi spesialti, kuliner, dan budaya urban.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'Journal — Habit Group Indonesia', seo_description: '', sort_order: 4 },
    { id: 5, page_key: 'news-event', menu_index: '05', nav_label: 'News & Event', url_path: '/news-event', show_in_topbar: 1, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'News & Events', cover_title: 'News & Event', cover_subtitle: 'Jadwal acara komunitas, pembukaan cabang baru, dan peluncuran program terbaru.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'News & Event — Habit Group Indonesia', seo_description: '', sort_order: 5 },
    { id: 6, page_key: 'career', menu_index: '06', nav_label: 'Career', url_path: '/career', show_in_topbar: 1, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'Careers · People & Culture', cover_title: 'Career', cover_subtitle: 'Kesempatan berkarier untuk barista, tim kuliner, arsitek ruang, dan kreator.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'Career — Habit Group Indonesia', seo_description: '', sort_order: 6 },
    { id: 7, page_key: 'contact', menu_index: '07', nav_label: 'Contact', url_path: '/contact', show_in_topbar: 0, show_in_menu: 1, show_in_footer: 1, cover_eyebrow: 'Contact & Partnerships', cover_title: 'Contact', cover_subtitle: 'Terhubung dengan tim Habit Group untuk kolaborasi brand, media, maupun kemitraan bisnis.', cover_image: '/assets/images/artisan_coffee.jpg', seo_title: 'Contact — Habit Group Indonesia', seo_description: '', sort_order: 7 }
  ],

  home_sections: [
    { id: 1, section_key: 'hero_cinema', eyebrow: 'Sukabumi · Indonesia', headline: 'Habit Group.', description: 'Ruang singgah & cita rasa autentik dalam satu ekosistem.', cta_label: 'Explore Our Brands', cta_url: '/brands', image_url: '', is_active: 1 },
    { id: 2, section_key: 'our_story', eyebrow: 'Our Story · Sejak 2022', headline: 'Berawal dari satu kedai di Sukabumi, bertumbuh bersama Our Brands', description: 'Habit Group berdiri pada 2022 dengan visi menghadirkan ruang singgah dan kuliner yang autentik.', cta_label: 'Tentang Kami', cta_url: '/about', image_url: '/assets/images/artisan_coffee.jpg', is_active: 1 },
    { id: 3, section_key: 'brand_showcase', eyebrow: 'Habit Group · Hospitality & Lifestyle Group', headline: 'Ragam ruang & rasa, dalam satu ekosistem.', description: 'Menghadirkan kopi spesialti, bakery artisan, kuliner Nusantara, hingga vila alam dari Sukabumi menuju kota-kota di Indonesia.', cta_label: 'Explore Our Brands', cta_url: '/brands', image_url: '', is_active: 1 },
    { id: 4, section_key: 'our_brands_grid', eyebrow: 'Our Brands', headline: 'Portofolio Our Brands di bawah Habit Group', description: '', cta_label: 'Lihat Semua Brand', cta_url: '/brands', image_url: '', is_active: 1 },
    { id: 5, section_key: 'events_updates', eyebrow: 'Events & Updates', headline: 'Agenda & jadwal terbaru', description: '', cta_label: 'Lihat Semua Agenda', cta_url: '/news-event', image_url: '', is_active: 1 },
    { id: 6, section_key: 'habit_journal', eyebrow: 'Habit Journal', headline: 'Cerita di balik ruang & rasa', description: '', cta_label: 'Baca Semua Journal', cta_url: '/journal', image_url: '', is_active: 1 },
    { id: 7, section_key: 'career_split', eyebrow: 'Careers at Habit Group', headline: 'Bangun karier bersama tim di balik setiap brand kami', description: 'Kami selalu membuka kesempatan untuk barista, tim kuliner, arsitek ruang, hingga kreator visual.', cta_label: 'Lihat Lowongan & Lamar', cta_url: '/career', image_url: '/assets/images/artisan_coffee.jpg', is_active: 1 },
    { id: 8, section_key: 'hq_collab_banner', eyebrow: 'Kolaborasi & What’s New', headline: 'Punya ide kolaborasi seru atau penasaran proyek baru kami?', description: 'Mari ngobrol santai bersama tim Habit Group—mulai dari kerja sama merek, lokasi ekspansi, hingga pembaruan agenda lintas kota.', cta_label: 'Halaman Contact Lengkap', cta_url: '/contact', image_url: '', is_active: 1 }
  ],

  brands: [
    {
      id: 1, slug: 'someware-coffee', index_code: '01', logo_variant: 'someware', name: 'Someware Coffee', category: 'kopi-roti', category_label: 'Specialty Coffee · Multi-Use Space',
      tagline: 'Bar kopi brutalist & ruang komunitas serbaguna.',
      short_desc: 'Bar kopi brutalist & ruang komunitas serbaguna di Selabintana, Sukabumi.',
      location: 'Selabintana, Kab. Sukabumi',
      full_address: 'Jl. Selabintana, Sudajaya Girang, Kec. Sukabumi, Kab. Sukabumi, Jawa Barat 43151',
      district_landmarks: 'Koridor Wisata Selabintana · Parkir Luas · Atrium Taman Sejuk',
      coordinates_lat_lng: '-6.8895, 106.9422',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Someware+Coffee+Selabintana+Sukabumi',
      hours: '07.00 — 23.00 WIB', established_year: '2023', phone: '+62 811-9420-101', email: 'hello@somewarecoffee.id', instagram_handle: '@someware.coffee',
      cover_image: '/assets/images/artisan_coffee.jpg',
      history_headline: 'Berdiri di jalur hijau Selabintana sebagai ruang ketiga berkarakter di Sukabumi.',
      history_text: 'Dibuka tahun 2023 di kawasan sejuk Sudajaya Girang, Selabintana, dengan misi menciptakan ruang berkumpul berakustik jernih.',
      about_highlight: 'Someware Coffee hadir di Sukabumi untuk para pekerja kreatif dan komunitas yang mendambakan keleluasaan visual.',
      about_description: 'Seluruh furnitur dapat ditata ulang dalam 30 menit—siap untuk resepsi intim, kelas gerak, maupun peluncuran merek.',
      about_image: '/assets/images/artisan_coffee.jpg',
      atmosphere_tags: 'Industrial Brutalist|Modular Atrium|Acoustic Vinyl Stage',
      crew_quote: '“Kru yang membaca energi ruangan: tenang menjaga fokus saat tamu bekerja, sigap menjadi tuan rumah hangat kala acara berlangsung.”',
      crew_showcase_image: '/assets/images/artisan_coffee.jpg',
      product_section_title: 'Menu Kopi & Paket Ruang',
      versatility_headline: 'Menyesuaikan momen pernikahan, ulang tahun, kelas olahraga & acara privat',
      next_brand_slug: 'habbit-coffee',
      is_featured_home: 1, is_active: 1, sort_order: 1
    },
    {
      id: 2, slug: 'habbit-coffee', index_code: '02', logo_variant: 'habbit', name: 'Habbit Coffee', category: 'kopi-roti', category_label: 'Neighborhood Cafe · Matcha Bar',
      tagline: 'Ritual kopi harian & ruang komunitas pagi.',
      short_desc: 'Kedai kopi neighborhood dengan dua lokasi di Bhayangkara dan Selabintana.',
      location: 'Bhayangkara & Selabintana, Sukabumi',
      full_address: 'Jl. Bhayangkara No. 91, Gunungpuyuh, Kota Sukabumi & Jl. Selabintana, Sukabumi',
      district_landmarks: 'Koridor Pendidikan Bhayangkara · Titik Temu Pelari Pagi',
      coordinates_lat_lng: '-6.9154, 106.9218',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Habbit+Coffee+Bhayangkara+Sukabumi',
      hours: '07.00 — 22.00 WIB', established_year: '2022', phone: '+62 811-9420-102', email: 'hello@habbitcoffee.id', instagram_handle: '@habbit.coffee',
      cover_image: '/assets/images/artisan_coffee.jpg',
      history_headline: 'Cikal bakal lahirnya Habit Group sejak 2022 di Jalan Bhayangkara.',
      history_text: 'Berawal dari keinginan menghadirkan kedai kopi yang buka pukul tujuh pagi untuk pelari, pesepeda, dan pekerja kreatif Sukabumi.',
      about_highlight: 'Habbit Coffee merayakan kesederhanaan ritual pagi lewat seduhan espresso seimbang dan ceremonial matcha.',
      about_description: 'Menjadi tempat singgah harian sebelum beraktivitas maupun ruang diskusi santai selepas kerja.',
      about_image: '/assets/images/artisan_coffee.jpg',
      atmosphere_tags: 'Morning Ritual|Neighborhood Cafe|Matcha Bar',
      crew_quote: '“Setiap cangkir pagi diseduh dengan kecepatan dan kehangatan agar hari tamu dimulai dengan ritme yang pas.”',
      crew_showcase_image: '/assets/images/artisan_coffee.jpg',
      product_section_title: 'Signature Coffee & Matcha',
      versatility_headline: 'Mendukung kegiatan lari komunitas, diskusi buku & workshop pagi',
      next_brand_slug: 'ulin-ka-lebak',
      is_featured_home: 1, is_active: 1, sort_order: 2
    },
    {
      id: 3, slug: 'ulin-ka-lebak', index_code: '03', logo_variant: 'ulin', name: 'Ulin Ka Lebak', category: 'ruang-vila', category_label: 'Nature Dining · Bamboo Pavilion',
      tagline: 'Rumah makan bambu & hamparan sawah di Cikiray, Sukabumi.',
      short_desc: 'Destinasi bersantap alam dengan arsitektur bambu petung di lembah sawah Cisaat.',
      location: 'Cisaat, Kab. Sukabumi',
      full_address: 'Jl. Cikiray Kidul, Sukamanah, Kec. Cisaat, Kab. Sukabumi, Jawa Barat 43152',
      district_landmarks: 'Lembah Sawah Cikiray · Struktur Bambu Petung',
      coordinates_lat_lng: '-6.9012, 106.8854',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Ulin+Ka+Lebak+Cisaat+Sukabumi',
      hours: '09.00 — 21.00 WIB', established_year: '2024', phone: '+62 811-9420-103', email: 'hello@ulinkalebak.id', instagram_handle: '@ulinkalebak',
      cover_image: '/assets/images/skincare_serum.jpg',
      history_headline: 'Kolaborasi bersama perajin bambu lokal di persawahan Cikiray.',
      history_text: 'Dirancang mengikuti kontur lembah persawahan Cisaat tanpa merusak ekosistem alami di sekitarnya.',
      about_highlight: 'Ulin Ka Lebak mengajak keluarga dan komunitas menikmati hidangan Sunda autentik di tepian sawah terbuka.',
      about_description: 'Dilengkapi amfiteater rumput, paviliun bambu, dan area piknik keluarga.',
      about_image: '/assets/images/skincare_serum.jpg',
      atmosphere_tags: 'Bamboo Architecture|Paddy Field View|Open Air Dining',
      crew_quote: '“Hospitality bernuansa alam yang membuat tamu melambat dan menikmati angin lembah Cikiray.”',
      crew_showcase_image: '/assets/images/skincare_serum.jpg',
      product_section_title: 'Hidangan Sunda & Paket Piknik',
      versatility_headline: 'Ideal untuk jamuan keluarga, outing kantor, dan konser akustik senja',
      next_brand_slug: 'rm-toean-ajam',
      is_featured_home: 1, is_active: 1, sort_order: 3
    },
    {
      id: 4, slug: 'rm-toean-ajam', index_code: '04', logo_variant: 'toean', name: 'RM. TOEAN AJAM', category: 'kuliner', category_label: 'Nusantara Heritage Diner',
      tagline: 'Rumah makan ayam kremes heritage bergaya retro.',
      short_desc: 'Sajian ayam kremes resep warisan keluarga dengan nuansa rumah makan retro-modern di Cikole.',
      location: 'Cikole, Kota Sukabumi',
      full_address: 'Jl. Surya Kencana No. 82, Cikole, Kota Sukabumi, Jawa Barat 43111',
      district_landmarks: 'Koridor Kuliner Surya Kencana · Bangunan Retro Heritage',
      coordinates_lat_lng: '-6.9211, 106.9315',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=RM+Toean+Ajam+Surya+Kencana+Sukabumi',
      hours: '10.00 — 22.00 WIB', established_year: '2023', phone: '+62 811-9420-104', email: 'hello@toeanajam.id', instagram_handle: '@rm.toeanajam',
      cover_image: '/assets/images/fashion_jacket.jpg',
      history_headline: 'Merawat resep bumbu ungkep warisan di pusat kuliner Jalan Surya Kencana.',
      history_text: 'Menghadirkan pengalaman makan siang dan malam bernuansa klasik Nusantara untuk lintas generasi.',
      about_highlight: 'RM. TOEAN AJAM memadukan rempah tradisional Parahyangan dengan presisi dapur modern.',
      about_description: 'Tersedia meja jamuan tengah untuk keluarga hingga 8 orang dan ruang privat lantai dua.',
      about_image: '/assets/images/fashion_jacket.jpg',
      atmosphere_tags: 'Heritage Recipes|Retro Nusantara|Family Table',
      crew_quote: '“Kenyamanan rumah makan klasik dengan pelayanan sigap untuk tamu keluarga maupun jamuan bisnis.”',
      crew_showcase_image: '/assets/images/fashion_jacket.jpg',
      product_section_title: 'Menu Warisan & Jamuan Keluarga',
      versatility_headline: 'Mendukung makan siang korporat, arisan keluarga & hantaran acara',
      next_brand_slug: 'villa-like-ubud',
      is_featured_home: 1, is_active: 1, sort_order: 4
    },
    {
      id: 5, slug: 'villa-like-ubud', index_code: '05', logo_variant: 'villa', name: 'Villa Like Ubud', category: 'ruang-vila', category_label: 'Boutique Sanctuary Villa',
      tagline: 'Sanctuary privat batu kapur & kolam air hangat.',
      short_desc: 'Penginapan vila butik bernuansa ketenangan Ubud di sejuknya kaki Gunung Gede Selabintana.',
      location: 'Selabintana, Kab. Sukabumi',
      full_address: 'Kawasan Wisata Selabintana, Sudajaya Girang, Kab. Sukabumi, Jawa Barat 43151',
      district_landmarks: 'Lereng Gunung Gede · Kolam Air Hangat Privat · Pendopo Yoga',
      coordinates_lat_lng: '-6.8820, 106.9475',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Villa+Like+Ubud+Selabintana+Sukabumi',
      hours: 'Check-in 14.00 · Check-out 12.00 WIB', established_year: '2024', phone: '+62 811-9420-105', email: 'stay@villalikeubud.id', instagram_handle: '@villalikeubud',
      cover_image: '/assets/images/skincare_serum.jpg',
      history_headline: 'Menghadirkan atmosfer ketenangan Bali di udara pegunungan Jawa Barat.',
      history_text: 'Dibangun menggunakan material batu alam dan kayu jati reklamasi dengan tata ruang privat.',
      about_highlight: 'Villa Like Ubud menjadi destinasi retret pribadi, bulan madu, serta wellness retreat kelompok kecil.',
      about_description: 'Dilengkapi kolam rendam air hangat privat, pendopo meditasi, dan layanan sarapan terapung.',
      about_image: '/assets/images/skincare_serum.jpg',
      atmosphere_tags: 'Private Sanctuary|Heated Plunge Pool|Wellness Retreat',
      crew_quote: '“Butler dan tim hospitality menjaga privasi tamu sambil menghadirkan layanan hangat di setiap detail menginap.”',
      crew_showcase_image: '/assets/images/skincare_serum.jpg',
      product_section_title: 'Unit Vila & Paket Retreat',
      versatility_headline: 'Cocok untuk private staycation, wellness retreat & intimate garden akad',
      next_brand_slug: 'toko-donat-penatu',
      is_featured_home: 1, is_active: 1, sort_order: 5
    },
    {
      id: 6, slug: 'toko-donat-penatu', index_code: '06', logo_variant: 'penatu', name: 'Toko Donat Penatu', category: 'kopi-roti', category_label: 'Artisan Brioche Bakery',
      tagline: 'Donat brioche 24 jam di ruang bekas penatu kota.',
      short_desc: 'Gerai donat brioche fermentasi 24 jam dengan dapur kaca terbuka di kawasan bersejarah Capitol.',
      location: 'Capitol · Gunungparang, Kota Sukabumi',
      full_address: 'Jl. Mayawati No. 59, Gunungparang, Kec. Cikole, Kota Sukabumi, Jawa Barat 43111',
      district_landmarks: 'Koridor Bersejarah Capitol · Dapur Kaca Terbuka',
      coordinates_lat_lng: '-6.9225, 106.9298',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Toko+Donat+Penatu+Mayawati+Sukabumi',
      hours: '08.00 — 21.00 WIB', established_year: '2025', phone: '+62 811-9420-106', email: 'hello@donatpenatu.id', instagram_handle: '@tokodonatpenatu',
      cover_image: '/assets/images/artisan_coffee.jpg',
      history_headline: 'Menghidupkan kembali ruang bekas binatu klasik di Jl. Mayawati sebagai bakery modern.',
      history_text: 'Memperkenalkan teknik fermentasi dingin 24 jam agar tekstur donat brioche tetap ringan dan lembut sepanjang hari.',
      about_highlight: 'Toko Donat Penatu menyuguhkan proses penggorengan dan glasir artisan secara langsung di balik kaca.',
      about_description: 'Setiap boks bernomor keluar hangat setiap dua jam dengan varian musiman dari bahan lokal Jawa Barat.',
      about_image: '/assets/images/artisan_coffee.jpg',
      atmosphere_tags: '24h Cold Fermentation|Open Glass Kitchen|Artisan Glaze',
      crew_quote: '“Baker dan tim etalase bekerja transparan menjaga kesegaran setiap batch yang keluar dari dapur.”',
      crew_showcase_image: '/assets/images/artisan_coffee.jpg',
      product_section_title: 'Donat Brioche & Hampers Acara',
      versatility_headline: 'Melayani hampers korporat, menara donat pernikahan & coffee pairing',
      next_brand_slug: 'someware-coffee',
      is_featured_home: 1, is_active: 1, sort_order: 6
    }
  ],

  brand_galleries: [
    { id: 1, brand_id: 1, title: 'Bar Baja & Atrium Pagi Selabintana', caption: 'Beton ekspos bermandi udara sejuk kaki Gunung Gede saat bar manual brew menyeduh.', image_url: '/assets/images/artisan_coffee.jpg', grid_span: 'wide', sort_order: 1 },
    { id: 2, brand_id: 1, title: 'Atmosfer Senja & Sesi Vinyl', caption: 'Ruang utama berganti rupa menjadi lantai musik dan pertemuan komunitas Sukabumi.', image_url: '/assets/images/artisan_coffee.jpg', grid_span: 'narrow', sort_order: 2 },
    { id: 3, brand_id: 1, title: 'Skylight Arsitektural Selabintana', caption: 'Langit-langit tinggi memberi kelonggaran tata dekorasi untuk beragam perayaan.', image_url: '/assets/images/artisan_coffee.jpg', grid_span: 'narrow', sort_order: 3 },
    { id: 4, brand_id: 1, title: 'Ekstraksi & Kurasi Bar', caption: 'Penyeduh berinteraksi langsung tanpa sekat kaca tinggi bersama tamu.', image_url: '/assets/images/artisan_coffee.jpg', grid_span: 'wide', sort_order: 4 }
  ],

  brand_crew: [
    { id: 1, brand_id: 1, initials: 'AK', name: 'Arga Kusuma', role: 'Head of Coffee & Roastery', note: 'Menjaga konsistensi profil sangrai dan seduhan single-origin.', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 1 },
    { id: 2, brand_id: 1, initials: 'DN', name: 'Dira Nareswari', role: 'Space & Event Lead', note: 'Mengatur transformasi ruang untuk akad intim, yoga, hingga showcase.', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 2 },
    { id: 3, brand_id: 1, initials: 'RF', name: 'Rifan Firdaus', role: 'Lead Hospitality Barista', note: 'Menyambut tamu sejak pintu dibuka pukul tujuh pagi.', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 3 }
  ],

  brand_experiences: [
    { id: 1, brand_id: 1, index_code: '01', title: 'Bar Seduh Terbuka 360°', detail: 'Saksikan ekstraksi manual brew dan berdiskusi rasa langsung bersama barista.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 1 },
    { id: 2, brand_id: 1, index_code: '02', title: 'Pagi Cerah hingga Senja Vinyl', detail: 'Ritme cahaya berganti otomatis menemani fokus kerja hingga sesi musik malam.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 2 }
  ],

  brand_atmosphere_specs: [
    { id: 1, brand_id: 1, spec_label: 'Kapasitas', spec_value: '85 duduk · 150 berdiri', sort_order: 1 },
    { id: 2, brand_id: 1, spec_label: 'Pencahayaan', spec_value: 'Skylight alami & sorot senja', sort_order: 2 },
    { id: 3, brand_id: 1, spec_label: 'Tata Suara', spec_value: 'Speaker analog + DJ booth', sort_order: 3 }
  ],

  brand_products: [
    { id: 1, brand_id: 1, product_type: 'signatures', name: 'Someware Dirty Oat', price_label: 'Rp 42.000', description: 'Ristretto ganda cokelat gelap di atas susu oat dingin kental.', image_url: '/assets/images/artisan_coffee.jpg', is_available: 1, sort_order: 1 },
    { id: 2, brand_id: 1, product_type: 'signatures', name: 'Kintamani Washed V60', price_label: 'Rp 45.000', description: 'Seduhan manual segar berkarakter jeruk bali dan teh hitam.', image_url: '/assets/images/artisan_coffee.jpg', is_available: 1, sort_order: 2 },
    { id: 3, brand_id: 1, product_type: 'signatures', name: 'Smoked Sea Salt Tonic', price_label: 'Rp 44.000', description: 'Espresso Ethiopia berpadu tonik botani dan garam laut asap.', image_url: '/assets/images/artisan_coffee.jpg', is_available: 1, sort_order: 3 },
    { id: 4, brand_id: 1, product_type: 'services', name: 'Full Space Venue Takeover (4 Jam)', price_label: 'Mulai Rp 12.500.000', description: 'Sewa eksklusif area Selabintana termasuk 100 cangkir kopi bar terbuka.', image_url: '/assets/images/artisan_coffee.jpg', is_available: 1, sort_order: 1 },
    { id: 5, brand_id: 1, product_type: 'services', name: 'Morning Wellness / Yoga Slot', price_label: 'Mulai Rp 3.800.000', description: 'Penggunaan atrium 06.30–09.30 WIB termasuk minuman pemulihan pasca-kelas.', image_url: '/assets/images/artisan_coffee.jpg', is_available: 1, sort_order: 2 },
    { id: 6, brand_id: 1, product_type: 'services', name: 'Mobile Espresso Bar Catering', price_label: 'Mulai Rp 4.500.000', description: 'Kru barista Someware hadir langsung ke lokasi acara Anda.', image_url: '/assets/images/artisan_coffee.jpg', is_available: 1, sort_order: 3 }
  ],

  brand_versatility: [
    { id: 1, brand_id: 1, title: 'Intimate Wedding & Akad', capacity_label: 'Hingga 140 tamu', description: 'Atrium beton dan taman belakang bersih siap ditata minimalis untuk hari sakral.', image_url: '/assets/images/artisan_coffee.jpg', inquire_brief_template: 'Ingin menanyakan ketersediaan "Intimate Wedding & Akad" (Hingga 140 tamu) di Someware Coffee.', sort_order: 1 },
    { id: 2, brand_id: 1, title: 'Morning Yoga & Pilates Class', capacity_label: '20–35 matras', description: 'Sesi olahraga pagi bermandi sinar matahari sebelum kafe dibuka ramai.', image_url: '/assets/images/artisan_coffee.jpg', inquire_brief_template: 'Ingin menanyakan ketersediaan "Morning Yoga & Pilates Class" (20–35 matras) di Someware Coffee.', sort_order: 2 },
    { id: 3, brand_id: 1, title: 'Private Birthday & Vinyl Party', capacity_label: '25–90 tamu', description: 'Perayaan ulang tahun privat dengan sistem audio terkalibrasi dan bar kopi.', image_url: '/assets/images/artisan_coffee.jpg', inquire_brief_template: 'Ingin menanyakan ketersediaan "Private Birthday & Vinyl Party" (25–90 tamu) di Someware Coffee.', sort_order: 3 },
    { id: 4, brand_id: 1, title: 'Live Music & Brand Pop-Up', capacity_label: 'Hingga 150 orang', description: 'Panggung showcase akustik, coffee rave pagi, maupun pameran produk kreatif.', image_url: '/assets/images/artisan_coffee.jpg', inquire_brief_template: 'Ingin menanyakan ketersediaan "Live Music & Brand Pop-Up" (Hingga 150 orang) di Someware Coffee.', sort_order: 4 }
  ],

  cinema_slides: [
    { id: 1, index_code: '01', brand_id: null, location_label: 'Habit Group · Sukabumi', image_url: '/assets/images/artisan_coffee.jpg', alt_text: 'Courtyard hospitality Habit Group bermandikan cahaya senja keemasan', sort_order: 1, is_active: 1 },
    { id: 2, index_code: '02', brand_id: 1, location_label: 'Someware Coffee · Selabintana', image_url: '/assets/images/artisan_coffee.jpg', alt_text: 'Someware Coffee Selabintana dengan ruang terbuka hijau', sort_order: 2, is_active: 1 },
    { id: 3, index_code: '03', brand_id: 3, location_label: 'Ulin Ka Lebak · Cisaat', image_url: '/assets/images/skincare_serum.jpg', alt_text: 'Paviliun bambu Ulin Ka Lebak menghadap sawah Cikiray Sukabumi', sort_order: 3, is_active: 1 },
    { id: 4, index_code: '04', brand_id: 6, location_label: 'Toko Donat Penatu · Mayawati', image_url: '/assets/images/artisan_coffee.jpg', alt_text: 'Dapur kaca terbuka Toko Donat Penatu Jl. Mayawati Sukabumi', sort_order: 4, is_active: 1 },
    { id: 5, index_code: '05', brand_id: 5, location_label: 'Villa Like Ubud · Selabintana', image_url: '/assets/images/skincare_serum.jpg', alt_text: 'Villa Like Ubud bernuansa tropis di lereng Selabintana Sukabumi', sort_order: 5, is_active: 1 },
    { id: 6, index_code: '06', brand_id: 4, location_label: 'RM. TOEAN AJAM · Surya Kencana', image_url: '/assets/images/fashion_jacket.jpg', alt_text: 'Interior hangat RM. TOEAN AJAM di Jl. Surya Kencana Cikole', sort_order: 6, is_active: 1 }
  ],

  group_metrics: [
    { id: 1, metric_value: 'Our Brands', metric_label: 'Ekosistem Gaya Hidup', metric_sublabel: 'Kopi spesialti, bakery, kuliner Nusantara, hingga vila alam', show_on_home: 1, show_on_about: 1, sort_order: 1 },
    { id: 2, metric_value: '7+', metric_label: 'Destinasi Aktif', metric_sublabel: 'Koridor Bhayangkara, Cikole, Cisaat, hingga Selabintana, Sukabumi', show_on_home: 1, show_on_about: 1, sort_order: 2 },
    { id: 3, metric_value: '120K+', metric_label: 'Tamu Tahunan', metric_sublabel: 'Destinasi harian komunitas muda & pekerja kreatif', show_on_home: 1, show_on_about: 1, sort_order: 3 },
    { id: 4, metric_value: '2022', metric_label: 'Tahun Berdiri', metric_sublabel: 'Tumbuh konsisten dari Sukabumi menuju kota-kota di Indonesia', show_on_home: 1, show_on_about: 1, sort_order: 4 }
  ],

  about_stories: [
    { id: 1, tab_label: '01 · Awal Mula · 2022', headline: 'Berawal dari Kedai Pagi di Sukabumi', content: 'Habit Group bermula di Kota Sukabumi dari gagasan sederhana: membuka ruang ngopi yang buka lebih awal, nyaman untuk bekerja maupun berdiskusi, dan selalu hangat menyambut setiap tamu.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 1 },
    { id: 2, tab_label: '02 · Identitas Brand', headline: 'Setiap Brand Hadir dengan Karakter Sendiri', content: 'Kami tidak menyamakan tampilan di semua lokasi. Setiap brand memiliki arsitektur dan cerita sendiri.', image_url: '', sort_order: 2 },
    { id: 3, tab_label: '03 · Standar Layanan', headline: 'Satu Standar Kualitas di Seluruh Our Brands', content: 'Meskipun konsep tiap brand berbeda, tim pusat kami menjaga kualitas bahan baku, pengembangan menu, hingga standar pelayanan.', image_url: '', sort_order: 3 }
  ],

  about_gallery: [
    { id: 1, title: 'Atrium Beton & Bar Baja Selabintana', caption: 'Ruang seduh pagi yang bermandi udara sejuk kaki Gunung Gede untuk komunitas Sukabumi.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 1 },
    { id: 2, title: 'Ritual Pagi di Jalan Bhayangkara', caption: 'Titik kumpul pelari pagi, klub buku, dan perbincangan ringan sebelum memulai hari.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 2 },
    { id: 3, title: 'Paviliun Bambu & Sawah Cikiray', caption: 'Konstruksi bambu lokal bersama perajin Sukabumi menyatu dengan hamparan sawah hijau.', image_url: '/assets/images/skincare_serum.jpg', sort_order: 3 }
  ],

  about_visions_missions: [
    { id: 1, item_type: 'vision', index_code: null, title: 'Menjadi grup gaya hidup dan hospitality independen terdepan di Indonesia dengan ruang yang autentik di setiap kota.', description: 'Kami ingin setiap lokasi Habit Group menjadi destinasi favorit untuk berkumpul, bekerja, dan menikmati pengalaman rasa yang berkesan.', sort_order: 1 },
    { id: 2, item_type: 'mission', index_code: '01', title: 'Identitas Tiap Brand', description: 'Menjaga keunikan konsep arsitektur, musik, dan menu di setiap brand tanpa penyeragaman.', sort_order: 1 },
    { id: 3, item_type: 'mission', index_code: '02', title: 'Kolaborasi Lokal', description: 'Mengutamakan bahan pangan petani daerah, perajin lokal, serta talenta kreatif setempat.', sort_order: 2 },
    { id: 4, item_type: 'mission', index_code: '03', title: 'Budaya Kerja Suportif', description: 'Membangun lingkungan kerja yang sehat dan berkembang bagi barista, tim dapur, dan seluruh tim.', sort_order: 3 }
  ],

  about_milestones: [
    { id: 1, year_label: '2022', title: 'Gerai Pertama di Sukabumi', description: 'Meluncurkan kedai kopi pertama di Jalan Bhayangkara.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 1 },
    { id: 2, year_label: '2023', title: 'Ekspansi Someware & RM. Toean Ajam', description: 'Memperluas portofolio ke ruang kopi modular Selabintana serta rumah makan Nusantara.', image_url: '/assets/images/fashion_jacket.jpg', sort_order: 2 },
    { id: 3, year_label: '2024', title: 'Hadirnya Destinasi Alam & Vila Sanctuary', description: 'Membuka Ulin Ka Lebak berlatar sawah di Cikiray, Cisaat, serta Villa Like Ubud.', image_url: '/assets/images/skincare_serum.jpg', sort_order: 3 },
    { id: 4, year_label: '2025—2026', title: 'Ekosistem Our Brands Resmi Lengkap', description: 'Menghadirkan Toko Donat Penatu di kawasan Capitol, Jl. Mayawati.', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 4 }
  ],

  team_members: [
    { id: 1, name: 'Raka Kusuma', role: 'Founder & Managing Partner', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 1, is_active: 1 },
    { id: 2, name: 'Nadia Kusuma', role: 'Creative & Brand Director', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 2, is_active: 1 },
    { id: 3, name: 'Tara Maheswari', role: 'Architecture & Space Lead', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 3, is_active: 1 },
    { id: 4, name: 'Raka Darmawan', role: 'Head of Culinary & Beverage', photo_url: '/assets/images/admin_avatar.jpg', sort_order: 4, is_active: 1 }
  ],

  expansion_cities: [
    { id: 1, city_key: 'medan', city_name: 'Medan', region_label: 'Sumatera Utara', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target 2028', summary: 'Kuliner Warisan & Hub Kopi Sumatra', is_default: 0, sort_order: 1 },
    { id: 2, city_key: 'jakarta', city_name: 'Jakarta', region_label: 'DKI Jakarta', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target 2027', summary: 'Someware Coffee Flagship & Toko Donat Penatu Urban Bar', is_default: 0, sort_order: 2 },
    { id: 3, city_key: 'sukabumi', city_name: 'Sukabumi', region_label: 'Pusat Habit Group · Jawa Barat', status: 'active', status_label: 'Wilayah Aktif', target_badge: 'Hadir Sejak 2022', summary: 'Markas Pusat Habit Group bersama seluruh Our Brands', is_default: 1, sort_order: 3 },
    { id: 4, city_key: 'bandung', city_name: 'Bandung', region_label: 'Jawa Barat', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target 2027', summary: 'Ekspansi Habbit Coffee & Toko Donat Penatu Heritage Corner', is_default: 0, sort_order: 4 },
    { id: 5, city_key: 'jogja', city_name: 'Yogyakarta', region_label: 'DI Yogyakarta', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target Q4 2027', summary: 'Ruang Seni, Kopi Spesialti & Penginapan Butik', is_default: 0, sort_order: 5 },
    { id: 6, city_key: 'surabaya', city_name: 'Surabaya', region_label: 'Jawa Timur', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target 2028', summary: 'Gerai Utama Toko Donat Penatu & Someware Flagship', is_default: 0, sort_order: 6 },
    { id: 7, city_key: 'bali', city_name: 'Bali', region_label: 'Ubud & Canggu', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target 2027', summary: 'Ekspansi Villa Sanctuary & Beachside Roastery', is_default: 0, sort_order: 7 },
    { id: 8, city_key: 'makassar', city_name: 'Makassar', region_label: 'Sulawesi Selatan', status: 'target', status_label: 'Kisi Target Ekspansi', target_badge: 'Target 2028', summary: 'Gerbang Kopi Timur & Culinary Concept Store', is_default: 0, sort_order: 8 }
  ],

  journals: [
    { id: 1, slug: 'ruang-ketiga-gen-z', index_code: '01', category: 'ruang', category_label: 'Ruang & Arsitektur', brand_id: 1, brand_tag: 'Someware Coffee · Riset Ruang', author_user_id: 1, title: 'Mengapa Generasi Z Memilih Ruang Ketiga yang Punya Karakter', subtitle: 'Mengamati bagaimana pencahayaan alami, material mentah, dan sirkulasi udara di kaki Gunung Gede membentuk ruang berkumpul baru di Sukabumi.', excerpt: 'Tempat berkumpul kini dinilai dari keberanian material arsitektur, tata cahaya, dan keaslian identitasnya.', location_label: 'Selabintana, Sukabumi', published_date: '2026-11-18', published_date_label: '18 Nov 2026', read_time: '5 mnt baca', author_name: 'Super Admin Habit Group', author_role: 'Superadmin · Habit Group', author_photo: '/assets/images/admin_avatar.jpg', cover_image: '/assets/images/artisan_coffee.jpg', opening_paragraphs: '<p>Di Sukabumi dan kota-kota kreatif sekitarnya, generasi muda tidak sekadar singgah—mereka memilih ruang yang mencerminkan ritme hidup dan suasana hati hari itu.</p>', pull_quote: '“Konsistensi bukan berarti menyamakan warna cat semua tempat—melainkan merawat rasa pulang setiap kali tamu melangkah masuk.”', pull_quote_cite: 'Super Admin Habit Group · Someware Coffee', home_slot: 'lead', status: 'published' },
    { id: 2, slug: 'adonan-brioche-penatu', index_code: '02', category: 'rasa', category_label: 'Dapur & Rasa', brand_id: 6, brand_tag: 'Toko Donat Penatu · Dapur Artisan', author_user_id: 1, title: 'Di Balik Fermentasi 24 Jam & Dapur Kaca Terbuka', subtitle: 'Bagaimana teknik ragi lambat dan transparansi dapur terbuka membangun kepercayaan tamu di jantung koridor Capitol Sukabumi.', excerpt: 'Bagaimana teknik ragi lambat dan transparansi dapur terbuka membangun kepercayaan tamu terhadap produk artisan.', location_label: 'Jl. Mayawati No. 59, Sukabumi', published_date: '2026-11-04', published_date_label: '04 Nov 2026', read_time: '4 mnt baca', author_name: 'Super Admin Habit Group', author_role: 'Superadmin · Habit Group', author_photo: '/assets/images/admin_avatar.jpg', cover_image: '/assets/images/artisan_coffee.jpg', opening_paragraphs: '<p>Membawa kembali ingatan akan toko penatu lawas di Jalan Mayawati ke dalam bentuk toko donat artisan menuntut ketelitian tinggi.</p>', pull_quote: '“Kejujuran rasa paling mudah dirasakan ketika tamu melihat langsung bagaimana makanan mereka dibuat.”', pull_quote_cite: 'Super Admin Habit Group · Toko Donat Penatu', home_slot: 'pair', status: 'published' },
    { id: 3, slug: 'resep-kremes-toean-ajam', index_code: '03', category: 'rasa', category_label: 'Dapur & Rasa', brand_id: 4, brand_tag: 'RM. TOEAN AJAM · Kuliner Warisan', author_user_id: 1, title: 'Merawat Resep Warisan Kuliner di Tengah Gaya Hidup Modern', subtitle: 'Mengolah bumbu ungkep tradisional dengan presisi dapur modern di Jalan Surya Kencana.', excerpt: 'Mengolah bumbu ungkep tradisional dengan presisi dapur modern agar warisan rasa rumahan tetap dicintai penikmat muda.', location_label: 'Jl. Surya Kencana No. 82, Cikole', published_date: '2026-10-21', published_date_label: '21 Okt 2026', read_time: '5 mnt baca', author_name: 'Super Admin Habit Group', author_role: 'Superadmin · Habit Group', author_photo: '/assets/images/admin_avatar.jpg', cover_image: '/assets/images/fashion_jacket.jpg', opening_paragraphs: '<p>Menjaga resep warisan keluarga agar tetap relevan di tengah tren kuliner cepat saji bukanlah tugas yang instan.</p>', pull_quote: '“Hidangan rumahan tidak pernah ketinggalan zaman jika dirawat dengan standar dapur yang konsisten.”', pull_quote_cite: 'Super Admin Habit Group · RM. TOEAN AJAM', home_slot: 'pair', status: 'published' },
    { id: 4, slug: 'arsitektur-bambu-sukabumi', index_code: '04', category: 'ruang', category_label: 'Ruang & Arsitektur', brand_id: 3, brand_tag: 'Ulin Ka Lebak · Arsitektur', author_user_id: 1, title: 'Arsitektur Bambu & Hamparan Sawah di Cikiray, Sukabumi', subtitle: 'Bekerja sama dengan perajin lokal mendirikan struktur bambu petung.', excerpt: 'Bekerja sama dengan perajin lokal mendirikan struktur bambu yang memeluk angin persawahan Cisaat.', location_label: 'Cikiray, Cisaat, Sukabumi', published_date: '2026-10-09', published_date_label: '09 Okt 2026', read_time: '4 mnt baca', author_name: 'Super Admin Habit Group', author_role: 'Superadmin · Habit Group', author_photo: '/assets/images/admin_avatar.jpg', cover_image: '/assets/images/skincare_serum.jpg', opening_paragraphs: '<p>Membangun di tengah lembah persawahan Cisaat menuntut pendekatan arsitektur yang menghormati kontur tanah.</p>', pull_quote: '', pull_quote_cite: '', home_slot: 'none', status: 'published' },
    { id: 5, slug: 'ritual-kopi-pagi-bhayangkara', index_code: '05', category: 'rasa', category_label: 'Dapur & Rasa', brand_id: 2, brand_tag: 'Habbit Coffee · Komunitas', author_user_id: 1, title: 'Ritual Kopi Pagi di Koridor Bhayangkara & Budaya Lari Sukabumi', subtitle: 'Bagaimana bukaan bar sejak pukul tujuh pagi mengubah Habbit Coffee menjadi titik temu pelari pagi.', excerpt: 'Dari satu cangkir espresso pagi di Jl. Bhayangkara, lahir rutinitas sehat komunitas lari akhir pekan.', location_label: 'Jl. Bhayangkara No. 91, Sukabumi', published_date: '2026-09-26', published_date_label: '26 Sep 2026', read_time: '4 mnt baca', author_name: 'Super Admin Habit Group', author_role: 'Superadmin · Habit Group', author_photo: '/assets/images/admin_avatar.jpg', cover_image: '/assets/images/artisan_coffee.jpg', opening_paragraphs: '<p>Sejak hari pertama Habbit Coffee dibuka pukul tujuh pagi di Jalan Bhayangkara, pola interaksi tamu berubah menjadi lebih hangat dan aktif.</p>', pull_quote: '', pull_quote_cite: '', home_slot: 'none', status: 'published' },
    { id: 6, slug: 'ketenangan-tropis-selabintana', index_code: '06', category: 'ruang', category_label: 'Ruang & Arsitektur', brand_id: 5, brand_tag: 'Villa Like Ubud · Hospitality', author_user_id: 1, title: 'Menciptakan Ketenangan Tropis di Lereng Gunung Gede, Selabintana', subtitle: 'Merancang Villa Like Ubud agar tamu merasakan keheningan arsitektur tropis Bali.', excerpt: 'Memadukan batu alam, kolam air tenang, dan lanskap kabut pagi Selabintana untuk pengalaman istirahat menyeluruh.', location_label: 'Selabintana, Kab. Sukabumi', published_date: '2026-09-12', published_date_label: '12 Sep 2026', read_time: '5 mnt baca', author_name: 'Super Admin Habit Group', author_role: 'Superadmin · Habit Group', author_photo: '/assets/images/admin_avatar.jpg', cover_image: '/assets/images/skincare_serum.jpg', opening_paragraphs: '<p>Ketenangan ruang menginap tidak harus jauh dari kota besar.</p>', pull_quote: '', pull_quote_cite: '', home_slot: 'none', status: 'published' }
  ],

  journal_sections: [
    { id: 1, journal_id: 1, section_index: '01', heading: 'Ruang di Luar Rumah dan Kantor', body_paragraphs: 'Konsep ruang ketiga bukan lagi sekadar istilah sosiologi urban, melainkan kebutuhan harian.', sort_order: 1 },
    { id: 2, journal_id: 1, section_index: '02', heading: 'Fleksibilitas Sebagai Bahasa Baru Hospitality', body_paragraphs: 'Ruang yang baik hari ini harus mudah beradaptasi dari kelas yoga pagi ke acara akustik senja.', sort_order: 2 }
  ],

  journal_galleries: [
    { id: 1, journal_id: 1, image_url: '/assets/images/artisan_coffee.jpg', caption: 'Fig. 01 — Fasad terbuka Someware Coffee di koridor sejuk Selabintana.', sort_order: 1 }
  ],

  journal_key_points: [
    { id: 1, journal_id: 1, point_index: '01', point_text: 'Material lokal dan pencahayaan alami mengurangi ketergantungan pada dekorasi artifisial.', sort_order: 1 },
    { id: 2, journal_id: 1, point_index: '02', point_text: 'Tata letak modular memungkinkan transisi mulus dari ruang kerja harian ke panggung acara komunitas.', sort_order: 2 },
    { id: 3, journal_id: 1, point_index: '03', point_text: 'Identitas tiap unit bisnis dibiarkan otentik sesuai karakter lingkungan Sukabumi tempatnya berdiri.', sort_order: 3 }
  ],

  news_events: [
    { id: 1, slug: 'evt-habit-showcase', type: 'event', category_label: 'Agenda Tahunan · Showcase', brand_id: 1, brand_name: 'Habit Group & Someware Coffee', title: 'Habit Group Annual Creative Open House & Vinyl Market', summary: 'Pertemuan tahunan komunitas kreatif bersama Our Brands dan sesi musik kurasi di udara sejuk Selabintana.', body_paragraphs: 'Menutup kalender 2026, Habit Group mengundang pelaku industri kreatif dan pengunjung setia di Sukabumi.', event_date: '2026-12-20', day_label: '20', month_year_label: 'Des 2026', full_date_label: '20 Des 2026', time_label: '09.00 – 21.00 WIB', location_short: 'Selabintana, Sukabumi', venue_name: 'Halaman Utama Someware Coffee Selabintana', full_address: 'Jl. Selabintana KM 5, Karawang, Kec. Sukabumi', maps_url: '', cover_image: '/assets/images/artisan_coffee.jpg', status_label: 'Pendaftaran Dibuka', capacity_label: 'Tersisa 24 undangan', rsvp_enabled: 1, is_spotlight: 1, home_slot: 'spotlight', status: 'published' },
    { id: 2, slug: 'news-mayawati-opening', type: 'news', category_label: 'Ekspansi & Rilis Resmi', brand_id: 6, brand_name: 'Toko Donat Penatu', title: 'Gerai Baru Toko Donat Penatu Resmi Hadir di Kawasan Capitol, Sukabumi', summary: 'Menghadirkan dapur kaca terbuka dan ragam donat brioche fermentasi 24 jam di Jl. Mayawati.', body_paragraphs: 'Habit Group secara resmi meresmikan gerai utama Toko Donat Penatu di Jalan Mayawati No. 59.', event_date: '2026-12-08', day_label: '08', month_year_label: 'Des 2026', full_date_label: '08 Des 2026', time_label: 'Buka Harian 08.00 – 21.00 WIB', location_short: 'Jl. Mayawati, Kota Sukabumi', venue_name: 'Toko Donat Penatu Flagship Capitol', full_address: 'Jl. Mayawati No. 59, Cikole, Kota Sukabumi', maps_url: '', cover_image: '/assets/images/artisan_coffee.jpg', status_label: 'Telah Dibuka', capacity_label: 'Terbuka untuk pengunjung umum', rsvp_enabled: 0, is_spotlight: 0, home_slot: 'timetable', status: 'published' },
    { id: 3, slug: 'evt-acoustic-dusk', type: 'event', category_label: 'Musik & Alam', brand_id: 3, brand_name: 'Ulin Ka Lebak', title: 'Festival Musik Akustik & Senja di Sawah Cikiray', summary: 'Sesi musik senja di lanskap sawah terbuka merayakan kerajinan bambu lokal dan kudapan Sunda.', body_paragraphs: 'Sesi musik akustik di tengah hamparan sawah Cikiray bersama musisi independen Sukabumi.', event_date: '2026-12-27', day_label: '27', month_year_label: 'Des 2026', full_date_label: '27 Des 2026', time_label: '15.30 – 20.00 WIB', location_short: 'Cisaat, Kab. Sukabumi', venue_name: 'Paviliun Bambu Ulin Ka Lebak', full_address: 'Jl. Cikiray Kidul, Cisaat, Kab. Sukabumi', maps_url: '', cover_image: '/assets/images/skincare_serum.jpg', status_label: 'Pendaftaran Dibuka', capacity_label: 'Tersisa 40 kursi', rsvp_enabled: 1, is_spotlight: 1, home_slot: 'timetable', status: 'published' },
    { id: 4, slug: 'news-selabintana-retreat', type: 'news', category_label: 'Ekspansi & Pengembangan', brand_id: 5, brand_name: 'Villa Like Ubud', title: 'Habit Group Perluas Portofolio Vila Sanctuary di Selabintana', summary: 'Penambahan tiga unit vila bernuansa tropis Bali dan pendopo yoga baru di kaki Gunung Gede.', body_paragraphs: 'Villa Like Ubud menambah tiga unit vila privat dengan kolam air hangat.', event_date: '2026-11-29', day_label: '29', month_year_label: 'Nov 2026', full_date_label: '29 Nov 2026', time_label: 'Terbuka untuk Reservasi Menginap', location_short: 'Selabintana, Kab. Sukabumi', venue_name: 'Kompleks Villa Like Ubud Selabintana', full_address: 'Kawasan Wisata Selabintana', maps_url: '', cover_image: '/assets/images/skincare_serum.jpg', status_label: 'Ekspansi Selesai', capacity_label: '3 Unit Baru Tersedia', rsvp_enabled: 0, is_spotlight: 0, home_slot: 'timetable', status: 'published' },
    { id: 5, slug: 'evt-habbit-run-club', type: 'event', category_label: 'Olahraga & Komunitas', brand_id: 2, brand_name: 'Habbit Coffee', title: 'Habbit Morning 5K Run & Cold Brew Recovery Session', summary: 'Lari santai lima kilometer mengitari koridor hijau Kota Sukabumi di Minggu pagi.', body_paragraphs: 'Rutinitas lari pagi 5K bersama komunitas pelari Sukabumi dengan titik start dan finis di Habbit Coffee.', event_date: '2027-01-03', day_label: '03', month_year_label: 'Jan 2027', full_date_label: '03 Jan 2027', time_label: '06.00 – 09.30 WIB', location_short: 'Jl. Bhayangkara, Kota Sukabumi', venue_name: 'Habbit Coffee Bhayangkara', full_address: 'Jl. Bhayangkara No. 91, Kota Sukabumi', maps_url: '', cover_image: '/assets/images/artisan_coffee.jpg', status_label: 'Pendaftaran Dibuka', capacity_label: 'Kuota 80 pelari', rsvp_enabled: 1, is_spotlight: 1, home_slot: 'none', status: 'published' },
    { id: 6, slug: 'news-toean-ajam-heritage-menu', type: 'news', category_label: 'Peluncuran Menu', brand_id: 4, brand_name: 'RM. TOEAN AJAM', title: 'RM. TOEAN AJAM Luncurkan Paket Jamuan Keluarga & Menu Rempah Baru', summary: 'Memperkenalkan sajian jamuan meja tengah berkapasitas empat hingga delapan orang.', body_paragraphs: 'Paket jamuan meja tengah terbaru hadir setiap hari di Jalan Surya Kencana.', event_date: '2026-11-19', day_label: '19', month_year_label: 'Nov 2026', full_date_label: '19 Nov 2026', time_label: '10.00 – 22.00 WIB', location_short: 'Jl. Surya Kencana, Cikole', venue_name: 'RM. TOEAN AJAM Surya Kencana', full_address: 'Jl. Surya Kencana No. 82, Kota Sukabumi', maps_url: '', cover_image: '/assets/images/fashion_jacket.jpg', status_label: 'Menu Tersedia', capacity_label: 'Reservasi Meja Dibuka', rsvp_enabled: 0, is_spotlight: 0, home_slot: 'none', status: 'published' }
  ],

  news_event_highlights: [
    { id: 1, news_event_id: 1, item_index: '01', title: '09.00 – 11.00 WIB · Morning Brew & Vinyl Browsing', description: 'Sesi minum kopi pagi, pembukaan stan rilisan fisik piringan hitam, dan pameran sketsa ruang.', sort_order: 1 },
    { id: 2, news_event_id: 1, item_index: '02', title: '13.30 – 15.30 WIB · Talkshow Ruang Ketiga', description: 'Diskusi santai bersama Nadia Kusuma & Tara Maheswari tentang masa depan ruang publik kreatif.', sort_order: 2 },
    { id: 3, news_event_id: 2, item_index: '01', title: 'Konsep Dapur Kaca Terbuka', description: 'Tamu dapat menikmati aroma dan visual langsung pembuatan donat brioche hangat.', sort_order: 1 }
  ],

  news_event_galleries: [],

  career_culture_cards: [
    { id: 1, title: 'Bar & Hospitality Collective', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 1 },
    { id: 2, title: 'Creative Studio & R&D Team', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 2 },
    { id: 3, title: 'Artisan Culinary Kitchen', image_url: '/assets/images/artisan_coffee.jpg', sort_order: 3 }
  ],

  careers: [
    { id: 1, slug: 'senior-barista-sensory-lead', department: 'coffee', brand_id: 2, brand_label: 'Habbit Coffee', employment_type: 'Full-time', title: 'Senior Barista & Sensory Lead', summary: '<p>Memimpin kalibrasi ekstraksi harian, riset biji sangrai, serta pembinaan barista baru di koridor Bhayangkara dan Selabintana.</p>', location: 'Sukabumi', is_open: 1, sort_order: 1 },
    { id: 2, slug: 'artisan-baker-kitchen-rnd', department: 'kitchen', brand_id: 6, brand_label: 'Toko Donat Penatu', employment_type: 'Full-time', title: 'Artisan Baker & Kitchen R&D', summary: '<p>Mengelola fermentasi adonan 24 jam serta riset pengembangan rasa lintas dapur brand kuliner kami.</p>', location: 'Kota Sukabumi', is_open: 1, sort_order: 2 },
    { id: 3, slug: 'visual-director-storyteller', department: 'hq', brand_id: null, brand_label: 'Habit Group HQ', employment_type: 'Full-time · Hybrid', title: 'Visual Director & Storyteller', summary: '<p>Merancang narasi fotografi editorial, kampanye visual, dan arah artistik untuk seluruh Our Brands.</p>', location: 'Sukabumi', is_open: 1, sort_order: 3 },
    { id: 4, slug: 'guest-experience-sanctuary-manager', department: 'hospitality', brand_id: 5, brand_label: 'Villa Like Ubud', employment_type: 'Full-time', title: 'Guest Experience & Sanctuary Manager', summary: '<p>Memastikan standar penerimaan tamu di jaringan vila dan destinasi alam berjalan hangat dan tertata rapi.</p>', location: 'Selabintana & Cisaat, Sukabumi', is_open: 1, sort_order: 4 }
  ],

  career_requirements: [
    { id: 1, career_id: 1, requirement_text: 'Pengalaman minimal 2 tahun di specialty coffee bar', sort_order: 1 },
    { id: 2, career_id: 1, requirement_text: 'Menguasai kalibrasi manual brew V60 & espresso', sort_order: 2 },
    { id: 3, career_id: 2, requirement_text: 'Pengalaman dapur pastry atau kuliner minimal 1 tahun', sort_order: 1 },
    { id: 4, career_id: 3, requirement_text: 'Peka terhadap bahasa visual dan kultur kreatif masa kini', sort_order: 1 }
  ],

  contact_topics: [
    { id: 1, topic_key: 'kemitraan', label: 'Ajakan Kolaborasi', template_text: 'Halo tim Habit Group, kami ingin mengajak kolaborasi kreatif / aktivasi bersama.', sort_order: 1, is_active: 1 },
    { id: 2, topic_key: 'whatnew', label: 'Info What’s New', template_text: 'Halo Habit Group, kami tertarik mengetahui rencana pembukaan ruang baru dan rilis terbaru.', sort_order: 2, is_active: 1 },
    { id: 3, topic_key: 'media', label: 'Media & Kemitraan', template_text: 'Halo manajemen Habit Group, kami ingin berdiskusi perihal kemitraan properti atau liputan.', sort_order: 3, is_active: 1 }
  ],

  contact_messages: [
    { id: 1, topic_key: 'kemitraan', target_brand: 'Someware Coffee', sender_name: 'Dimas Pratama', sender_email: 'dimas@komunitasvinyl.id', message_body: 'Halo tim Habit Group, kami ingin berdiskusi terkait acara pasar rilisan fisik di Selabintana bulan depan.', source_page: 'contact', status: 'unread', admin_notes: '', created_at: '2026-12-16 10:15:00' }
  ],

  event_rsvps: [
    { id: 1, news_event_id: 1, event_title_snapshot: 'Habit Group Annual Creative Open House & Vinyl Market', brand_name_snapshot: 'Habit Group & Someware Coffee', event_location_snapshot: 'Selabintana, Sukabumi', guest_name: 'Siti Aulia', guest_email: 'aulia@designstudio.id', guest_phone: '081298765432', guest_count: 2, source_page: 'detail', ticket_code: 'HG-2026-001', status: 'confirmed', created_at: '2026-12-16 11:30:00' }
  ],

  career_applications: [
    { id: 1, career_id: 1, job_title_snapshot: 'Senior Barista & Sensory Lead', brand_snapshot: 'Someware & Habbit Coffee', location_snapshot: 'Sukabumi', applicant_name: 'Fajar Ramadhan', applicant_email: 'fajar.barista@gmail.com', applicant_phone: '085612349876', status: 'reviewing', admin_notes: '', created_at: '2026-12-15 15:20:00' }
  ],

  newsletter_subscribers: [
    { id: 1, email: 'pembaca@habitgroup.id', status: 'active', subscribed_at: '2026-12-10 08:00:00' }
  ]
};

export function nextId(arr) {
  return arr.reduce((m, item) => Math.max(m, Number(item.id || 0)), 0) + 1;
}
