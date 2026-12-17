-- ============================================================================
-- HABIT GROUP INDONESIA — DATABASE SCHEMA & SEED DATA (MYSQL / MARIADB)
-- ============================================================================
-- Dibuat khusus untuk Backend & Panel Admin PHP Native (PDO / MySQLi)
-- Mengelola seluruh konten dinamis website Habit Group:
-- Web Settings, Intro, Navigasi, Home Slider, 6 Brands & 10-Section Detail,
-- About & Peta Ekspansi, Journal & Detail, News/Events & Detail, Career,
-- Contact HQ, serta Inbox/Submission (Pesan, RSVP, Lamaran CV, Newsletter).
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `habit_group_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `habit_group_db`;

-- ============================================================================
-- 1. ADMIN USERS (Autentikasi Panel Admin PHP)
-- ============================================================================
DROP TABLE IF EXISTS `admin_users`;
CREATE TABLE `admin_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(60) NOT NULL,
  `email` VARCHAR(120) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `role` ENUM('superadmin','editor','hr') NOT NULL DEFAULT 'editor',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_username` (`username`),
  UNIQUE KEY `uq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default password demo: "admin123" (harap ganti di PHP via password_hash)
INSERT INTO `admin_users` (`username`, `email`, `password_hash`, `full_name`, `role`) VALUES
('admin', 'admin@habitgroup.id', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Super Admin Habit Group', 'superadmin');

-- ============================================================================
-- 2. WEB SETTINGS & GLOBAL IDENTITY
-- ============================================================================
DROP TABLE IF EXISTS `intro_triptych_cards`;
DROP TABLE IF EXISTS `web_settings`;

CREATE TABLE `web_settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `site_name` VARCHAR(100) NOT NULL,
  `site_tagline` VARCHAR(180) NOT NULL,
  `meta_title` VARCHAR(180) NOT NULL,
  `meta_description` TEXT NOT NULL,
  `og_image_url` VARCHAR(255) NULL DEFAULT NULL,
  `default_theme` ENUM('dark','light') NOT NULL DEFAULT 'dark',

  -- Identitas HQ & Footer Global
  `hq_eyebrow` VARCHAR(80) NOT NULL DEFAULT 'Habit Group HQ',
  `hq_location_short` VARCHAR(100) NOT NULL,
  `hq_address` TEXT NOT NULL,
  `hq_email` VARCHAR(120) NOT NULL,
  `hq_phone` VARCHAR(40) NULL DEFAULT NULL,
  `footer_headline` VARCHAR(200) NOT NULL,
  `footer_cta_label` VARCHAR(100) NOT NULL,
  `footer_copyright` VARCHAR(120) NOT NULL,

  -- Kinetic Intro Settings
  `intro_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `intro_eyebrow` VARCHAR(100) NOT NULL,
  `intro_word_1` VARCHAR(40) NOT NULL DEFAULT 'Habit',
  `intro_word_2` VARCHAR(40) NOT NULL DEFAULT 'Group',
  `intro_footer_left` VARCHAR(100) NOT NULL,
  `intro_footer_right` VARCHAR(100) NOT NULL,
  `intro_bg_image` VARCHAR(255) NOT NULL,
  `intro_duration_ms` INT UNSIGNED NOT NULL DEFAULT 2650,

  -- Brand Coming Soon Banner (Section 5 di Home)
  `coming_soon_badge` VARCHAR(80) NOT NULL,
  `coming_soon_headline` VARCHAR(180) NOT NULL,
  `coming_soon_description` TEXT NOT NULL,
  `coming_soon_cta_label` VARCHAR(80) NOT NULL,
  `coming_soon_bg_image` VARCHAR(255) NOT NULL,

  -- Atmospheric Horizon Divider (Antara HQ & Footer di Home/Contact)
  `divider_eyebrow` VARCHAR(120) NOT NULL,
  `divider_headline` VARCHAR(200) NOT NULL,
  `divider_subcopy` TEXT NOT NULL,
  `divider_bg_image` VARCHAR(255) NOT NULL,

  -- Newsletter Footer Widget
  `newsletter_eyebrow` VARCHAR(80) NOT NULL,
  `newsletter_headline` VARCHAR(200) NOT NULL,

  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `intro_triptych_cards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `position_slot` ENUM('left','center','right') NOT NULL,
  `label` VARCHAR(80) NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_triptych_setting` FOREIGN KEY (`setting_id`) REFERENCES `web_settings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `web_settings` (
  `id`, `site_name`, `site_tagline`, `meta_title`, `meta_description`, `og_image_url`, `default_theme`,
  `hq_eyebrow`, `hq_location_short`, `hq_address`, `hq_email`, `hq_phone`,
  `footer_headline`, `footer_cta_label`, `footer_copyright`,
  `intro_enabled`, `intro_eyebrow`, `intro_word_1`, `intro_word_2`, `intro_footer_left`, `intro_footer_right`, `intro_bg_image`, `intro_duration_ms`,
  `coming_soon_badge`, `coming_soon_headline`, `coming_soon_description`, `coming_soon_cta_label`, `coming_soon_bg_image`,
  `divider_eyebrow`, `divider_headline`, `divider_subcopy`, `divider_bg_image`,
  `newsletter_eyebrow`, `newsletter_headline`
) VALUES (
  1,
  'Habit Group',
  'Kolektif Gaya Hidup, Kuliner & Ruang Kreatif',
  'Habit Group — Kolektif Gaya Hidup, Kuliner & Ruang Kreatif',
  'Company profile resmi Habit Group yang menaungi Someware Coffee, Habbit Coffee, Ulin Ka Lebak, RM. TOEAN AJAM, Villa Like Ubud, dan Toko Donat Penatu.',
  '/src/assets/images/hero_habit_sanctuary_1797320752336.jpg',
  'dark',
  'Habit Group HQ',
  'Sukabumi · Jawa Barat',
  'Jl. Bhayangkara No. 91, Gunungpuyuh, Kota Sukabumi, Jawa Barat 43122',
  'hello@habitgroup.id',
  '+62 811-9420-100',
  'Mari bertumbuh bersama Habit Group.',
  'Ajukan Kolaborasi bersama kami',
  '© 2026 Habit Group Indonesia',
  1,
  'Habit Group Indonesia',
  'Habit',
  'Group',
  'Sukabumi · Jawa Barat',
  'Welcome to Habit Group',
  '/src/assets/images/intro_courtyard_threshold_1797320751265.jpg',
  2650,
  'Coming Soon · 2027',
  'Brand terbaru kami segera hadir.',
  'Konsep listening bar, restoran open-fire, dan penginapan tropis terbaru sedang kami siapkan untuk membuka pintu di Yogyakarta dan Bali.',
  'Ikuti Kabar Pembukaan',
  '/src/assets/images/work_light_pavilion_1797174352464.jpg',
  'Ruang · Cita Rasa · Kebersamaan',
  'Setiap ruang kami rancang agar selalu terasa hangat untuk pulang.',
  'Dari seduhan kopi pertama di pagi hari hingga jamuan makan malam dan vila tenang—setiap detail hadir untuk menjaga ritme hidup yang lebih bermakna.',
  '/src/assets/images/divider_hospitality_horizon_1797314745147.jpg',
  'What’s New',
  'Dapatkan kabar pembukaan brand baru, kolaborasi & agenda kami'
);

INSERT INTO `intro_triptych_cards` (`setting_id`, `position_slot`, `label`, `image_url`, `sort_order`) VALUES
(1, 'left', '01 · Ruang Kopi', '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 1),
(1, 'center', '02 · Alam & Bambu', '/src/assets/images/brand_ulin_ka_lebak_1797175751832.jpg', 2),
(1, 'right', '03 · Vila & Rasa', '/src/assets/images/brand_villa_ubud_1797175752917.jpg', 3);

-- ============================================================================
-- 3. PAGE SETTINGS, NAVIGATION & SUBPAGE COVERS (7 Halaman Utama)
-- ============================================================================
DROP TABLE IF EXISTS `page_settings`;
CREATE TABLE `page_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_key` VARCHAR(40) NOT NULL,
  `menu_index` VARCHAR(10) NOT NULL,
  `nav_label` VARCHAR(60) NOT NULL,
  `url_path` VARCHAR(80) NOT NULL,
  `show_in_topbar` TINYINT(1) NOT NULL DEFAULT 1,
  `show_in_menu` TINYINT(1) NOT NULL DEFAULT 1,
  `show_in_footer` TINYINT(1) NOT NULL DEFAULT 1,
  `cover_eyebrow` VARCHAR(120) NULL DEFAULT NULL,
  `cover_title` VARCHAR(160) NULL DEFAULT NULL,
  `cover_subtitle` TEXT NULL DEFAULT NULL,
  `cover_image` VARCHAR(255) NOT NULL,
  `seo_title` VARCHAR(180) NOT NULL,
  `seo_description` TEXT NULL DEFAULT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `page_settings` (`page_key`, `menu_index`, `nav_label`, `url_path`, `show_in_topbar`, `show_in_menu`, `show_in_footer`, `cover_eyebrow`, `cover_title`, `cover_subtitle`, `cover_image`, `seo_title`, `sort_order`) VALUES
('home', '01', 'Home', '/', 1, 1, 1, 'Ruang · Rasa · Gaya Hidup', 'Habit Group.', 'Ruang singgah & cita rasa autentik dalam satu ekosistem.', '/src/assets/images/hero_kinetic_architecture_1797174350902.jpg', 'Habit Group — Kolektif Gaya Hidup, Kuliner & Ruang Kreatif', 1),
('brands', '02', 'Brands', '/brand', 1, 1, 1, 'Our Brands · Habit Group', 'Our Brands', 'Setiap brand memiliki konsep arsitektur, menu, tim, dan pengalaman yang berbeda.', '/src/assets/images/work_light_pavilion_1797174352464.jpg', 'Brands — Habit Group Indonesia', 2),
('about', '03', 'About', '/about', 1, 1, 1, 'About Us · Sejak 2022', 'About Habit Group', 'Menghadirkan ruang sosial, kuliner berkualitas, dan layanan hospitality berkelas.', '/src/assets/images/work_spatial_typography_1797174354145.jpg', 'About — Habit Group Indonesia', 3),
('journal', '04', 'Journal', '/journal', 1, 1, 1, 'Editorial & Stories', 'Journal', 'Cerita seputar arsitektur ruang, kopi spesialti, kuliner, dan budaya urban.', '/src/assets/images/cover_journal_editorial_1797181048684.jpg', 'Journal — Habit Group Indonesia', 4),
('news-event', '05', 'News & Event', '/news-event', 1, 1, 1, 'News & Events', 'News & Event', 'Jadwal acara komunitas, pembukaan cabang baru, dan peluncuran program terbaru.', '/src/assets/images/gallery_someware_event_1797177559092.jpg', 'News & Event — Habit Group Indonesia', 5),
('career', '06', 'Career', '/career', 1, 1, 1, 'Careers · People & Culture', 'Career', 'Kesempatan berkarier untuk barista, tim kuliner, arsitek ruang, dan kreator.', '/src/assets/images/cover_career_studio_1797181049608.jpg', 'Career — Habit Group Indonesia', 6),
('contact', '07', 'Contact', '/contact', 0, 1, 1, 'Contact & Partnerships', 'Contact', 'Terhubung dengan tim Habit Group untuk kolaborasi brand, media, maupun kemitraan bisnis.', '/src/assets/images/work_tactile_monograph_1797174352179.jpg', 'Contact — Habit Group Indonesia', 7);

-- ============================================================================
-- 4. HOME SECTION COPY BLOCKS (Konten Teks Tiap Section di Home)
-- ============================================================================
DROP TABLE IF EXISTS `home_sections`;
CREATE TABLE `home_sections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `section_key` VARCHAR(60) NOT NULL,
  `eyebrow` VARCHAR(120) NULL DEFAULT NULL,
  `headline` VARCHAR(255) NOT NULL,
  `description` TEXT NULL DEFAULT NULL,
  `cta_label` VARCHAR(80) NULL DEFAULT NULL,
  `cta_url` VARCHAR(120) NULL DEFAULT NULL,
  `image_url` VARCHAR(255) NULL DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_home_section_key` (`section_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `home_sections` (`section_key`, `eyebrow`, `headline`, `description`, `cta_label`, `cta_url`, `image_url`) VALUES
('hero_cinema', 'Sukabumi · Indonesia', 'Habit Group.', 'Ruang singgah & cita rasa autentik dalam satu ekosistem.', 'Explore Our Brands', '/brands', NULL),
('our_story', 'Our Story · Sejak 2022', 'Berawal dari satu kedai di Sukabumi, bertumbuh bersama Our Brands', 'Habit Group berdiri pada 2022 dengan visi menghadirkan ruang singgah dan kuliner yang autentik. Kini kami mengelola Our Brands di sektor kopi, bakery, kuliner Nusantara, dan destinasi alam.', 'Tentang Kami', '/about', '/src/assets/images/work_spatial_typography_1797174354145.jpg'),
('brand_showcase', 'Habit Group · Hospitality & Lifestyle Group', 'Ragam ruang & rasa, dalam satu ekosistem.', 'Menghadirkan kopi spesialti, bakery artisan, kuliner Nusantara, hingga vila alam dari Sukabumi menuju kota-kota di Indonesia.', 'Explore Our Brands', '/brands', NULL),
('our_brands_grid', 'Our Brands', 'Portofolio Our Brands di bawah Habit Group', NULL, 'Lihat Semua Brand', '/brands', NULL),
('events_updates', 'Events & Updates', 'Agenda & jadwal terbaru', NULL, 'Lihat Semua Agenda', '/news-event', NULL),
('habit_journal', 'Habit Journal', 'Cerita di balik ruang & rasa', NULL, 'Baca Semua Journal', '/journal', NULL),
('career_split', 'Careers at Habit Group', 'Bangun karier bersama tim di balik setiap brand kami', 'Kami selalu membuka kesempatan untuk barista, tim kuliner, arsitek ruang, hingga kreator visual yang ingin berkembang di lingkungan kerja profesional dan suportif.', 'Lihat Lowongan & Lamar', '/career', '/src/assets/images/cover_career_studio_1797181049608.jpg'),
('hq_collab_banner', 'Kolaborasi & What’s New', 'Punya ide kolaborasi seru atau penasaran proyek baru kami?', 'Mari ngobrol santai bersama tim Habit Group—mulai dari kerja sama merek, lokasi ekspansi, hingga pembaruan agenda lintas kota.', 'Halaman Contact Lengkap', '/contact', NULL);

-- ============================================================================
-- 5. BRANDS & BRAND DETAIL (10 Section Halaman Detail Brand)
-- ============================================================================
DROP TABLE IF EXISTS `cinema_slides`;
DROP TABLE IF EXISTS `brand_versatility`;
DROP TABLE IF EXISTS `brand_products`;
DROP TABLE IF EXISTS `brand_atmosphere_specs`;
DROP TABLE IF EXISTS `brand_experiences`;
DROP TABLE IF EXISTS `brand_crew`;
DROP TABLE IF EXISTS `brand_galleries`;
DROP TABLE IF EXISTS `brands`;

CREATE TABLE `brands` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL,
  `index_code` VARCHAR(10) NOT NULL,
  `logo_variant` VARCHAR(30) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `category` ENUM('kopi-roti','kuliner','ruang-vila') NOT NULL,
  `category_label` VARCHAR(120) NOT NULL,
  `tagline` VARCHAR(220) NOT NULL,
  `short_desc` TEXT NOT NULL,

  -- Meta Operasional & Kontak
  `location` VARCHAR(140) NOT NULL,
  `full_address` TEXT NOT NULL,
  `district_landmarks` VARCHAR(255) NULL DEFAULT NULL,
  `coordinates_lat_lng` VARCHAR(60) NULL DEFAULT NULL,
  `maps_url` VARCHAR(255) NULL DEFAULT NULL,
  `hours` VARCHAR(80) NOT NULL,
  `established_year` VARCHAR(10) NOT NULL,
  `phone` VARCHAR(40) NULL DEFAULT NULL,
  `email` VARCHAR(120) NULL DEFAULT NULL,
  `instagram_handle` VARCHAR(80) NULL DEFAULT NULL,
  `cover_image` VARCHAR(255) NOT NULL,

  -- Section 2: Sejarah
  `history_headline` VARCHAR(255) NOT NULL,
  `history_text` TEXT NOT NULL,

  -- Section 4: About Brand
  `about_highlight` VARCHAR(255) NOT NULL,
  `about_description` TEXT NOT NULL,
  `about_image` VARCHAR(255) NOT NULL,
  `atmosphere_tags` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Pisahkan dengan koma atau |',

  -- Section 5: Pelayanan Crew Header
  `crew_quote` TEXT NOT NULL,
  `crew_showcase_image` VARCHAR(255) NOT NULL,

  -- Section 7 & 8 Headers
  `product_section_title` VARCHAR(160) NOT NULL DEFAULT 'Menu & Penawaran',
  `versatility_headline` VARCHAR(220) NULL DEFAULT NULL,
  `next_brand_slug` VARCHAR(80) NULL DEFAULT NULL,

  `is_featured_home` TINYINT(1) NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_brand_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brand_galleries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(140) NOT NULL,
  `caption` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `grid_span` ENUM('wide','narrow') NOT NULL DEFAULT 'wide',
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bgal_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brand_crew` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand_id` INT UNSIGNED NOT NULL,
  `initials` VARCHAR(5) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `role` VARCHAR(120) NOT NULL,
  `note` TEXT NOT NULL,
  `photo_url` VARCHAR(255) NULL DEFAULT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bcrew_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brand_experiences` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand_id` INT UNSIGNED NOT NULL,
  `index_code` VARCHAR(10) NOT NULL,
  `title` VARCHAR(140) NOT NULL,
  `detail` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bexp_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brand_atmosphere_specs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand_id` INT UNSIGNED NOT NULL,
  `spec_label` VARCHAR(80) NOT NULL,
  `spec_value` VARCHAR(160) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bspec_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brand_products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand_id` INT UNSIGNED NOT NULL,
  `product_type` ENUM('signatures','services') NOT NULL DEFAULT 'signatures',
  `name` VARCHAR(140) NOT NULL,
  `price_label` VARCHAR(80) NOT NULL,
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bprod_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brand_versatility` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(140) NOT NULL,
  `capacity_label` VARCHAR(80) NOT NULL,
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `inquire_brief_template` VARCHAR(255) NULL DEFAULT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_bvers_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 6 Brands Aktif Habit Group
INSERT INTO `brands` (
  `id`, `slug`, `index_code`, `logo_variant`, `name`, `category`, `category_label`, `tagline`, `short_desc`,
  `location`, `full_address`, `district_landmarks`, `coordinates_lat_lng`, `maps_url`,
  `hours`, `established_year`, `phone`, `email`, `instagram_handle`, `cover_image`,
  `history_headline`, `history_text`, `about_highlight`, `about_description`, `about_image`,
  `atmosphere_tags`, `crew_quote`, `crew_showcase_image`,
  `product_section_title`, `versatility_headline`, `next_brand_slug`, `sort_order`
) VALUES
(1, 'someware-coffee', '01', 'someware', 'Someware Coffee', 'kopi-roti', 'Specialty Coffee · Multi-Use Space',
 'Bar kopi brutalist & ruang komunitas serbaguna.',
 'Bar kopi brutalist & ruang komunitas serbaguna di Selabintana, Sukabumi.',
 'Selabintana, Kab. Sukabumi',
 'Jl. Selabintana, Sudajaya Girang, Kec. Sukabumi, Kab. Sukabumi, Jawa Barat 43151',
 'Koridor Wisata Selabintana · Parkir Luas · Atrium Taman Sejuk',
 '-6.8895, 106.9422',
 'https://www.google.com/maps/search/?api=1&query=Someware+Coffee+Selabintana+Sukabumi',
 '07.00 — 23.00 WIB', '2023', '+62 811-9420-101', 'hello@somewarecoffee.id', '@someware.coffee',
 '/src/assets/images/brand_someware_coffee_1797175749822.jpg',
 'Berdiri di jalur hijau Selabintana sebagai ruang ketiga berkarakter di Sukabumi.',
 'Dibuka tahun 2023 di kawasan sejuk Sudajaya Girang, Selabintana, dengan misi menciptakan ruang berkumpul berakustik jernih. Dinding beton terbuka berpadu meja baja modular agar mudah bergeser dari zona kerja pagi menjadi panggung komunitas akhir pekan.',
 'Someware Coffee hadir di Sukabumi untuk para pekerja kreatif dan komunitas yang mendambakan keleluasaan visual di tengah udara pegunungan.',
 'Seluruh furnitur dapat ditata ulang dalam 30 menit—siap untuk resepsi intim, kelas gerak, maupun peluncuran merek.',
 '/src/assets/images/hero_kinetic_architecture_1797174350902.jpg',
 'Industrial Brutalist|Modular Atrium|Acoustic Vinyl Stage',
 '“Kru yang membaca energi ruangan: tenang menjaga fokus saat tamu bekerja, sigap menjadi tuan rumah hangat kala acara berlangsung.”',
 '/src/assets/images/cover_crew_service_1797181048823.jpg',
 'Menu Kopi & Paket Ruang',
 'Menyesuaikan momen pernikahan, ulang tahun, kelas olahraga & acara privat',
 'habbit-coffee', 1),

(2, 'habbit-coffee', '02', 'habbit', 'Habbit Coffee', 'kopi-roti', 'Neighborhood Cafe · Matcha Bar',
 'Ritual kopi harian & ruang komunitas pagi.',
 'Kedai kopi neighborhood dengan dua lokasi di Bhayangkara dan Selabintana.',
 'Bhayangkara & Selabintana, Sukabumi',
 'Jl. Bhayangkara No. 91, Gunungpuyuh, Kota Sukabumi & Jl. Selabintana, Sukabumi',
 'Koridor Pendidikan Bhayangkara · Titik Temu Pelari Pagi',
 '-6.9154, 106.9218',
 'https://www.google.com/maps/search/?api=1&query=Habbit+Coffee+Bhayangkara+Sukabumi',
 '07.00 — 22.00 WIB', '2022', '+62 811-9420-102', 'hello@habbitcoffee.id', '@habbit.coffee',
 '/src/assets/images/brand_habbit_coffee_1797175750301.jpg',
 'Cikal bakal lahirnya Habit Group sejak 2022 di Jalan Bhayangkara.',
 'Berawal dari keinginan menghadirkan kedai kopi yang buka pukul tujuh pagi untuk pelari, pesepeda, dan pekerja kreatif Sukabumi.',
 'Habbit Coffee merayakan kesederhanaan ritual pagi lewat seduhan espresso seimbang dan ceremonial matcha.',
 'Menjadi tempat singgah harian sebelum beraktivitas maupun ruang diskusi santai selepas kerja.',
 '/src/assets/images/gallery_habbit_morning_1797177560396.jpg',
 'Morning Ritual|Neighborhood Cafe|Matcha Bar',
 '“Setiap cangkir pagi diseduh dengan kecepatan dan kehangatan agar hari tamu dimulai dengan ritme yang pas.”',
 '/src/assets/images/cover_crew_service_1797181048823.jpg',
 'Signature Coffee & Matcha',
 'Mendukung kegiatan lari komunitas, diskusi buku & workshop pagi',
 'ulin-ka-lebak', 2),

(3, 'ulin-ka-lebak', '03', 'ulin', 'Ulin Ka Lebak', 'ruang-vila', 'Nature Dining · Bamboo Pavilion',
 'Rumah makan bambu & hamparan sawah di Cikiray, Sukabumi.',
 'Destinasi bersantap alam dengan arsitektur bambu petung di lembah sawah Cisaat.',
 'Cisaat, Kab. Sukabumi',
 'Jl. Cikiray Kidul, Sukamanah, Kec. Cisaat, Kab. Sukabumi, Jawa Barat 43152',
 'Lembah Sawah Cikiray · Struktur Bambu Petung',
 '-6.9012, 106.8854',
 'https://www.google.com/maps/search/?api=1&query=Ulin+Ka+Lebak+Cisaat+Sukabumi',
 '09.00 — 21.00 WIB', '2024', '+62 811-9420-103', 'hello@ulinkalebak.id', '@ulinkalebak',
 '/src/assets/images/brand_ulin_ka_lebak_1797175751832.jpg',
 'Kolaborasi bersama perajin bambu lokal di persawahan Cikiray.',
 'Dirancang mengikuti kontur lembah persawahan Cisaat tanpa merusak ekosistem alami di sekitarnya.',
 'Ulin Ka Lebak mengajak keluarga dan komunitas menikmati hidangan Sunda autentik di tepian sawah terbuka.',
 'Dilengkapi amfiteater rumput, paviliun bambu, dan area piknik keluarga.',
 '/src/assets/images/gallery_ulin_picnic_1797177560625.jpg',
 'Bamboo Architecture|Paddy Field View|Open Air Dining',
 '“Hospitality bernuansa alam yang membuat tamu melambat dan menikmati angin lembah Cikiray.”',
 '/src/assets/images/gallery_ulin_picnic_1797177560625.jpg',
 'Hidangan Sunda & Paket Piknik',
 'Ideal untuk jamuan keluarga, outing kantor, dan konser akustik senja',
 'rm-toean-ajam', 3),

(4, 'rm-toean-ajam', '04', 'toean', 'RM. TOEAN AJAM', 'kuliner', 'Nusantara Heritage Diner',
 'Rumah makan ayam kremes heritage bergaya retro.',
 'Sajian ayam kremes resep warisan keluarga dengan nuansa rumah makan retro-modern di Cikole.',
 'Cikole, Kota Sukabumi',
 'Jl. Surya Kencana No. 82, Cikole, Kota Sukabumi, Jawa Barat 43111',
 'Koridor Kuliner Surya Kencana · Bangunan Retro Heritage',
 '-6.9211, 106.9315',
 'https://www.google.com/maps/search/?api=1&query=RM+Toean+Ajam+Surya+Kencana+Sukabumi',
 '10.00 — 22.00 WIB', '2023', '+62 811-9420-104', 'hello@toeanajam.id', '@rm.toeanajam',
 '/src/assets/images/brand_toean_ajam_1797175750852.jpg',
 'Merawat resep bumbu ungkep warisan di pusat kuliner Jalan Surya Kencana.',
 'Menghadirkan pengalaman makan siang dan malam bernuansa klasik Nusantara untuk lintas generasi.',
 'RM. TOEAN AJAM memadukan rempah tradisional Parahyangan dengan presisi dapur modern.',
 'Tersedia meja jamuan tengah untuk keluarga hingga 8 orang dan ruang privat lantai dua.',
 '/src/assets/images/gallery_toean_interior_1797177560876.jpg',
 'Heritage Recipes|Retro Nusantara|Family Table',
 '“Kenyamanan rumah makan klasik dengan pelayanan sigap untuk tamu keluarga maupun jamuan bisnis.”',
 '/src/assets/images/gallery_toean_interior_1797177560876.jpg',
 'Menu Warisan & Jamuan Keluarga',
 'Mendukung makan siang korporat, arisan keluarga & hantaran acara',
 'villa-like-ubud', 4),

(5, 'villa-like-ubud', '05', 'villa', 'Villa Like Ubud', 'ruang-vila', 'Boutique Sanctuary Villa',
 'Sanctuary privat batu kapur & kolam air hangat.',
 'Penginapan vila butik bernuansa ketenangan Ubud di sejuknya kaki Gunung Gede Selabintana.',
 'Selabintana, Kab. Sukabumi',
 'Kawasan Wisata Selabintana, Sudajaya Girang, Kab. Sukabumi, Jawa Barat 43151',
 'Lereng Gunung Gede · Kolam Air Hangat Privat · Pendopo Yoga',
 '-6.8820, 106.9475',
 'https://www.google.com/maps/search/?api=1&query=Villa+Like+Ubud+Selabintana+Sukabumi',
 'Check-in 14.00 · Check-out 12.00 WIB', '2024', '+62 811-9420-105', 'stay@villalikeubud.id', '@villalikeubud',
 '/src/assets/images/brand_villa_ubud_1797175752917.jpg',
 'Menghadirkan atmosfer ketenangan Bali di udara pegunungan Jawa Barat.',
 'Dibangun menggunakan material batu alam dan kayu jati reklamasi dengan tata ruang privat berorientasi lanskap hijau.',
 'Villa Like Ubud menjadi destinasi retret pribadi, bulan madu, serta wellness retreat kelompok kecil.',
 'Dilengkapi kolam rendam air hangat privat, pendopo meditasi, dan layanan sarapan terapung.',
 '/src/assets/images/gallery_villa_wellness_1797177559946.jpg',
 'Private Sanctuary|Heated Plunge Pool|Wellness Retreat',
 '“Butler dan tim hospitality menjaga privasi tamu sambil menghadirkan layanan hangat di setiap detail menginap.”',
 '/src/assets/images/gallery_villa_wellness_1797177559946.jpg',
 'Unit Vila & Paket Retreat',
 'Cocok untuk private staycation, wellness retreat & intimate garden akad',
 'toko-donat-penatu', 5),

(6, 'toko-donat-penatu', '06', 'penatu', 'Toko Donat Penatu', 'kopi-roti', 'Artisan Brioche Bakery',
 'Donat brioche 24 jam di ruang bekas penatu kota.',
 'Gerai donat brioche fermentasi 24 jam dengan dapur kaca terbuka di kawasan bersejarah Capitol.',
 'Capitol · Gunungparang, Kota Sukabumi',
 'Jl. Mayawati No. 59, Gunungparang, Kec. Cikole, Kota Sukabumi, Jawa Barat 43111',
 'Koridor Bersejarah Capitol · Dapur Kaca Terbuka',
 '-6.9225, 106.9298',
 'https://www.google.com/maps/search/?api=1&query=Toko+Donat+Penatu+Mayawati+Sukabumi',
 '08.00 — 21.00 WIB', '2025', '+62 811-9420-106', 'hello@donatpenatu.id', '@tokodonatpenatu',
 '/src/assets/images/brand_donat_penatu_1797175755009.jpg',
 'Menghidupkan kembali ruang bekas binatu klasik di Jl. Mayawati sebagai bakery modern.',
 'Memperkenalkan teknik fermentasi dingin 24 jam agar tekstur donat brioche tetap ringan dan lembut sepanjang hari.',
 'Toko Donat Penatu menyuguhkan proses penggorengan dan glasir artisan secara langsung di balik kaca.',
 'Setiap boks bernomor keluar hangat setiap dua jam dengan varian musiman dari bahan lokal Jawa Barat.',
 '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg',
 '24h Cold Fermentation|Open Glass Kitchen|Artisan Glaze',
 '“Baker dan tim etalase bekerja transparan menjaga kesegaran setiap batch yang keluar dari dapur.”',
 '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg',
 'Donat Brioche & Hampers Acara',
 'Melayani hampers korporat, menara donat pernikahan & coffee pairing',
 'someware-coffee', 6);

-- Seed Brand Child Data (Contoh Lengkap untuk Someware Coffee & Sampel Brand Lain)
INSERT INTO `brand_galleries` (`brand_id`, `title`, `caption`, `image_url`, `grid_span`, `sort_order`) VALUES
(1, 'Bar Baja & Atrium Pagi Selabintana', 'Beton ekspos bermandi udara sejuk kaki Gunung Gede saat bar manual brew menyeduh.', '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 'wide', 1),
(1, 'Atmosfer Senja & Sesi Vinyl', 'Ruang utama berganti rupa menjadi lantai musik dan pertemuan komunitas Sukabumi.', '/src/assets/images/gallery_someware_event_1797177559092.jpg', 'narrow', 2),
(1, 'Skylight Arsitektural Selabintana', 'Langit-langit tinggi memberi kelonggaran tata dekorasi untuk beragam perayaan.', '/src/assets/images/hero_kinetic_architecture_1797174350902.jpg', 'narrow', 3),
(1, 'Ekstraksi & Kurasi Bar', 'Penyeduh berinteraksi langsung tanpa sekat kaca tinggi bersama tamu.', '/src/assets/images/cover_crew_service_1797181048823.jpg', 'wide', 4);

INSERT INTO `brand_crew` (`brand_id`, `initials`, `name`, `role`, `note`, `sort_order`) VALUES
(1, 'AK', 'Arga Kusuma', 'Head of Coffee & Roastery', 'Menjaga konsistensi profil sangrai dan seduhan single-origin.', 1),
(1, 'DN', 'Dira Nareswari', 'Space & Event Lead', 'Mengatur transformasi ruang untuk akad intim, yoga, hingga showcase.', 2),
(1, 'RF', 'Rifan Firdaus', 'Lead Hospitality Barista', 'Menyambut tamu sejak pintu dibuka pukul tujuh pagi.', 3);

INSERT INTO `brand_experiences` (`brand_id`, `index_code`, `title`, `detail`, `image_url`, `sort_order`) VALUES
(1, '01', 'Bar Seduh Terbuka 360°', 'Saksikan ekstraksi manual brew dan berdiskusi rasa langsung bersama barista.', '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 1),
(1, '02', 'Pagi Cerah hingga Senja Vinyl', 'Ritme cahaya berganti otomatis menemani fokus kerja hingga sesi musik malam.', '/src/assets/images/gallery_someware_event_1797177559092.jpg', 2);

INSERT INTO `brand_atmosphere_specs` (`brand_id`, `spec_label`, `spec_value`, `sort_order`) VALUES
(1, 'Kapasitas', '85 duduk · 150 berdiri', 1),
(1, 'Pencahayaan', 'Skylight alami & sorot senja', 2),
(1, 'Tata Suara', 'Speaker analog + DJ booth', 3);

INSERT INTO `brand_products` (`brand_id`, `product_type`, `name`, `price_label`, `description`, `image_url`, `sort_order`) VALUES
(1, 'signatures', 'Someware Dirty Oat', 'Rp 42.000', 'Ristretto ganda cokelat gelap di atas susu oat dingin kental.', '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 1),
(1, 'signatures', 'Kintamani Washed V60', 'Rp 45.000', 'Seduhan manual segar berkarakter jeruk bali dan teh hitam.', '/src/assets/images/cover_crew_service_1797181048823.jpg', 2),
(1, 'signatures', 'Smoked Sea Salt Tonic', 'Rp 44.000', 'Espresso Ethiopia berpadu tonik botani dan garam laut asap.', '/src/assets/images/gallery_someware_event_1797177559092.jpg', 3),
(1, 'services', 'Full Space Venue Takeover (4 Jam)', 'Mulai Rp 12.500.000', 'Sewa eksklusif area Selabintana termasuk 100 cangkir kopi bar terbuka.', '/src/assets/images/cover_wedding_space_1797181046040.jpg', 1),
(1, 'services', 'Morning Wellness / Yoga Slot', 'Mulai Rp 3.800.000', 'Penggunaan atrium 06.30–09.30 WIB termasuk minuman pemulihan pasca-kelas.', '/src/assets/images/cover_yoga_class_1797181048148.jpg', 2),
(1, 'services', 'Mobile Espresso Bar Catering', 'Mulai Rp 4.500.000', 'Kru barista Someware hadir langsung ke lokasi acara Anda.', '/src/assets/images/cover_crew_service_1797181048823.jpg', 3);

INSERT INTO `brand_versatility` (`brand_id`, `title`, `capacity_label`, `description`, `image_url`, `inquire_brief_template`, `sort_order`) VALUES
(1, 'Intimate Wedding & Akad', 'Hingga 140 tamu', 'Atrium beton dan taman belakang bersih siap ditata minimalis untuk hari sakral.', '/src/assets/images/cover_wedding_space_1797181046040.jpg', 'Ingin menanyakan ketersediaan "Intimate Wedding & Akad" (Hingga 140 tamu) di Someware Coffee.', 1),
(1, 'Morning Yoga & Pilates Class', '20–35 matras', 'Sesi olahraga pagi bermandi sinar matahari sebelum kafe dibuka ramai.', '/src/assets/images/cover_yoga_class_1797181048148.jpg', 'Ingin menanyakan ketersediaan "Morning Yoga & Pilates Class" (20–35 matras) di Someware Coffee.', 2),
(1, 'Private Birthday & Vinyl Party', '25–90 tamu', 'Perayaan ulang tahun privat dengan sistem audio terkalibrasi dan bar kopi.', '/src/assets/images/cover_birthday_gathering_1797181046771.jpg', 'Ingin menanyakan ketersediaan "Private Birthday & Vinyl Party" (25–90 tamu) di Someware Coffee.', 3),
(1, 'Live Music & Brand Pop-Up', 'Hingga 150 orang', 'Panggung showcase akustik, coffee rave pagi, maupun pameran produk kreatif.', '/src/assets/images/gallery_someware_event_1797177559092.jpg', 'Ingin menanyakan ketersediaan "Live Music & Brand Pop-Up" (Hingga 150 orang) di Someware Coffee.', 4);

-- ============================================================================
-- 6. HOME CINEMA SLIDER (6 Slides Hero Utama)
-- ============================================================================
CREATE TABLE `cinema_slides` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `index_code` VARCHAR(10) NOT NULL,
  `brand_id` INT UNSIGNED NULL DEFAULT NULL,
  `location_label` VARCHAR(140) NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `alt_text` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_cinema_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `cinema_slides` (`index_code`, `brand_id`, `location_label`, `image_url`, `alt_text`, `sort_order`) VALUES
('01', NULL, 'Habit Group · Sukabumi', '/src/assets/images/hero_habit_sanctuary_1797320752336.jpg', 'Courtyard hospitality Habit Group bermandikan cahaya senja keemasan', 1),
('02', 1, 'Someware Coffee · Selabintana', '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 'Someware Coffee Selabintana dengan ruang terbuka hijau', 2),
('03', 3, 'Ulin Ka Lebak · Cisaat', '/src/assets/images/brand_ulin_ka_lebak_1797175751832.jpg', 'Paviliun bambu Ulin Ka Lebak menghadap sawah Cikiray Sukabumi', 3),
('04', 6, 'Toko Donat Penatu · Mayawati', '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg', 'Dapur kaca terbuka Toko Donat Penatu Jl. Mayawati Sukabumi', 4),
('05', 5, 'Villa Like Ubud · Selabintana', '/src/assets/images/brand_villa_ubud_1797175752917.jpg', 'Villa Like Ubud bernuansa tropis di lereng Selabintana Sukabumi', 5),
('06', 4, 'RM. TOEAN AJAM · Surya Kencana', '/src/assets/images/gallery_toean_interior_1797177560876.jpg', 'Interior hangat RM. TOEAN AJAM di Jl. Surya Kencana Cikole', 6);

-- ============================================================================
-- 7. ABOUT US, METRICS, MILESTONES, TEAM & PETA EKSPANSI INDONESIA
-- ============================================================================
DROP TABLE IF EXISTS `group_metrics`;
DROP TABLE IF EXISTS `about_stories`;
DROP TABLE IF EXISTS `about_gallery`;
DROP TABLE IF EXISTS `about_visions_missions`;
DROP TABLE IF EXISTS `about_milestones`;
DROP TABLE IF EXISTS `team_members`;
DROP TABLE IF EXISTS `expansion_cities`;

CREATE TABLE `group_metrics` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `metric_value` VARCHAR(40) NOT NULL,
  `metric_label` VARCHAR(100) NOT NULL,
  `metric_sublabel` VARCHAR(200) NULL DEFAULT NULL,
  `show_on_home` TINYINT(1) NOT NULL DEFAULT 1,
  `show_on_about` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `group_metrics` (`metric_value`, `metric_label`, `metric_sublabel`, `sort_order`) VALUES
('Our Brands', 'Ekosistem Gaya Hidup', 'Kopi spesialti, bakery, kuliner Nusantara, hingga vila alam', 1),
('7+', 'Destinasi Aktif', 'Koridor Bhayangkara, Cikole, Cisaat, hingga Selabintana, Sukabumi', 2),
('120K+', 'Tamu Tahunan', 'Destinasi harian komunitas muda & pekerja kreatif', 3),
('2022', 'Tahun Berdiri', 'Tumbuh konsisten dari Sukabumi menuju kota-kota di Indonesia', 4);

CREATE TABLE `about_stories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tab_label` VARCHAR(80) NOT NULL,
  `headline` VARCHAR(180) NOT NULL,
  `content` TEXT NOT NULL,
  `image_url` VARCHAR(255) NULL DEFAULT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `about_stories` (`tab_label`, `headline`, `content`, `image_url`, `sort_order`) VALUES
('01 · Awal Mula · 2022', 'Berawal dari Kedai Pagi di Sukabumi', 'Habit Group bermula di Kota Sukabumi dari gagasan sederhana: membuka ruang ngopi yang buka lebih awal, nyaman untuk bekerja maupun berdiskusi, dan selalu hangat menyambut setiap tamu.', '/src/assets/images/hero_kinetic_architecture_1797174350902.jpg', 1),
('02 · Identitas Brand', 'Setiap Brand Hadir dengan Karakter Sendiri', 'Kami tidak menyamakan tampilan di semua lokasi. Setiap brand memiliki arsitektur dan cerita sendiri—dari desain industrial Someware Coffee di Selabintana hingga paviliun bambu Ulin Ka Lebak di Cisaat.', NULL, 2),
('03 · Standar Layanan', 'Satu Standar Kualitas di Seluruh Our Brands', 'Meskipun konsep tiap brand berbeda, tim pusat kami menjaga kualitas bahan baku, pengembangan menu, hingga standar pelayanan agar selalu konsisten di setiap tempat.', NULL, 3);

CREATE TABLE `about_gallery` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(140) NOT NULL,
  `caption` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `about_gallery` (`title`, `caption`, `image_url`, `sort_order`) VALUES
('Atrium Beton & Bar Baja Selabintana', 'Ruang seduh pagi yang bermandi udara sejuk kaki Gunung Gede untuk komunitas Sukabumi.', '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 1),
('Ritual Pagi di Jalan Bhayangkara', 'Titik kumpul pelari pagi, klub buku, dan perbincangan ringan sebelum memulai hari.', '/src/assets/images/gallery_habbit_morning_1797177560396.jpg', 2),
('Paviliun Bambu & Sawah Cikiray', 'Konstruksi bambu lokal bersama perajin Sukabumi menyatu dengan hamparan sawah hijau.', '/src/assets/images/gallery_ulin_picnic_1797177560625.jpg', 3),
('Nostalgia Ruang Makan Surya Kencana', 'Meja jati klasik dan kehangatan resep warisan Nusantara di pusat kuliner Cikole.', '/src/assets/images/gallery_toean_interior_1797177560876.jpg', 4),
('Sanctuary Vila di Sejuknya Selabintana', 'Vila batu alam bernuansa Ubud yang menjaga privasi dan ketenangan tamu.', '/src/assets/images/gallery_villa_wellness_1797177559946.jpg', 5),
('Dapur Kaca Fermentasi 24 Jam Capitol', 'Transparansi pembuatan adonan brioche hangat yang keluar setiap jam di Jl. Mayawati.', '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg', 6);

CREATE TABLE `about_visions_missions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `item_type` ENUM('vision','mission') NOT NULL,
  `index_code` VARCHAR(10) NULL DEFAULT NULL,
  `title` VARCHAR(220) NOT NULL,
  `description` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `about_visions_missions` (`item_type`, `index_code`, `title`, `description`, `sort_order`) VALUES
('vision', NULL, 'Menjadi grup gaya hidup dan hospitality independen terdepan di Indonesia dengan ruang yang autentik di setiap kota.', 'Kami ingin setiap lokasi Habit Group menjadi destinasi favorit untuk berkumpul, bekerja, dan menikmati pengalaman rasa yang berkesan.', 1),
('mission', '01', 'Identitas Tiap Brand', 'Menjaga keunikan konsep arsitektur, musik, dan menu di setiap brand tanpa penyeragaman.', 1),
('mission', '02', 'Kolaborasi Lokal', 'Mengutamakan bahan pangan petani daerah, perajin lokal, serta talenta kreatif setempat.', 2),
('mission', '03', 'Budaya Kerja Suportif', 'Membangun lingkungan kerja yang sehat dan berkembang bagi barista, tim dapur, dan seluruh tim.', 3);

CREATE TABLE `about_milestones` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `year_label` VARCHAR(30) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `about_milestones` (`year_label`, `title`, `description`, `image_url`, `sort_order`) VALUES
('2022', 'Gerai Pertama di Sukabumi', 'Meluncurkan kedai kopi pertama di Jalan Bhayangkara yang menjadi titik kumpul komunitas lari dan pekerja kreatif Sukabumi.', '/src/assets/images/gallery_habbit_morning_1797177560396.jpg', 1),
('2023', 'Ekspansi Someware & RM. Toean Ajam', 'Memperluas portofolio ke ruang kopi modular Selabintana serta rumah makan Nusantara di koridor Jalan Surya Kencana.', '/src/assets/images/gallery_toean_interior_1797177560876.jpg', 2),
('2024', 'Hadirnya Destinasi Alam & Vila Sanctuary', 'Membuka Ulin Ka Lebak berlatar sawah di Cikiray, Cisaat, serta Villa Like Ubud di kawasan asri Selabintana.', '/src/assets/images/gallery_villa_wellness_1797177559946.jpg', 3),
('2025—2026', 'Ekosistem Our Brands Resmi Lengkap', 'Menghadirkan Toko Donat Penatu di kawasan Capitol, Jl. Mayawati—melengkapi seluruh portofolio gaya hidup Habit Group dari Sukabumi.', '/src/assets/images/cover_career_studio_1797181049608.jpg', 4);

CREATE TABLE `team_members` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `role` VARCHAR(140) NOT NULL,
  `photo_url` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `team_members` (`name`, `role`, `photo_url`, `sort_order`) VALUES
('Raka Kusuma', 'Founder & Managing Partner', '/src/assets/images/team_raka_kusuma_1797243797949.jpg', 1),
('Nadia Kusuma', 'Creative & Brand Director', '/src/assets/images/team_nadia_kusuma_1797243796067.jpg', 2),
('Tara Maheswari', 'Architecture & Space Lead', '/src/assets/images/team_tara_maheswari_1797243797157.jpg', 3),
('Raka Darmawan', 'Head of Culinary & Beverage', '/src/assets/images/team_raka_darmawan_1797243798008.jpg', 4);

CREATE TABLE `expansion_cities` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `city_key` VARCHAR(40) NOT NULL,
  `city_name` VARCHAR(80) NOT NULL,
  `region_label` VARCHAR(120) NOT NULL,
  `status` ENUM('active','target') NOT NULL DEFAULT 'target',
  `status_label` VARCHAR(80) NOT NULL,
  `target_badge` VARCHAR(60) NOT NULL,
  `summary` TEXT NOT NULL,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_expansion_city_key` (`city_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `expansion_cities` (`city_key`, `city_name`, `region_label`, `status`, `status_label`, `target_badge`, `summary`, `is_default`, `sort_order`) VALUES
('medan', 'Medan', 'Sumatera Utara', 'target', 'Kisi Target Ekspansi', 'Target 2028', 'Kuliner Warisan & Hub Kopi Sumatra', 0, 1),
('jakarta', 'Jakarta', 'DKI Jakarta', 'target', 'Kisi Target Ekspansi', 'Target 2027', 'Someware Coffee Flagship & Toko Donat Penatu Urban Bar', 0, 2),
('sukabumi', 'Sukabumi', 'Pusat Habit Group · Jawa Barat', 'active', 'Wilayah Aktif', 'Hadir Sejak 2022', 'Markas Pusat Habit Group bersama seluruh Our Brands: Someware Coffee, Habbit Coffee, Ulin Ka Lebak, RM. Toean Ajam, Villa Like Ubud & Toko Donat Penatu', 1, 3),
('bandung', 'Bandung', 'Jawa Barat', 'target', 'Kisi Target Ekspansi', 'Target 2027', 'Ekspansi Habbit Coffee & Toko Donat Penatu Heritage Corner', 0, 4),
('jogja', 'Yogyakarta', 'DI Yogyakarta', 'target', 'Kisi Target Ekspansi', 'Target Q4 2027', 'Ruang Seni, Kopi Spesialti & Penginapan Butik', 0, 5),
('surabaya', 'Surabaya', 'Jawa Timur', 'target', 'Kisi Target Ekspansi', 'Target 2028', 'Gerai Utama Toko Donat Penatu & Someware Flagship', 0, 6),
('bali', 'Bali', 'Ubud & Canggu', 'target', 'Kisi Target Ekspansi', 'Target 2027', 'Ekspansi Villa Sanctuary & Beachside Roastery', 0, 7),
('makassar', 'Makassar', 'Sulawesi Selatan', 'target', 'Kisi Target Ekspansi', 'Target 2028', 'Gerbang Kopi Timur & Culinary Concept Store', 0, 8);

-- ============================================================================
-- 8. JOURNAL & JOURNAL DETAIL
-- ============================================================================
DROP TABLE IF EXISTS `journal_key_points`;
DROP TABLE IF EXISTS `journal_galleries`;
DROP TABLE IF EXISTS `journal_sections`;
DROP TABLE IF EXISTS `journals`;

CREATE TABLE `journals` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(100) NOT NULL,
  `index_code` VARCHAR(10) NOT NULL,
  `category` ENUM('ruang','rasa') NOT NULL,
  `category_label` VARCHAR(80) NOT NULL,
  `brand_id` INT UNSIGNED NULL DEFAULT NULL,
  `brand_tag` VARCHAR(120) NOT NULL,
  `author_user_id` INT UNSIGNED NULL DEFAULT 1,
  `title` VARCHAR(220) NOT NULL,
  `subtitle` TEXT NOT NULL,
  `excerpt` TEXT NOT NULL,
  `location_label` VARCHAR(140) NOT NULL,
  `published_date` DATE NOT NULL,
  `published_date_label` VARCHAR(40) NOT NULL,
  `read_time` VARCHAR(30) NOT NULL,
  `author_name` VARCHAR(120) NOT NULL,
  `author_role` VARCHAR(140) NOT NULL,
  `author_photo` VARCHAR(255) NOT NULL,
  `cover_image` VARCHAR(255) NOT NULL,
  `opening_paragraphs` TEXT NOT NULL COMMENT 'Konten HTML rich text atau paragraf pembuka',
  `pull_quote` TEXT NULL DEFAULT NULL,
  `pull_quote_cite` VARCHAR(160) NULL DEFAULT NULL,
  `home_slot` ENUM('lead','pair','none') NOT NULL DEFAULT 'none',
  `status` ENUM('published','draft') NOT NULL DEFAULT 'published',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_journal_slug` (`slug`),
  CONSTRAINT `fk_journal_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_journal_author` FOREIGN KEY (`author_user_id`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `journal_sections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `journal_id` INT UNSIGNED NOT NULL,
  `section_index` VARCHAR(10) NOT NULL,
  `heading` VARCHAR(200) NOT NULL,
  `body_paragraphs` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_jsec_journal` FOREIGN KEY (`journal_id`) REFERENCES `journals`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `journal_galleries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `journal_id` INT UNSIGNED NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `caption` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_jgal_journal` FOREIGN KEY (`journal_id`) REFERENCES `journals`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `journal_key_points` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `journal_id` INT UNSIGNED NOT NULL,
  `point_index` VARCHAR(10) NOT NULL,
  `point_text` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_jkp_journal` FOREIGN KEY (`journal_id`) REFERENCES `journals`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `journals` (
  `id`, `slug`, `index_code`, `category`, `category_label`, `brand_id`, `brand_tag`, `author_user_id`, `title`, `subtitle`, `excerpt`,
  `location_label`, `published_date`, `published_date_label`, `read_time`,
  `author_name`, `author_role`, `author_photo`, `cover_image`,
  `opening_paragraphs`, `pull_quote`, `pull_quote_cite`, `home_slot`, `status`
) VALUES
(1, 'ruang-ketiga-gen-z', '01', 'ruang', 'Ruang & Arsitektur', 1, 'Someware Coffee · Riset Ruang', 1,
 'Mengapa Generasi Z Memilih Ruang Ketiga yang Punya Karakter',
 'Mengamati bagaimana pencahayaan alami, material mentah, dan sirkulasi udara di kaki Gunung Gede membentuk ruang berkumpul baru di Sukabumi.',
 'Tempat berkumpul kini dinilai dari keberanian material arsitektur, tata cahaya, dan keaslian identitasnya.',
 'Selabintana, Sukabumi', '2026-11-18', '18 Nov 2026', '5 mnt baca',
 'Super Admin Habit Group', 'Superadmin · Habit Group', '/assets/images/admin_avatar.jpg',
 '/src/assets/images/gallery_someware_event_1797177559092.jpg',
 '<p>Di Sukabumi dan kota-kota kreatif sekitarnya, generasi muda tidak sekadar singgah—mereka memilih ruang yang mencerminkan ritme hidup dan suasana hati hari itu. Itulah alasan setiap brand di bawah Habit Group tidak pernah dibuat seragam.</p><p>Bagi kami, konsistensi bukan berarti menyamakan warna cat semua cabang. Konsistensi Habit Group terletak pada standar pelayanan tim, kejujuran bahan baku, dan ketenangan akustik saat tamu datang.</p>',
 '“Konsistensi bukan berarti menyamakan warna cat semua tempat—melainkan merawat rasa pulang setiap kali tamu melangkah masuk.”',
 'Super Admin Habit Group · Someware Coffee', 'lead', 'published'),

(2, 'adonan-brioche-penatu', '02', 'rasa', 'Dapur & Rasa', 6, 'Toko Donat Penatu · Dapur Artisan', 1,
 'Di Balik Fermentasi 24 Jam & Dapur Kaca Terbuka',
 'Bagaimana teknik ragi lambat dan transparansi dapur terbuka membangun kepercayaan tamu di jantung koridor Capitol Sukabumi.',
 'Bagaimana teknik ragi lambat dan transparansi dapur terbuka membangun kepercayaan tamu terhadap produk artisan.',
 'Jl. Mayawati No. 59, Sukabumi', '2026-11-04', '04 Nov 2026', '4 mnt baca',
 'Super Admin Habit Group', 'Superadmin · Habit Group', '/assets/images/admin_avatar.jpg',
 '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg',
 '<p>Membawa kembali ingatan akan toko penatu lawas di Jalan Mayawati ke dalam bentuk toko donat artisan menuntut ketelitian tinggi pada proses produksi.</p><p>Dengan fermentasi dingin 24 jam dan dapur kaca terbuka, setiap tamu bisa menyaksikan sendiri adonan dibentuk dan diberi glasir segar.</p>',
 '“Kejujuran rasa paling mudah dirasakan ketika tamu melihat langsung bagaimana makanan mereka dibuat.”',
 'Super Admin Habit Group · Toko Donat Penatu', 'pair', 'published'),

(3, 'resep-kremes-toean-ajam', '03', 'rasa', 'Dapur & Rasa', 4, 'RM. TOEAN AJAM · Kuliner Warisan', 1,
 'Merawat Resep Warisan Kuliner di Tengah Gaya Hidup Modern',
 'Mengolah bumbu ungkep tradisional dengan presisi dapur modern di Jalan Surya Kencana agar cita rasa rumahan tetap dicintai penikmat muda.',
 'Mengolah bumbu ungkep tradisional dengan presisi dapur modern agar warisan rasa rumahan tetap dicintai penikmat muda.',
 'Jl. Surya Kencana No. 82, Cikole', '2026-10-21', '21 Okt 2026', '5 mnt baca',
 'Super Admin Habit Group', 'Superadmin · Habit Group', '/assets/images/admin_avatar.jpg',
 '/src/assets/images/gallery_toean_interior_1797177560876.jpg',
 '<p>Menjaga resep warisan keluarga agar tetap relevan di tengah tren kuliner cepat saji bukanlah tugas yang instan.</p><p>Di RM. TOEAN AJAM, seluruh bumbu rempah segar digiling setiap pagi dan diungkep perlahan.</p>',
 '“Hidangan rumahan tidak pernah ketinggalan zaman jika dirawat dengan standar dapur yang konsisten.”',
 'Super Admin Habit Group · RM. TOEAN AJAM', 'pair', 'published'),

(4, 'arsitektur-bambu-sukabumi', '04', 'ruang', 'Ruang & Arsitektur', 3, 'Ulin Ka Lebak · Arsitektur', 1,
 'Arsitektur Bambu & Hamparan Sawah di Cikiray, Sukabumi',
 'Bekerja sama dengan perajin lokal mendirikan struktur bambu petung yang memeluk arah angin persawahan Cisaat tanpa merusak kontur alami lahan.',
 'Bekerja sama dengan perajin lokal mendirikan struktur bambu yang memeluk angin persawahan Cisaat.',
 'Cikiray, Cisaat, Sukabumi', '2026-10-09', '09 Okt 2026', '4 mnt baca',
 'Super Admin Habit Group', 'Superadmin · Habit Group', '/assets/images/admin_avatar.jpg',
 '/src/assets/images/gallery_ulin_picnic_1797177560625.jpg',
 '<p>Membangun di tengah lembah persawahan Cisaat menuntut pendekatan arsitektur yang menghormati kontur tanah dan irigasi desa.</p>',
 NULL, NULL, 'none', 'published'),

(5, 'ritual-kopi-pagi-bhayangkara', '05', 'rasa', 'Dapur & Rasa', 2, 'Habbit Coffee · Komunitas', 1,
 'Ritual Kopi Pagi di Koridor Bhayangkara & Budaya Lari Sukabumi',
 'Bagaimana bukaan bar sejak pukul tujuh pagi mengubah Habbit Coffee menjadi titik temu pelari pagi, pesepeda, dan pekerja kreatif kota.',
 'Dari satu cangkir espresso pagi di Jl. Bhayangkara, lahir rutinitas sehat komunitas lari akhir pekan dan ruang singgah produktif.',
 'Jl. Bhayangkara No. 91, Sukabumi', '2026-09-26', '26 Sep 2026', '4 mnt baca',
 'Super Admin Habit Group', 'Superadmin · Habit Group', '/assets/images/admin_avatar.jpg',
 '/src/assets/images/gallery_habbit_morning_1797177560396.jpg',
 '<p>Sejak hari pertama Habbit Coffee dibuka pukul tujuh pagi di Jalan Bhayangkara, pola interaksi tamu berubah menjadi lebih hangat dan aktif.</p>',
 NULL, NULL, 'none', 'published'),

(6, 'ketenangan-tropis-selabintana', '06', 'ruang', 'Ruang & Arsitektur', 5, 'Villa Like Ubud · Hospitality', 1,
 'Menciptakan Ketenangan Tropis di Lereng Gunung Gede, Selabintana',
 'Merancang Villa Like Ubud agar tamu merasakan keheningan arsitektur tropis Bali yang menyatu harmonis dengan udara pegunungan Sukabumi.',
 'Memadukan batu alam, kolam air tenang, dan lanskap kabut pagi Selabintana untuk pengalaman istirahat menyeluruh.',
 'Selabintana, Kab. Sukabumi', '2026-09-12', '12 Sep 2026', '5 mnt baca',
 'Super Admin Habit Group', 'Superadmin · Habit Group', '/assets/images/admin_avatar.jpg',
 '/src/assets/images/gallery_villa_wellness_1797177559946.jpg',
 '<p>Ketenangan ruang menginap tidak harus jauh dari kota besar. Lereng Selabintana menawarkan kabut pagi dan suhu sejuk yang ideal untuk vila berkonsep sanctuary.</p>',
 NULL, NULL, 'none', 'published');

INSERT INTO `journal_sections` (`journal_id`, `section_index`, `heading`, `body_paragraphs`, `sort_order`) VALUES
(1, '01', 'Ruang di Luar Rumah dan Kantor', 'Konsep ruang ketiga bukan lagi sekadar istilah sosiologi urban, melainkan kebutuhan harian. Di kawasan Selabintana maupun pusat kota Sukabumi, tamu datang bukan hanya untuk memesan segelas kopi, melainkan mencari ruang yang mampu mengakomodasi fokus kerja pagi sekaligus percakapan hangat menjelang senja.\n\nSaat merancang Someware Coffee, tim arsitektur kami memilih membiarkan beton ekspos, baja ringan, dan pepohonan pinus saling berdialog tanpa sekat yang kaku.', 1),
(1, '02', 'Fleksibilitas Sebagai Bahasa Baru Hospitality', 'Ruang yang baik hari ini harus mudah beradaptasi. Halaman rumput yang di pagi hari menjadi tempat komunitas yoga menggelar matras dapat berubah di sore hari menjadi panggung akustik intim atau jamuan pernikahan hangat berkapasitas seratus tamu.', 2);

INSERT INTO `journal_galleries` (`journal_id`, `image_url`, `caption`, `sort_order`) VALUES
(1, '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 'Fig. 01 — Fasad terbuka Someware Coffee di koridor sejuk Selabintana, Sukabumi.', 1),
(1, '/src/assets/images/cover_yoga_class_1797181048148.jpg', 'Fig. 02 — Pemanfaatan halaman hijau untuk kelas gerak pagi sebelum jam ramai kafe.', 2);

INSERT INTO `journal_key_points` (`journal_id`, `point_index`, `point_text`, `sort_order`) VALUES
(1, '01', 'Material lokal dan pencahayaan alami mengurangi ketergantungan pada dekorasi artifisial.', 1),
(1, '02', 'Tata letak modular memungkinkan transisi mulus dari ruang kerja harian ke panggung acara komunitas.', 2),
(1, '03', 'Identitas tiap unit bisnis dibiarkan otentik sesuai karakter lingkungan Sukabumi tempatnya berdiri.', 3);

-- ============================================================================
-- 9. NEWS & EVENTS + DETAIL
-- ============================================================================
DROP TABLE IF EXISTS `news_event_galleries`;
DROP TABLE IF EXISTS `news_event_highlights`;
DROP TABLE IF EXISTS `news_events`;

CREATE TABLE `news_events` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(100) NOT NULL,
  `type` ENUM('event','news') NOT NULL,
  `category_label` VARCHAR(120) NOT NULL,
  `brand_id` INT UNSIGNED NULL DEFAULT NULL,
  `brand_name` VARCHAR(140) NOT NULL,
  `created_by_user_id` INT UNSIGNED NULL DEFAULT 1,
  `title` VARCHAR(220) NOT NULL,
  `summary` TEXT NOT NULL,
  `body_paragraphs` TEXT NOT NULL,
  `event_date` DATE NOT NULL,
  `day_label` VARCHAR(10) NOT NULL,
  `month_year_label` VARCHAR(30) NOT NULL,
  `full_date_label` VARCHAR(40) NOT NULL,
  `time_label` VARCHAR(80) NOT NULL,
  `location_short` VARCHAR(140) NOT NULL,
  `venue_name` VARCHAR(160) NOT NULL,
  `full_address` TEXT NOT NULL,
  `maps_url` VARCHAR(255) NULL DEFAULT NULL,
  `cover_image` VARCHAR(255) NOT NULL,
  `status_label` VARCHAR(80) NOT NULL,
  `capacity_label` VARCHAR(120) NOT NULL,
  `rsvp_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `highlights_eyebrow` VARCHAR(80) NOT NULL DEFAULT 'Jadwal & Sesi',
  `highlights_title` VARCHAR(140) NOT NULL DEFAULT 'Rangkaian Agenda',
  `is_spotlight` TINYINT(1) NOT NULL DEFAULT 0,
  `home_slot` ENUM('spotlight','timetable','none') NOT NULL DEFAULT 'none',
  `status` ENUM('published','draft') NOT NULL DEFAULT 'published',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_news_slug` (`slug`),
  CONSTRAINT `fk_news_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_news_author` FOREIGN KEY (`created_by_user_id`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `news_event_highlights` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `news_event_id` INT UNSIGNED NOT NULL,
  `item_index` VARCHAR(10) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `description` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_neh_news` FOREIGN KEY (`news_event_id`) REFERENCES `news_events`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `news_event_galleries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `news_event_id` INT UNSIGNED NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `caption` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_neg_news` FOREIGN KEY (`news_event_id`) REFERENCES `news_events`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `news_events` (
  `id`, `slug`, `type`, `category_label`, `brand_id`, `brand_name`, `title`, `summary`, `body_paragraphs`,
  `event_date`, `day_label`, `month_year_label`, `full_date_label`, `time_label`,
  `location_short`, `venue_name`, `full_address`, `maps_url`, `cover_image`,
  `status_label`, `capacity_label`, `rsvp_enabled`, `highlights_eyebrow`, `highlights_title`,
  `is_spotlight`, `home_slot`
) VALUES
(1, 'evt-habit-showcase', 'event', 'Agenda Tahunan · Showcase', 1, 'Habit Group & Someware Coffee',
 'Habit Group Annual Creative Open House & Vinyl Market',
 'Pertemuan tahunan komunitas kreatif bersama Our Brands, peluncuran merchandise edisi terbatas, pasar rilisan fisik vinyl, dan sesi musik kurasi di udara sejuk Selabintana.',
 'Menutup kalender 2026, Habit Group mengundang pelaku industri kreatif, komunitas kopi, arsitek muda, dan pengunjung setia di Sukabumi untuk berkumpul dalam satu hari penuh perayaan ide di Someware Coffee Selabintana.\n\nSepanjang acara, pengunjung dapat mencicipi menu kolaborasi khusus antara barista Someware, dapur Toko Donat Penatu, dan hidangan kudapan hangat RM. TOEAN AJAM.',
 '2026-12-20', '20', 'Des 2026', '20 Des 2026', '09.00 – 21.00 WIB',
 'Selabintana, Sukabumi', 'Halaman Utama Someware Coffee Selabintana',
 'Jl. Selabintana KM 5, Karawang, Kec. Sukabumi, Kabupaten Sukabumi, Jawa Barat 43151',
 'https://maps.google.com/?q=Selabintana+Sukabumi+Jawa+Barat',
 '/src/assets/images/gallery_someware_event_1797177559092.jpg',
 'Pendaftaran Dibuka', 'Tersisa 24 undangan', 1, 'Jadwal & Sesi', 'Rangkaian Agenda', 1, 'spotlight'),

(2, 'news-mayawati-opening', 'news', 'Ekspansi & Rilis Resmi', 6, 'Toko Donat Penatu',
 'Gerai Baru Toko Donat Penatu Resmi Hadir di Kawasan Capitol, Sukabumi',
 'Menghadirkan dapur kaca terbuka dan ragam donat brioche fermentasi 24 jam di salah satu koridor paling bersejarah di jantung Kota Sukabumi.',
 'Habit Group secara resmi meresmikan gerai utama Toko Donat Penatu di Jalan Mayawati No. 59, tepat di kawasan Capitol yang lekat dengan sejarah perdagangan dan gaya hidup warga Kota Sukabumi.\n\nGerai ini dirancang dengan konsep dapur kaca terbuka yang memungkinkan pengunjung menyaksikan langsung proses penggorengan hingga pemberian glasir artisan setiap dua jam sekali.',
 '2026-12-08', '08', 'Des 2026', '08 Des 2026', 'Buka Harian 08.00 – 21.00 WIB',
 'Jl. Mayawati, Kota Sukabumi', 'Toko Donat Penatu Flagship Capitol',
 'Jl. Mayawati No. 59, Gunungparang, Kec. Cikole, Kota Sukabumi, Jawa Barat 43111',
 'https://maps.google.com/?q=Jl.+Mayawati+No.+59+Kota+Sukabumi',
 '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg',
 'Telah Dibuka', 'Terbuka untuk pengunjung umum', 0, 'Poin Penting', 'Sorotan Pembukaan', 0, 'timetable'),

(3, 'evt-acoustic-dusk', 'event', 'Musik & Alam', 3, 'Ulin Ka Lebak',
 'Festival Musik Akustik & Senja di Sawah Cikiray',
 'Sesi musik senja di lanskap sawah terbuka merayakan kerajinan bambu lokal, kudapan tradisional Sunda, dan dialog desain berkelanjutan.',
 'Sesi musik akustik di tengah hamparan sawah Cikiray bersama musisi independen dan pengrajin bambu lokal Sukabumi.',
 '2026-12-27', '27', 'Des 2026', '27 Des 2026', '15.30 – 20.00 WIB',
 'Cisaat, Kab. Sukabumi', 'Paviliun Bambu Ulin Ka Lebak',
 'Jl. Cikiray Kidul, Sukamanah, Kec. Cisaat, Kab. Sukabumi, Jawa Barat 43152',
 'https://maps.google.com/?q=Ulin+Ka+Lebak+Cisaat+Sukabumi',
 '/src/assets/images/gallery_ulin_picnic_1797177560625.jpg',
 'Pendaftaran Dibuka', 'Tersisa 40 kursi', 1, 'Jadwal & Sesi', 'Rangkaian Agenda', 1, 'timetable'),

(4, 'news-selabintana-retreat', 'news', 'Ekspansi & Pengembangan', 5, 'Villa Like Ubud',
 'Habit Group Perluas Portofolio Vila Sanctuary di Selabintana',
 'Penambahan tiga unit vila bernuansa tropis Bali dan pendopo yoga baru memperkuat layanan hospitality kami di kaki Gunung Gede Pangrango.',
 'Villa Like Ubud menambah tiga unit vila privat dengan kolam air hangat serta pendopo yoga menghadap perbukitan hijau Selabintana.',
 '2026-11-29', '29', 'Nov 2026', '29 Nov 2026', 'Terbuka untuk Reservasi Menginap',
 'Selabintana, Kab. Sukabumi', 'Kompleks Villa Like Ubud Selabintana',
 'Kawasan Wisata Selabintana, Sudajaya Girang, Kab. Sukabumi, Jawa Barat 43151',
 'https://maps.google.com/?q=Villa+Like+Ubud+Selabintana+Sukabumi',
 '/src/assets/images/gallery_villa_wellness_1797177559946.jpg',
 'Ekspansi Selesai', '3 Unit Baru Tersedia', 0, 'Poin Penting', 'Sorotan Fasilitas', 0, 'timetable'),

(5, 'evt-habbit-run-club', 'event', 'Olahraga & Komunitas', 2, 'Habbit Coffee',
 'Habbit Morning 5K Run & Cold Brew Recovery Session',
 'Lari santai lima kilometer mengitari koridor hijau Kota Sukabumi di Minggu pagi, ditutup dengan sesi pendinginan dan racikan cold brew citrus segar.',
 'Rutinitas lari pagi 5K bersama komunitas pelari Sukabumi dengan titik start dan finis di Habbit Coffee Bhayangkara.',
 '2027-01-03', '03', 'Jan 2027', '03 Jan 2027', '06.00 – 09.30 WIB',
 'Jl. Bhayangkara, Kota Sukabumi', 'Habbit Coffee Bhayangkara',
 'Jl. Bhayangkara No. 91, Gunungpuyuh, Kota Sukabumi, Jawa Barat 43122',
 'https://maps.google.com/?q=Jl.+Bhayangkara+No.+91+Sukabumi',
 '/src/assets/images/gallery_habbit_morning_1797177560396.jpg',
 'Pendaftaran Dibuka', 'Kuota 80 pelari', 1, 'Jadwal & Sesi', 'Rangkaian Agenda', 1, 'none'),

(6, 'news-toean-ajam-heritage-menu', 'news', 'Peluncuran Menu', 4, 'RM. TOEAN AJAM',
 'RM. TOEAN AJAM Luncurkan Paket Jamuan Keluarga & Menu Rempah Baru',
 'Memperkenalkan sajian jamuan meja tengah berkapasitas empat hingga delapan orang dengan variasi sambal dadak khas Parahyangan dan hidangan penutup tradisional.',
 'Paket jamuan meja tengah terbaru hadir setiap hari untuk menemani momen kumpul keluarga dan kolega di Jalan Surya Kencana.',
 '2026-11-19', '19', 'Nov 2026', '19 Nov 2026', '10.00 – 22.00 WIB',
 'Jl. Surya Kencana, Cikole, Sukabumi', 'RM. TOEAN AJAM Surya Kencana',
 'Jl. Surya Kencana No. 82, Cikole, Kota Sukabumi, Jawa Barat 43111',
 'https://maps.google.com/?q=RM+Toean+Ajam+Surya+Kencana+Sukabumi',
 '/src/assets/images/gallery_toean_interior_1797177560876.jpg',
 'Menu Tersedia', 'Reservasi Meja Dibuka', 0, 'Poin Penting', 'Sorotan Menu', 0, 'none');

INSERT INTO `news_event_highlights` (`news_event_id`, `item_index`, `title`, `description`, `sort_order`) VALUES
(1, '01', '09.00 – 11.00 WIB · Morning Brew & Vinyl Browsing', 'Sesi minum kopi pagi, pembukaan stan rilisan fisik piringan hitam, dan pameran sketsa ruang Habit Group.', 1),
(1, '02', '13.30 – 15.30 WIB · Talkshow Ruang Ketiga & Kreativitas Kota', 'Diskusi santai bersama Nadia Kusuma & Tara Maheswari tentang masa depan ruang publik kreatif di Jawa Barat.', 2),
(1, '03', '16.30 – 20.30 WIB · Acoustic Sunset & Listening Session', 'Penampilan musik kurasi di amfiteater rumput disertai suguhan donat brioche hangat dan cokelat panas.', 3),
(2, '01', 'Konsep Dapur Kaca Terbuka', 'Tamu dapat menikmati aroma dan visual langsung pembuatan donat brioche hangat sepanjang hari.', 1),
(2, '02', '8 Varian Glasir Musiman Baru', 'Termasuk Cokelat Garut 70%, Susu Murni Selabintana, Matcha Uji, dan Karamel Kopi Aren.', 2),
(2, '03', 'Layanan Hampers & Menara Donat Acara', 'Mendukung pemesanan khusus untuk pernikahan, ulang tahun, dan rapat kantor di wilayah Sukabumi.', 3);

INSERT INTO `news_event_galleries` (`news_event_id`, `image_url`, `caption`, `sort_order`) VALUES
(1, '/src/assets/images/brand_someware_coffee_1797175749822.jpg', 'Area teras dan halaman rumput Someware Coffee Selabintana sebagai panggung utama acara.', 1),
(1, '/src/assets/images/cover_birthday_gathering_1797181046771.jpg', 'Kolaborasi sajian kudapan dan kopi dari Our Brands sepanjang sesi open house.', 2),
(2, '/src/assets/images/brand_donat_penatu_1797175755009.jpg', 'Etalase utama di Jl. Mayawati No. 59 dengan deretan boks bernomor khas Penatu.', 1),
(2, '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg', 'Aktivitas tim dapur pastry mempersiapkan glasir buah dan krim segar setiap pagi.', 2);

-- ============================================================================
-- 10. CAREER & BUDAYA KERJA
-- ============================================================================
DROP TABLE IF EXISTS `career_culture_cards`;
DROP TABLE IF EXISTS `career_requirements`;
DROP TABLE IF EXISTS `careers`;

CREATE TABLE `career_culture_cards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(120) NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `career_culture_cards` (`title`, `image_url`, `sort_order`) VALUES
('Bar & Hospitality Collective', '/src/assets/images/cover_crew_service_1797181048823.jpg', 1),
('Creative Studio & R&D Team', '/src/assets/images/cover_career_studio_1797181049608.jpg', 2),
('Artisan Culinary Kitchen', '/src/assets/images/gallery_penatu_kitchen_1797177561066.jpg', 3);

CREATE TABLE `careers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(100) NOT NULL,
  `department` ENUM('coffee','kitchen','hospitality','hq') NOT NULL,
  `brand_id` INT UNSIGNED NULL DEFAULT NULL,
  `brand_label` VARCHAR(140) NOT NULL,
  `employment_type` VARCHAR(80) NOT NULL DEFAULT 'Full-time',
  `title` VARCHAR(160) NOT NULL,
  `summary` TEXT NOT NULL,
  `location` VARCHAR(140) NOT NULL,
  `is_open` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_career_slug` (`slug`),
  CONSTRAINT `fk_career_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `career_requirements` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `career_id` INT UNSIGNED NOT NULL,
  `requirement_text` VARCHAR(255) NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_creq_career` FOREIGN KEY (`career_id`) REFERENCES `careers`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `careers` (`id`, `slug`, `department`, `brand_id`, `brand_label`, `employment_type`, `title`, `summary`, `location`, `is_open`, `sort_order`) VALUES
(1, 'senior-barista-sensory-lead', 'coffee', 2, 'Habbit Coffee', 'Full-time', 'Senior Barista & Sensory Lead', '<p>Memimpin kalibrasi ekstraksi harian, riset biji sangrai, serta pembinaan barista baru di koridor Bhayangkara dan Selabintana.</p>', 'Sukabumi', 1, 1),
(2, 'artisan-baker-kitchen-rnd', 'kitchen', 6, 'Toko Donat Penatu', 'Full-time', 'Artisan Baker & Kitchen R&D', '<p>Mengelola fermentasi adonan 24 jam serta riset pengembangan rasa lintas dapur brand kuliner kami.</p>', 'Kota Sukabumi', 1, 2),
(3, 'visual-director-storyteller', 'hq', NULL, 'Habit Group HQ', 'Full-time · Hybrid', 'Visual Director & Storyteller', '<p>Merancang narasi fotografi editorial, kampanye visual, dan arah artistik untuk seluruh Our Brands.</p>', 'Sukabumi', 1, 3),
(4, 'guest-experience-sanctuary-manager', 'hospitality', 5, 'Villa Like Ubud', 'Full-time', 'Guest Experience & Sanctuary Manager', '<p>Memastikan standar penerimaan tamu di jaringan vila dan destinasi alam berjalan hangat dan tertata rapi.</p>', 'Selabintana & Cisaat, Sukabumi', 1, 4);

INSERT INTO `career_requirements` (`career_id`, `requirement_text`, `sort_order`) VALUES
(1, 'Pengalaman minimal 2 tahun di specialty coffee bar', 1),
(1, 'Menguasai kalibrasi manual brew V60 & espresso', 2),
(1, 'Komunikatif dan nyaman membangun interaksi komunitas', 3),
(2, 'Pengalaman dapur pastry atau kuliner minimal 1 tahun', 1),
(2, 'Teliti menjaga suhu fermentasi dan konsistensi tekstur', 2),
(2, 'Siap bekerja kolaboratif di shift produksi pagi', 3),
(3, 'Peka terhadap bahasa visual dan kultur kreatif masa kini', 1),
(3, 'Mahir memotret arsitektur ruang, kuliner, dan potret manusia', 2),
(3, 'Terbiasa memimpin produksi visual lapangan', 3),
(4, 'Berpengalaman di boutique hospitality atau villa resort', 1),
(4, 'Fasih berbahasa Indonesia dan Inggris dengan ramah', 2),
(4, 'Teliti terhadap detail atmosfer ruang', 3);

-- ============================================================================
-- 11. CONTACT TOPICS & FORM SUBMISSIONS (INBOX UNTUK PANEL ADMIN)
-- ============================================================================
DROP TABLE IF EXISTS `contact_topics`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `event_rsvps`;
DROP TABLE IF EXISTS `career_applications`;
DROP TABLE IF EXISTS `newsletter_subscribers`;

CREATE TABLE `contact_topics` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `topic_key` VARCHAR(40) NOT NULL,
  `label` VARCHAR(80) NOT NULL,
  `template_text` TEXT NOT NULL,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_topic_key` (`topic_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `contact_topics` (`topic_key`, `label`, `template_text`, `sort_order`) VALUES
('kemitraan', 'Ajakan Kolaborasi', 'Halo tim Habit Group, kami ingin mengajak kolaborasi kreatif / aktivasi bersama.', 1),
('whatnew', 'Info What’s New', 'Halo Habit Group, kami tertarik mengetahui rencana pembukaan ruang baru dan rilis terbaru.', 2),
('media', 'Media & Kemitraan', 'Halo manajemen Habit Group, kami ingin berdiskusi perihal kemitraan properti atau liputan.', 3);

CREATE TABLE `contact_messages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `topic_key` VARCHAR(40) NULL DEFAULT NULL,
  `target_brand` VARCHAR(120) NOT NULL DEFAULT 'Habit Group HQ (Umum)',
  `sender_name` VARCHAR(120) NOT NULL,
  `sender_email` VARCHAR(140) NOT NULL,
  `message_body` TEXT NOT NULL,
  `source_page` ENUM('home','contact','brand-detail') NOT NULL DEFAULT 'contact',
  `status` ENUM('unread','replied','archived') NOT NULL DEFAULT 'unread',
  `admin_notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_contact_status` (`status`),
  KEY `idx_contact_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `event_rsvps` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `news_event_id` INT UNSIGNED NULL DEFAULT NULL,
  `event_title_snapshot` VARCHAR(220) NOT NULL,
  `brand_name_snapshot` VARCHAR(140) NULL DEFAULT NULL,
  `event_location_snapshot` VARCHAR(160) NULL DEFAULT NULL,
  `guest_name` VARCHAR(120) NOT NULL,
  `guest_email` VARCHAR(140) NOT NULL,
  `guest_phone` VARCHAR(40) NULL DEFAULT NULL,
  `guest_count` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `source_page` ENUM('modal','detail') NOT NULL DEFAULT 'detail',
  `ticket_code` VARCHAR(32) NULL DEFAULT NULL,
  `status` ENUM('confirmed','checked_in','cancelled') NOT NULL DEFAULT 'confirmed',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rsvp_event` (`news_event_id`),
  KEY `idx_rsvp_status` (`status`),
  CONSTRAINT `fk_rsvp_news` FOREIGN KEY (`news_event_id`) REFERENCES `news_events`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `career_applications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `career_id` INT UNSIGNED NULL DEFAULT NULL,
  `job_title_snapshot` VARCHAR(160) NOT NULL,
  `brand_snapshot` VARCHAR(140) NOT NULL,
  `location_snapshot` VARCHAR(140) NULL DEFAULT NULL,
  `applicant_name` VARCHAR(120) NOT NULL,
  `applicant_email` VARCHAR(140) NOT NULL,
  `applicant_phone` VARCHAR(40) NOT NULL,
  `cv_file_path` VARCHAR(255) NULL DEFAULT NULL,
  `cv_original_name` VARCHAR(180) NULL DEFAULT NULL,
  `cv_size_bytes` INT UNSIGNED NULL DEFAULT NULL,
  `portfolio_url` VARCHAR(255) NULL DEFAULT NULL,
  `status` ENUM('submitted','reviewing','interview','accepted','rejected') NOT NULL DEFAULT 'submitted',
  `admin_notes` TEXT NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_app_career` (`career_id`),
  KEY `idx_app_status` (`status`),
  CONSTRAINT `fk_app_career` FOREIGN KEY (`career_id`) REFERENCES `careers`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `newsletter_subscribers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(140) NOT NULL,
  `status` ENUM('active','unsubscribed') NOT NULL DEFAULT 'active',
  `subscribed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subscriber_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
