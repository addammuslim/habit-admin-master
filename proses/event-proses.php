<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

if ($action === 'get_event_detail') {
    $id = (int)($_GET['id'] ?? 0);
    $item = qOne($conn, "SELECT * FROM news_events WHERE id = $id LIMIT 1");
    if (!$item) jsonOut(false, 'News/Event tidak ditemukan.');
    $highlights = qAll($conn, "SELECT * FROM news_event_highlights WHERE news_event_id = $id ORDER BY sort_order ASC, id ASC");
    $galleries = qAll($conn, "SELECT * FROM news_event_galleries WHERE news_event_id = $id ORDER BY sort_order ASC, id ASC");
    jsonOut(true, 'OK', ['item' => $item, 'highlights' => $highlights, 'galleries' => $galleries]);
}

if ($action === 'save_event') {
    $id                = (int)($_POST['id'] ?? 0);
    $slug              = mysqli_real_escape_string($conn, trim($_POST['slug'] ?? ''));
    $type              = ($_POST['type'] ?? 'event') === 'news' ? 'news' : 'event';
    $category_label    = mysqli_real_escape_string($conn, trim($_POST['category_label'] ?? ''));
    $brand_id_raw      = trim($_POST['brand_id'] ?? '');
    $brand_id_sql      = $brand_id_raw !== '' ? (int)$brand_id_raw : 'NULL';
    $brand_name        = mysqli_real_escape_string($conn, trim($_POST['brand_name'] ?? 'Habit Group'));
    $title             = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $summary           = mysqli_real_escape_string($conn, trim($_POST['summary'] ?? ''));
    $body_paragraphs   = mysqli_real_escape_string($conn, trim($_POST['body_paragraphs'] ?? ''));
    $event_date        = mysqli_real_escape_string($conn, trim($_POST['event_date'] ?? date('Y-m-d')));
    $day_label         = mysqli_real_escape_string($conn, trim($_POST['day_label'] ?? date('d', strtotime($event_date))));
    $month_year_label  = mysqli_real_escape_string($conn, trim($_POST['month_year_label'] ?? date('M Y', strtotime($event_date))));
    $full_date_label   = mysqli_real_escape_string($conn, trim($_POST['full_date_label'] ?? date('d M Y', strtotime($event_date))));
    $time_label        = mysqli_real_escape_string($conn, trim($_POST['time_label'] ?? '09.00 – 18.00 WIB'));
    $location_short    = mysqli_real_escape_string($conn, trim($_POST['location_short'] ?? 'Sukabumi'));
    $venue_name        = mysqli_real_escape_string($conn, trim($_POST['venue_name'] ?? ''));
    $full_address      = mysqli_real_escape_string($conn, trim($_POST['full_address'] ?? ''));
    $maps_url          = mysqli_real_escape_string($conn, trim($_POST['maps_url'] ?? ''));
    $cover_image       = mysqli_real_escape_string($conn, trim($_POST['cover_image'] ?? '/assets/images/artisan_coffee.jpg'));
    $status_label      = mysqli_real_escape_string($conn, trim($_POST['status_label'] ?? 'Pendaftaran Dibuka'));
    $capacity_label    = mysqli_real_escape_string($conn, trim($_POST['capacity_label'] ?? 'Terbuka'));
    $rsvp_enabled      = isset($_POST['rsvp_enabled']) && $_POST['rsvp_enabled'] == '1' ? 1 : 0;
    $is_spotlight      = isset($_POST['is_spotlight']) && $_POST['is_spotlight'] == '1' ? 1 : 0;
    $home_slot         = in_array($_POST['home_slot'] ?? 'none', ['spotlight', 'timetable', 'none'], true) ? $_POST['home_slot'] : 'none';
    $status            = ($_POST['status'] ?? 'published') === 'draft' ? 'draft' : 'published';

    if ($slug === '' || $title === '') jsonOut(false, 'Slug dan judul agenda/berita wajib diisi.');

    if ($id > 0) {
        $sql = "UPDATE news_events SET
            slug='$slug', type='$type', category_label='$category_label', brand_id=$brand_id_sql,
            brand_name='$brand_name', title='$title', summary='$summary', body_paragraphs='$body_paragraphs',
            event_date='$event_date', day_label='$day_label', month_year_label='$month_year_label',
            full_date_label='$full_date_label', time_label='$time_label', location_short='$location_short',
            venue_name='$venue_name', full_address='$full_address', maps_url='$maps_url', cover_image='$cover_image',
            status_label='$status_label', capacity_label='$capacity_label', rsvp_enabled=$rsvp_enabled,
            is_spotlight=$is_spotlight, home_slot='$home_slot', status='$status'
            WHERE id=$id";
    } else {
        $sql = "INSERT INTO news_events (
            slug, type, category_label, brand_id, brand_name, title, summary, body_paragraphs,
            event_date, day_label, month_year_label, full_date_label, time_label,
            location_short, venue_name, full_address, maps_url, cover_image,
            status_label, capacity_label, rsvp_enabled, is_spotlight, home_slot, status
        ) VALUES (
            '$slug', '$type', '$category_label', $brand_id_sql, '$brand_name', '$title', '$summary', '$body_paragraphs',
            '$event_date', '$day_label', '$month_year_label', '$full_date_label', '$time_label',
            '$location_short', '$venue_name', '$full_address', '$maps_url', '$cover_image',
            '$status_label', '$capacity_label', $rsvp_enabled, $is_spotlight, '$home_slot', '$status'
        )";
    }

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menyimpan News/Event: ' . mysqli_error($conn));
    }
    jsonOut(true, 'News / Event berhasil disimpan.');
}

if ($action === 'delete_event') {
    mysqli_query($conn, "DELETE FROM news_events WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'News / Event dihapus.');
}

if ($action === 'save_event_highlight') {
    $id            = (int)($_POST['id'] ?? 0);
    $news_event_id = (int)($_POST['news_event_id'] ?? 0);
    $item_index    = mysqli_real_escape_string($conn, trim($_POST['item_index'] ?? '01'));
    $title         = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $description   = mysqli_real_escape_string($conn, trim($_POST['description'] ?? ''));
    $sort          = (int)($_POST['sort_order'] ?? 1);
    if ($news_event_id <= 0 || $title === '') jsonOut(false, 'Judul jadwal/sorotan wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE news_event_highlights SET item_index='$item_index', title='$title', description='$description', sort_order=$sort WHERE id=$id AND news_event_id=$news_event_id");
    } else {
        mysqli_query($conn, "INSERT INTO news_event_highlights (news_event_id, item_index, title, description, sort_order) VALUES ($news_event_id,'$item_index','$title','$description',$sort)");
    }
    jsonOut(true, 'Sorotan agenda disimpan.');
}

if ($action === 'delete_event_highlight') {
    mysqli_query($conn, "DELETE FROM news_event_highlights WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Sorotan agenda dihapus.');
}

jsonOut(false, 'Aksi News/Event tidak dikenal.');
