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
    $id                  = (int)($_POST['id'] ?? 0);
    $slug                = mysqli_real_escape_string($conn, trim($_POST['slug'] ?? ''));
    $index_code          = mysqli_real_escape_string($conn, trim($_POST['index_code'] ?? '07'));
    $category            = ($_POST['category'] ?? 'ruang') === 'rasa' ? 'rasa' : 'ruang';
    $category_label      = mysqli_real_escape_string($conn, trim($_POST['category_label'] ?? ($category === 'rasa' ? 'Dapur & Rasa' : 'Ruang & Arsitektur')));
    $brand_tag           = mysqli_real_escape_string($conn, trim($_POST['brand_tag'] ?? 'Habit Group'));
    $title               = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $subtitle            = mysqli_real_escape_string($conn, trim($_POST['subtitle'] ?? ''));
    $excerpt             = mysqli_real_escape_string($conn, trim($_POST['excerpt'] ?? ''));
    $location_label      = mysqli_real_escape_string($conn, trim($_POST['location_label'] ?? 'Sukabumi'));
    $published_date      = mysqli_real_escape_string($conn, trim($_POST['published_date'] ?? date('Y-m-d')));
    $published_date_lbl  = mysqli_real_escape_string($conn, trim($_POST['published_date_label'] ?? date('d M Y')));
    $read_time           = mysqli_real_escape_string($conn, trim($_POST['read_time'] ?? '4 mnt baca'));
    $author_name         = mysqli_real_escape_string($conn, trim($_POST['author_name'] ?? 'Nadia Kusuma'));
    $author_role         = mysqli_real_escape_string($conn, trim($_POST['author_role'] ?? 'Editorial Team'));
    $author_photo        = mysqli_real_escape_string($conn, trim($_POST['author_photo'] ?? '/assets/images/admin_avatar.jpg'));
    $cover_image         = mysqli_real_escape_string($conn, trim($_POST['cover_image'] ?? '/assets/images/artisan_coffee.jpg'));
    $opening_paragraphs  = mysqli_real_escape_string($conn, trim($_POST['opening_paragraphs'] ?? ''));
    $pull_quote          = mysqli_real_escape_string($conn, trim($_POST['pull_quote'] ?? ''));
    $pull_quote_cite     = mysqli_real_escape_string($conn, trim($_POST['pull_quote_cite'] ?? ''));
    $home_slot           = in_array($_POST['home_slot'] ?? 'none', ['lead', 'pair', 'none'], true) ? $_POST['home_slot'] : 'none';
    $status              = ($_POST['status'] ?? 'published') === 'draft' ? 'draft' : 'published';

    if ($slug === '' || $title === '') jsonOut(false, 'Slug dan judul journal wajib diisi.');

    if ($id > 0) {
        $sql = "UPDATE journals SET
            slug='$slug', index_code='$index_code', category='$category', category_label='$category_label',
            brand_tag='$brand_tag', title='$title', subtitle='$subtitle', excerpt='$excerpt',
            location_label='$location_label', published_date='$published_date', published_date_label='$published_date_lbl',
            read_time='$read_time', author_name='$author_name', author_role='$author_role', author_photo='$author_photo',
            cover_image='$cover_image', opening_paragraphs='$opening_paragraphs', pull_quote='$pull_quote',
            pull_quote_cite='$pull_quote_cite', home_slot='$home_slot', status='$status'
            WHERE id=$id";
    } else {
        $sql = "INSERT INTO journals (
            slug, index_code, category, category_label, brand_tag, title, subtitle, excerpt,
            location_label, published_date, published_date_label, read_time, author_name, author_role,
            author_photo, cover_image, opening_paragraphs, pull_quote, pull_quote_cite, home_slot, status
        ) VALUES (
            '$slug', '$index_code', '$category', '$category_label', '$brand_tag', '$title', '$subtitle', '$excerpt',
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
    $idx        = mysqli_real_escape_string($conn, trim($_POST['section_index'] ?? '01'));
    $heading    = mysqli_real_escape_string($conn, trim($_POST['heading'] ?? ''));
    $body       = mysqli_real_escape_string($conn, trim($_POST['body_paragraphs'] ?? ''));
    $sort       = (int)($_POST['sort_order'] ?? 1);
    if ($journal_id <= 0 || $heading === '') jsonOut(false, 'Heading sub-bagian wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE journal_sections SET section_index='$idx', heading='$heading', body_paragraphs='$body', sort_order=$sort WHERE id=$id AND journal_id=$journal_id");
    } else {
        mysqli_query($conn, "INSERT INTO journal_sections (journal_id, section_index, heading, body_paragraphs, sort_order) VALUES ($journal_id,'$idx','$heading','$body',$sort)");
    }
    jsonOut(true, 'Sub-bagian journal disimpan.');
}

if ($action === 'delete_journal_section') {
    mysqli_query($conn, "DELETE FROM journal_sections WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Sub-bagian journal dihapus.');
}

if ($action === 'save_journal_point') {
    $id          = (int)($_POST['id'] ?? 0);
    $journal_id  = (int)($_POST['journal_id'] ?? 0);
    $point_index = mysqli_real_escape_string($conn, trim($_POST['point_index'] ?? '01'));
    $point_text  = mysqli_real_escape_string($conn, trim($_POST['point_text'] ?? ''));
    $sort        = (int)($_POST['sort_order'] ?? 1);
    if ($journal_id <= 0 || $point_text === '') jsonOut(false, 'Isi poin ringkas wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE journal_key_points SET point_index='$point_index', point_text='$point_text', sort_order=$sort WHERE id=$id AND journal_id=$journal_id");
    } else {
        mysqli_query($conn, "INSERT INTO journal_key_points (journal_id, point_index, point_text, sort_order) VALUES ($journal_id,'$point_index','$point_text',$sort)");
    }
    jsonOut(true, 'Key point journal disimpan.');
}

if ($action === 'delete_journal_point') {
    mysqli_query($conn, "DELETE FROM journal_key_points WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Key point dihapus.');
}

jsonOut(false, 'Aksi journal tidak dikenal.');
