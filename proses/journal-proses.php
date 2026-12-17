<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

if ($action === 'get_journal_detail') {
    $id = (int)($_GET['id'] ?? 0);
    $journal = qOne($conn, "SELECT * FROM journals WHERE id = $id LIMIT 1");
    if (!$journal) jsonOut(false, 'Journal tidak ditemukan.');
    $sections = qAll($conn, "SELECT * FROM journal_sections WHERE journal_id = $id ORDER BY sort_order ASC, id ASC");
    $galleries = qAll($conn, "SELECT * FROM journal_galleries WHERE journal_id = $id ORDER BY sort_order ASC, id ASC");
    $points = qAll($conn, "SELECT * FROM journal_key_points WHERE journal_id = $id ORDER BY sort_order ASC, id ASC");
    jsonOut(true, 'OK', [
        'journal'   => $journal,
        'sections'  => $sections,
        'galleries' => $galleries,
        'points'    => $points
    ]);
}

if ($action === 'save_journal') {
    $id        = (int)($_POST['id'] ?? 0);
    $existing  = $id > 0 ? qOne($conn, "SELECT * FROM journals WHERE id = $id LIMIT 1") : null;
    $rawTitle  = trim($_POST['title'] ?? '');
    if ($rawTitle === '') jsonOut(false, 'Judul artikel wajib diisi.');

    $category       = ($_POST['category'] ?? 'ruang') === 'rasa' ? 'rasa' : 'ruang';
    $category_label = $category === 'rasa' ? 'Dapur & Rasa' : 'Ruang & Arsitektur';

    // Relasi Brand -> brand_tag otomatis
    $brand_id_raw = trim($_POST['brand_id'] ?? '');
    $brand_id_sql = $brand_id_raw !== '' && (int)$brand_id_raw > 0 ? (int)$brand_id_raw : 'NULL';
    $brand_tag_val = 'Habit Group';
    if ($brand_id_sql !== 'NULL') {
        $bRow = qOne($conn, "SELECT name FROM brands WHERE id = $brand_id_sql LIMIT 1");
        if ($bRow && !empty($bRow['name'])) {
            $brand_tag_val = $bRow['name'];
        }
    }

    // Relasi Penerbit / Author -> admin_users aktif di session
    $admin = currentAdminUser($conn);
    $author_user_id = $existing && !empty($existing['author_user_id']) ? (int)$existing['author_user_id'] : (int)$admin['id'];
    $authorRow = qOne($conn, "SELECT id, full_name, role FROM admin_users WHERE id = $author_user_id LIMIT 1") ?: $admin;
    $author_name_val  = $authorRow['full_name'] ?: 'Admin Habit Group';
    $author_role_val  = ucfirst((string)($authorRow['role'] ?? 'editor')) . ' · Habit Group';
    $author_photo_val = '/assets/images/admin_avatar.jpg';

    // Auto tanggal publish & read time
    $pubDateVal = ($existing && !empty($existing['published_date'])) ? $existing['published_date'] : date('Y-m-d');
    $dateParts  = indonesianDateParts($pubDateVal);
    $pubDateLbl = $dateParts['full_date_label'];

    $rawOpening = cleanRichHtml($_POST['opening_paragraphs'] ?? '');
    $read_time_val = calcReadTime($rawOpening);

    $rawExcerpt = cleanRichHtml($_POST['excerpt'] ?? '');
    if (trim(strip_tags($rawExcerpt)) === '') {
        $rawExcerpt = plainSnippet($rawOpening, 165);
    }

    $rawPullQuote = trim($_POST['pull_quote'] ?? '');
    $pullCiteVal  = $rawPullQuote !== '' ? ($author_name_val . ' · ' . $brand_tag_val) : '';

    $slugVal      = uniqueSlug($conn, 'journals', $rawTitle, $id);
    $indexCodeVal = $existing ? $existing['index_code'] : nextIndexCode($conn, 'journals');

    $slug               = mysqli_real_escape_string($conn, $slugVal);
    $index_code         = mysqli_real_escape_string($conn, $indexCodeVal);
    $cat_lbl_sql        = mysqli_real_escape_string($conn, $category_label);
    $brand_tag          = mysqli_real_escape_string($conn, $brand_tag_val);
    $title              = mysqli_real_escape_string($conn, $rawTitle);
    $subtitle           = mysqli_real_escape_string($conn, trim($_POST['subtitle'] ?? ''));
    $excerpt            = mysqli_real_escape_string($conn, $rawExcerpt);
    $location_label     = mysqli_real_escape_string($conn, trim($_POST['location_label'] ?? 'Sukabumi'));
    $published_date     = mysqli_real_escape_string($conn, $pubDateVal);
    $published_date_lbl = mysqli_real_escape_string($conn, $pubDateLbl);
    $read_time          = mysqli_real_escape_string($conn, $read_time_val);
    $author_name        = mysqli_real_escape_string($conn, $author_name_val);
    $author_role        = mysqli_real_escape_string($conn, $author_role_val);
    $author_photo       = mysqli_real_escape_string($conn, $author_photo_val);
    $cover_image        = mysqli_real_escape_string($conn, handleImageUpload('cover_image_file', $_POST['cover_image'] ?? ($existing['cover_image'] ?? '/assets/images/artisan_coffee.jpg')));
    $opening_paragraphs = mysqli_real_escape_string($conn, $rawOpening);
    $pull_quote         = mysqli_real_escape_string($conn, $rawPullQuote);
    $pull_quote_cite    = mysqli_real_escape_string($conn, $pullCiteVal);
    $home_slot          = in_array($_POST['home_slot'] ?? 'none', ['lead', 'pair', 'none'], true) ? $_POST['home_slot'] : 'none';
    $status             = ($_POST['status'] ?? 'published') === 'draft' ? 'draft' : 'published';

    if ($id > 0) {
        $sql = "UPDATE journals SET
            slug='$slug', category='$category', category_label='$cat_lbl_sql',
            brand_id=$brand_id_sql, brand_tag='$brand_tag', author_user_id=$author_user_id,
            title='$title', subtitle='$subtitle', excerpt='$excerpt',
            location_label='$location_label', read_time='$read_time',
            author_name='$author_name', author_role='$author_role', author_photo='$author_photo',
            cover_image='$cover_image', opening_paragraphs='$opening_paragraphs', pull_quote='$pull_quote',
            pull_quote_cite='$pull_quote_cite', home_slot='$home_slot', status='$status'
            WHERE id=$id";
    } else {
        $sql = "INSERT INTO journals (
            slug, index_code, category, category_label, brand_id, brand_tag, author_user_id, title, subtitle, excerpt,
            location_label, published_date, published_date_label, read_time, author_name, author_role,
            author_photo, cover_image, opening_paragraphs, pull_quote, pull_quote_cite, home_slot, status
        ) VALUES (
            '$slug', '$index_code', '$category', '$cat_lbl_sql', $brand_id_sql, '$brand_tag', $author_user_id, '$title', '$subtitle', '$excerpt',
            '$location_label', '$published_date', '$published_date_lbl', '$read_time', '$author_name', '$author_role',
            '$author_photo', '$cover_image', '$opening_paragraphs', '$pull_quote', '$pull_quote_cite', '$home_slot', '$status'
        )";
    }

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menyimpan journal: ' . mysqli_error($conn));
    }
    jsonOut(true, 'Artikel Journal berhasil disimpan.');
}

if ($action === 'delete_journal') {
    mysqli_query($conn, "DELETE FROM journals WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Artikel Journal dihapus.');
}

if ($action === 'save_journal_section') {
    $id         = (int)($_POST['id'] ?? 0);
    $journal_id = (int)($_POST['journal_id'] ?? 0);
    $heading    = mysqli_real_escape_string($conn, trim($_POST['heading'] ?? ''));
    $body       = mysqli_real_escape_string($conn, cleanRichHtml($_POST['body_paragraphs'] ?? ''));
    if ($journal_id <= 0 || $heading === '') jsonOut(false, 'Heading sub-bagian wajib diisi.');

    if ($id > 0) {
        mysqli_query($conn, "UPDATE journal_sections SET heading='$heading', body_paragraphs='$body' WHERE id=$id AND journal_id=$journal_id");
    } else {
        $idx  = mysqli_real_escape_string($conn, nextIndexCode($conn, 'journal_sections', "journal_id = $journal_id"));
        $sort = nextSortOrder($conn, 'journal_sections', "journal_id = $journal_id");
        mysqli_query($conn, "INSERT INTO journal_sections (journal_id, section_index, heading, body_paragraphs, sort_order) VALUES ($journal_id,'$idx','$heading','$body',$sort)");
    }
    jsonOut(true, 'Sub-bagian journal disimpan.');
}

if ($action === 'delete_journal_section') {
    mysqli_query($conn, "DELETE FROM journal_sections WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Sub-bagian journal dihapus.');
}

if ($action === 'save_journal_point') {
    $id         = (int)($_POST['id'] ?? 0);
    $journal_id = (int)($_POST['journal_id'] ?? 0);
    $point_text = mysqli_real_escape_string($conn, trim($_POST['point_text'] ?? ''));
    if ($journal_id <= 0 || $point_text === '') jsonOut(false, 'Isi poin ringkas wajib diisi.');

    if ($id > 0) {
        mysqli_query($conn, "UPDATE journal_key_points SET point_text='$point_text' WHERE id=$id AND journal_id=$journal_id");
    } else {
        $point_index = mysqli_real_escape_string($conn, nextIndexCode($conn, 'journal_key_points', "journal_id = $journal_id"));
        $sort        = nextSortOrder($conn, 'journal_key_points', "journal_id = $journal_id");
        mysqli_query($conn, "INSERT INTO journal_key_points (journal_id, point_index, point_text, sort_order) VALUES ($journal_id,'$point_index','$point_text',$sort)");
    }
    jsonOut(true, 'Key point journal disimpan.');
}

if ($action === 'delete_journal_point') {
    mysqli_query($conn, "DELETE FROM journal_key_points WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Key point dihapus.');
}

jsonOut(false, 'Aksi journal tidak dikenal.');
