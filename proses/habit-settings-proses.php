<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

// 1. SIMPAN WEB SETTINGS & INTRO TRIPTYCH
if ($action === 'save_web_settings') {
    $site_name               = mysqli_real_escape_string($conn, trim($_POST['site_name'] ?? 'Habit Group'));
    $site_tagline            = mysqli_real_escape_string($conn, trim($_POST['site_tagline'] ?? ''));
    $meta_title              = mysqli_real_escape_string($conn, trim($_POST['meta_title'] ?? ''));
    $meta_description        = mysqli_real_escape_string($conn, cleanRichHtml($_POST['meta_description'] ?? ''));
    $og_image_url            = mysqli_real_escape_string($conn, handleImageUpload('og_image_url_file', $_POST['og_image_url'] ?? ''));
    $default_theme           = ($_POST['default_theme'] ?? 'dark') === 'light' ? 'light' : 'dark';

    $hq_eyebrow              = mysqli_real_escape_string($conn, trim($_POST['hq_eyebrow'] ?? 'Habit Group HQ'));
    $hq_location_short       = mysqli_real_escape_string($conn, trim($_POST['hq_location_short'] ?? ''));
    $hq_address              = mysqli_real_escape_string($conn, cleanRichHtml($_POST['hq_address'] ?? ''));
    $hq_email                = mysqli_real_escape_string($conn, trim($_POST['hq_email'] ?? ''));
    $hq_phone                = mysqli_real_escape_string($conn, trim($_POST['hq_phone'] ?? ''));
    $footer_headline         = mysqli_real_escape_string($conn, trim($_POST['footer_headline'] ?? ''));
    $footer_cta_label        = mysqli_real_escape_string($conn, trim($_POST['footer_cta_label'] ?? ''));
    $footer_copyright        = mysqli_real_escape_string($conn, trim($_POST['footer_copyright'] ?? ''));

    $intro_enabled           = isset($_POST['intro_enabled']) && $_POST['intro_enabled'] == '1' ? 1 : 0;
    $intro_eyebrow           = mysqli_real_escape_string($conn, trim($_POST['intro_eyebrow'] ?? ''));
    $intro_word_1            = mysqli_real_escape_string($conn, trim($_POST['intro_word_1'] ?? 'Habit'));
    $intro_word_2            = mysqli_real_escape_string($conn, trim($_POST['intro_word_2'] ?? 'Group'));
    $intro_footer_left       = mysqli_real_escape_string($conn, trim($_POST['intro_footer_left'] ?? ''));
    $intro_footer_right      = mysqli_real_escape_string($conn, trim($_POST['intro_footer_right'] ?? ''));
    $intro_bg_image          = mysqli_real_escape_string($conn, handleImageUpload('intro_bg_image_file', $_POST['intro_bg_image'] ?? ''));
    $intro_duration_ms       = (int)($_POST['intro_duration_ms'] ?? 2650);

    $coming_soon_badge       = mysqli_real_escape_string($conn, trim($_POST['coming_soon_badge'] ?? ''));
    $coming_soon_headline    = mysqli_real_escape_string($conn, trim($_POST['coming_soon_headline'] ?? ''));
    $coming_soon_description = mysqli_real_escape_string($conn, cleanRichHtml($_POST['coming_soon_description'] ?? ''));
    $coming_soon_cta_label   = mysqli_real_escape_string($conn, trim($_POST['coming_soon_cta_label'] ?? ''));
    $coming_soon_bg_image    = mysqli_real_escape_string($conn, handleImageUpload('coming_soon_bg_image_file', $_POST['coming_soon_bg_image'] ?? ''));

    $divider_eyebrow         = mysqli_real_escape_string($conn, trim($_POST['divider_eyebrow'] ?? ''));
    $divider_headline        = mysqli_real_escape_string($conn, trim($_POST['divider_headline'] ?? ''));
    $divider_subcopy         = mysqli_real_escape_string($conn, cleanRichHtml($_POST['divider_subcopy'] ?? ''));
    $divider_bg_image        = mysqli_real_escape_string($conn, handleImageUpload('divider_bg_image_file', $_POST['divider_bg_image'] ?? ''));

    $newsletter_eyebrow      = mysqli_real_escape_string($conn, trim($_POST['newsletter_eyebrow'] ?? ''));
    $newsletter_headline     = mysqli_real_escape_string($conn, trim($_POST['newsletter_headline'] ?? ''));

    $sql = "UPDATE web_settings SET
        site_name = '$site_name',
        site_tagline = '$site_tagline',
        meta_title = '$meta_title',
        meta_description = '$meta_description',
        og_image_url = '$og_image_url',
        default_theme = '$default_theme',
        hq_eyebrow = '$hq_eyebrow',
        hq_location_short = '$hq_location_short',
        hq_address = '$hq_address',
        hq_email = '$hq_email',
        hq_phone = '$hq_phone',
        footer_headline = '$footer_headline',
        footer_cta_label = '$footer_cta_label',
        footer_copyright = '$footer_copyright',
        intro_enabled = $intro_enabled,
        intro_eyebrow = '$intro_eyebrow',
        intro_word_1 = '$intro_word_1',
        intro_word_2 = '$intro_word_2',
        intro_footer_left = '$intro_footer_left',
        intro_footer_right = '$intro_footer_right',
        intro_bg_image = '$intro_bg_image',
        intro_duration_ms = $intro_duration_ms,
        coming_soon_badge = '$coming_soon_badge',
        coming_soon_headline = '$coming_soon_headline',
        coming_soon_description = '$coming_soon_description',
        coming_soon_cta_label = '$coming_soon_cta_label',
        coming_soon_bg_image = '$coming_soon_bg_image',
        divider_eyebrow = '$divider_eyebrow',
        divider_headline = '$divider_headline',
        divider_subcopy = '$divider_subcopy',
        divider_bg_image = '$divider_bg_image',
        newsletter_eyebrow = '$newsletter_eyebrow',
        newsletter_headline = '$newsletter_headline'
        WHERE id = 1";

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menyimpan Web Settings: ' . mysqli_error($conn));
    }

    foreach (['left', 'center', 'right'] as $slot) {
        if (isset($_POST['triptych_label_' . $slot])) {
            $lbl = mysqli_real_escape_string($conn, trim($_POST['triptych_label_' . $slot]));
            $img = mysqli_real_escape_string($conn, handleImageUpload('triptych_image_' . $slot . '_file', $_POST['triptych_image_' . $slot] ?? ''));
            mysqli_query($conn, "UPDATE intro_triptych_cards SET label = '$lbl', image_url = '$img' WHERE setting_id = 1 AND position_slot = '$slot'");
        }
    }

    jsonOut(true, 'Web Settings & Konfigurasi Intro berhasil disimpan.');
}

// 2. SIMPAN PAGE SETTINGS (preserve teknis: menu_index, url_path, seo_title, sort_order)
if ($action === 'save_page_setting') {
    $id       = (int)($_POST['id'] ?? 0);
    $existing = $id > 0 ? qOne($conn, "SELECT * FROM page_settings WHERE id = $id LIMIT 1") : null;
    if (!$existing) {
        jsonOut(false, 'ID halaman tidak valid.');
    }

    $nav_label      = mysqli_real_escape_string($conn, trim($_POST['nav_label'] ?? $existing['nav_label']));
    $show_in_topbar = isset($_POST['show_in_topbar']) && $_POST['show_in_topbar'] == '1' ? 1 : 0;
    $show_in_menu   = isset($_POST['show_in_menu']) && $_POST['show_in_menu'] == '1' ? 1 : 0;
    $show_in_footer = isset($_POST['show_in_footer']) && $_POST['show_in_footer'] == '1' ? 1 : 0;
    $cover_eyebrow  = mysqli_real_escape_string($conn, trim($_POST['cover_eyebrow'] ?? ''));
    $cover_title    = mysqli_real_escape_string($conn, trim($_POST['cover_title'] ?? ''));
    $cover_subtitle = mysqli_real_escape_string($conn, cleanRichHtml($_POST['cover_subtitle'] ?? ''));
    $cover_image    = mysqli_real_escape_string($conn, handleImageUpload('cover_image_file', $_POST['cover_image'] ?? $existing['cover_image']));
    $seo_title      = mysqli_real_escape_string($conn, ($cover_title !== '' ? $cover_title . ' — Habit Group Indonesia' : $existing['seo_title']));
    $seo_desc       = mysqli_real_escape_string($conn, cleanRichHtml($_POST['seo_description'] ?? ''));

    $sql = "UPDATE page_settings SET
        nav_label = '$nav_label',
        show_in_topbar = $show_in_topbar,
        show_in_menu = $show_in_menu,
        show_in_footer = $show_in_footer,
        cover_eyebrow = '$cover_eyebrow',
        cover_title = '$cover_title',
        cover_subtitle = '$cover_subtitle',
        cover_image = '$cover_image',
        seo_title = '$seo_title',
        seo_description = '$seo_desc'
        WHERE id = $id";

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal memperbarui halaman: ' . mysqli_error($conn));
    }
    jsonOut(true, 'Pengaturan halaman berhasil diperbarui.');
}

// 3. SIMPAN HOME SECTION COPY BLOCK
if ($action === 'save_home_section') {
    $id          = (int)($_POST['id'] ?? 0);
    $eyebrow     = mysqli_real_escape_string($conn, trim($_POST['eyebrow'] ?? ''));
    $headline    = mysqli_real_escape_string($conn, trim($_POST['headline'] ?? ''));
    $description = mysqli_real_escape_string($conn, cleanRichHtml($_POST['description'] ?? ''));
    $cta_label   = mysqli_real_escape_string($conn, trim($_POST['cta_label'] ?? ''));
    $cta_url     = mysqli_real_escape_string($conn, trim($_POST['cta_url'] ?? ''));
    $image_url   = mysqli_real_escape_string($conn, handleImageUpload('image_url_file', $_POST['image_url'] ?? ''));
    $is_active   = isset($_POST['is_active']) && $_POST['is_active'] == '1' ? 1 : 0;

    if ($id <= 0 || $headline === '') {
        jsonOut(false, 'ID section dan headline wajib diisi.');
    }

    $sql = "UPDATE home_sections SET
        eyebrow = '$eyebrow',
        headline = '$headline',
        description = '$description',
        cta_label = '$cta_label',
        cta_url = '$cta_url',
        image_url = '$image_url',
        is_active = $is_active
        WHERE id = $id";

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal memperbarui section home: ' . mysqli_error($conn));
    }
    jsonOut(true, 'Home section berhasil disimpan.');
}

// 4. CRUD CINEMA SLIDES (index_code & sort_order otomatis)
if ($action === 'save_cinema_slide') {
    $id             = (int)($_POST['id'] ?? 0);
    $brand_id_raw   = trim($_POST['brand_id'] ?? '');
    $brand_id_sql   = $brand_id_raw !== '' && (int)$brand_id_raw > 0 ? (int)$brand_id_raw : 'NULL';
    $location_label = mysqli_real_escape_string($conn, trim($_POST['location_label'] ?? ''));
    $image_url      = mysqli_real_escape_string($conn, handleImageUpload('image_url_file', $_POST['image_url'] ?? '/assets/images/artisan_coffee.jpg'));
    $alt_text       = mysqli_real_escape_string($conn, trim($_POST['alt_text'] ?? ''));
    $is_active      = isset($_POST['is_active']) && $_POST['is_active'] == '1' ? 1 : 0;

    if ($location_label === '' || $image_url === '') {
        jsonOut(false, 'Label lokasi dan gambar slide wajib diisi.');
    }

    if ($id > 0) {
        $sql = "UPDATE cinema_slides SET
            brand_id = $brand_id_sql,
            location_label = '$location_label',
            image_url = '$image_url',
            alt_text = '$alt_text',
            is_active = $is_active
            WHERE id = $id";
    } else {
        $index_code = mysqli_real_escape_string($conn, nextIndexCode($conn, 'cinema_slides'));
        $sort_order = nextSortOrder($conn, 'cinema_slides');
        $sql = "INSERT INTO cinema_slides (index_code, brand_id, location_label, image_url, alt_text, sort_order, is_active)
            VALUES ('$index_code', $brand_id_sql, '$location_label', '$image_url', '$alt_text', $sort_order, $is_active)";
    }

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menyimpan slide: ' . mysqli_error($conn));
    }
    jsonOut(true, 'Slide hero berhasil disimpan.');
}

if ($action === 'delete_cinema_slide') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM cinema_slides WHERE id = $id");
    jsonOut(true, 'Slide hero berhasil dihapus.');
}

jsonOut(false, 'Aksi tidak dikenal.');
