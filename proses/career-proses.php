<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

if ($action === 'get_career_detail') {
    $id = (int)($_GET['id'] ?? 0);
    $career = qOne($conn, "SELECT * FROM careers WHERE id = $id LIMIT 1");
    if (!$career) jsonOut(false, 'Lowongan tidak ditemukan.');
    $reqs = qAll($conn, "SELECT * FROM career_requirements WHERE career_id = $id ORDER BY sort_order ASC, id ASC");
    jsonOut(true, 'OK', ['career' => $career, 'requirements' => $reqs]);
}

if ($action === 'save_career') {
    $id       = (int)($_POST['id'] ?? 0);
    $rawTitle = trim($_POST['title'] ?? '');
    if ($rawTitle === '') jsonOut(false, 'Posisi lowongan wajib diisi.');

    $department      = in_array($_POST['department'] ?? 'hq', ['coffee', 'kitchen', 'hospitality', 'hq'], true) ? $_POST['department'] : 'hq';

    // Relasi Brand -> brand_label otomatis
    $brand_id_raw    = trim($_POST['brand_id'] ?? '');
    $brand_id_sql    = $brand_id_raw !== '' && (int)$brand_id_raw > 0 ? (int)$brand_id_raw : 'NULL';
    $brandLabelVal   = 'Habit Group HQ';
    if ($brand_id_sql !== 'NULL') {
        $bRow = qOne($conn, "SELECT name FROM brands WHERE id = $brand_id_sql LIMIT 1");
        if ($bRow && !empty($bRow['name'])) {
            $brandLabelVal = $bRow['name'];
        }
    }

    $slug            = mysqli_real_escape_string($conn, uniqueSlug($conn, 'careers', $rawTitle, $id));
    $brand_label     = mysqli_real_escape_string($conn, $brandLabelVal);
    $employment_type = mysqli_real_escape_string($conn, trim($_POST['employment_type'] ?? 'Full-time'));
    $title           = mysqli_real_escape_string($conn, $rawTitle);
    $summary         = mysqli_real_escape_string($conn, cleanRichHtml($_POST['summary'] ?? ''));
    $location        = mysqli_real_escape_string($conn, trim($_POST['location'] ?? 'Sukabumi'));
    $is_open         = isset($_POST['is_open']) && $_POST['is_open'] == '1' ? 1 : 0;

    if ($id > 0) {
        $sql = "UPDATE careers SET slug='$slug', department='$department', brand_id=$brand_id_sql, brand_label='$brand_label', employment_type='$employment_type', title='$title', summary='$summary', location='$location', is_open=$is_open WHERE id=$id";
    } else {
        $sort_order = nextSortOrder($conn, 'careers');
        $sql = "INSERT INTO careers (slug, department, brand_id, brand_label, employment_type, title, summary, location, is_open, sort_order) VALUES ('$slug','$department',$brand_id_sql,'$brand_label','$employment_type','$title','$summary','$location',$is_open,$sort_order)";
    }

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menyimpan lowongan: ' . mysqli_error($conn));
    }
    jsonOut(true, 'Lowongan karier berhasil disimpan.');
}

if ($action === 'delete_career') {
    mysqli_query($conn, "DELETE FROM careers WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Lowongan dihapus.');
}

if ($action === 'save_career_req') {
    $id        = (int)($_POST['id'] ?? 0);
    $career_id = (int)($_POST['career_id'] ?? 0);
    $req_text  = mysqli_real_escape_string($conn, trim($_POST['requirement_text'] ?? ''));

    if ($career_id <= 0 || $req_text === '') jsonOut(false, 'Teks kualifikasi wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE career_requirements SET requirement_text='$req_text' WHERE id=$id AND career_id=$career_id");
    } else {
        $sort = nextSortOrder($conn, 'career_requirements', "career_id = $career_id");
        mysqli_query($conn, "INSERT INTO career_requirements (career_id, requirement_text, sort_order) VALUES ($career_id, '$req_text', $sort)");
    }
    jsonOut(true, 'Kualifikasi lowongan disimpan.');
}

if ($action === 'delete_career_req') {
    mysqli_query($conn, "DELETE FROM career_requirements WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Kualifikasi dihapus.');
}

if ($action === 'save_culture_card') {
    $id        = (int)($_POST['id'] ?? 0);
    $title     = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $image_url = mysqli_real_escape_string($conn, handleImageUpload('image_url_file', $_POST['image_url'] ?? '/assets/images/artisan_coffee.jpg'));

    if ($title === '' || $image_url === '') jsonOut(false, 'Judul dan gambar budaya kerja wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE career_culture_cards SET title='$title', image_url='$image_url' WHERE id=$id");
    } else {
        $sort = nextSortOrder($conn, 'career_culture_cards');
        mysqli_query($conn, "INSERT INTO career_culture_cards (title, image_url, sort_order) VALUES ('$title','$image_url',$sort)");
    }
    jsonOut(true, 'Kartu budaya kerja disimpan.');
}

if ($action === 'delete_culture_card') {
    mysqli_query($conn, "DELETE FROM career_culture_cards WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Kartu budaya kerja dihapus.');
}

jsonOut(false, 'Aksi Career tidak dikenal.');
