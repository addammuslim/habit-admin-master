<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

// 1. GROUP METRICS
if ($action === 'save_metric') {
    $id         = (int)($_POST['id'] ?? 0);
    $val        = mysqli_real_escape_string($conn, trim($_POST['metric_value'] ?? ''));
    $lbl        = mysqli_real_escape_string($conn, trim($_POST['metric_label'] ?? ''));
    $sub        = mysqli_real_escape_string($conn, trim($_POST['metric_sublabel'] ?? ''));
    $show_home  = isset($_POST['show_on_home']) && $_POST['show_on_home'] == '1' ? 1 : 0;
    $show_about = isset($_POST['show_on_about']) && $_POST['show_on_about'] == '1' ? 1 : 0;

    if ($val === '' || $lbl === '') jsonOut(false, 'Angka & label metrik wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE group_metrics SET metric_value='$val', metric_label='$lbl', metric_sublabel='$sub', show_on_home=$show_home, show_on_about=$show_about WHERE id=$id");
    } else {
        $sort_order = nextSortOrder($conn, 'group_metrics');
        mysqli_query($conn, "INSERT INTO group_metrics (metric_value, metric_label, metric_sublabel, show_on_home, show_on_about, sort_order) VALUES ('$val','$lbl','$sub',$show_home,$show_about,$sort_order)");
    }
    jsonOut(true, 'Metrik Habit Group berhasil disimpan.');
}

if ($action === 'delete_metric') {
    mysqli_query($conn, "DELETE FROM group_metrics WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Metrik dihapus.');
}

// 2. ABOUT STORIES
if ($action === 'save_story') {
    $id        = (int)($_POST['id'] ?? 0);
    $tab_label = mysqli_real_escape_string($conn, trim($_POST['tab_label'] ?? ''));
    $headline  = mysqli_real_escape_string($conn, trim($_POST['headline'] ?? ''));
    $content   = mysqli_real_escape_string($conn, cleanRichHtml($_POST['content'] ?? ''));
    $image_url = mysqli_real_escape_string($conn, handleImageUpload('image_url_file', $_POST['image_url'] ?? '/assets/images/artisan_coffee.jpg'));

    if ($tab_label === '' || $headline === '') jsonOut(false, 'Label tab dan headline wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_stories SET tab_label='$tab_label', headline='$headline', content='$content', image_url='$image_url' WHERE id=$id");
    } else {
        $sort_order = nextSortOrder($conn, 'about_stories');
        mysqli_query($conn, "INSERT INTO about_stories (tab_label, headline, content, image_url, sort_order) VALUES ('$tab_label','$headline','$content','$image_url',$sort_order)");
    }
    jsonOut(true, 'Cerita About berhasil disimpan.');
}

if ($action === 'delete_story') {
    mysqli_query($conn, "DELETE FROM about_stories WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Cerita dihapus.');
}

// 3. VISIONS & MISSIONS (index_code & sort_order otomatis)
if ($action === 'save_vision_mission') {
    $id          = (int)($_POST['id'] ?? 0);
    $item_type   = ($_POST['item_type'] ?? 'mission') === 'vision' ? 'vision' : 'mission';
    $title       = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $description = mysqli_real_escape_string($conn, cleanRichHtml($_POST['description'] ?? ''));

    if ($title === '') jsonOut(false, 'Judul visi/misi wajib diisi.');
    if ($id > 0) {
        $idxVal = $item_type === 'vision' ? "NULL" : "index_code";
        mysqli_query($conn, "UPDATE about_visions_missions SET item_type='$item_type', index_code=$idxVal, title='$title', description='$description' WHERE id=$id");
    } else {
        $index_code_sql = $item_type === 'vision' ? "NULL" : "'" . mysqli_real_escape_string($conn, nextIndexCode($conn, 'about_visions_missions', "item_type = 'mission'")) . "'";
        $sort_order     = nextSortOrder($conn, 'about_visions_missions', "item_type = '$item_type'");
        mysqli_query($conn, "INSERT INTO about_visions_missions (item_type, index_code, title, description, sort_order) VALUES ('$item_type',$index_code_sql,'$title','$description',$sort_order)");
    }
    jsonOut(true, 'Visi / Misi berhasil disimpan.');
}

if ($action === 'delete_vision_mission') {
    mysqli_query($conn, "DELETE FROM about_visions_missions WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Visi/Misi dihapus.');
}

// 4. MILESTONES
if ($action === 'save_milestone') {
    $id          = (int)($_POST['id'] ?? 0);
    $year_label  = mysqli_real_escape_string($conn, trim($_POST['year_label'] ?? ''));
    $title       = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $description = mysqli_real_escape_string($conn, cleanRichHtml($_POST['description'] ?? ''));
    $image_url   = mysqli_real_escape_string($conn, handleImageUpload('image_url_file', $_POST['image_url'] ?? '/assets/images/artisan_coffee.jpg'));

    if ($year_label === '' || $title === '') jsonOut(false, 'Tahun dan judul milestone wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_milestones SET year_label='$year_label', title='$title', description='$description', image_url='$image_url' WHERE id=$id");
    } else {
        $sort_order = nextSortOrder($conn, 'about_milestones');
        mysqli_query($conn, "INSERT INTO about_milestones (year_label, title, description, image_url, sort_order) VALUES ('$year_label','$title','$description','$image_url',$sort_order)");
    }
    jsonOut(true, 'Milestone berhasil disimpan.');
}

if ($action === 'delete_milestone') {
    mysqli_query($conn, "DELETE FROM about_milestones WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Milestone dihapus.');
}

// 5. TEAM MEMBERS
if ($action === 'save_team_member') {
    $id        = (int)($_POST['id'] ?? 0);
    $name      = mysqli_real_escape_string($conn, trim($_POST['name'] ?? ''));
    $role      = mysqli_real_escape_string($conn, trim($_POST['role'] ?? ''));
    $photo_url = mysqli_real_escape_string($conn, handleImageUpload('photo_url_file', $_POST['photo_url'] ?? '/assets/images/admin_avatar.jpg'));
    $is_active = isset($_POST['is_active']) && $_POST['is_active'] == '1' ? 1 : 0;

    if ($name === '' || $role === '') jsonOut(false, 'Nama dan jabatan tim wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE team_members SET name='$name', role='$role', photo_url='$photo_url', is_active=$is_active WHERE id=$id");
    } else {
        $sort_order = nextSortOrder($conn, 'team_members');
        mysqli_query($conn, "INSERT INTO team_members (name, role, photo_url, sort_order, is_active) VALUES ('$name','$role','$photo_url',$sort_order,$is_active)");
    }
    jsonOut(true, 'Anggota tim kepemimpinan berhasil disimpan.');
}

if ($action === 'delete_team_member') {
    mysqli_query($conn, "DELETE FROM team_members WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Anggota tim dihapus.');
}

// 6. EXPANSION CITIES (city_key & status_label otomatis)
if ($action === 'save_expansion_city') {
    $id           = (int)($_POST['id'] ?? 0);
    $rawCityName  = trim($_POST['city_name'] ?? '');
    if ($rawCityName === '') jsonOut(false, 'Nama kota wajib diisi.');

    $status       = ($_POST['status'] ?? 'target') === 'active' ? 'active' : 'target';
    $statusLblVal = $status === 'active' ? 'Wilayah Aktif' : 'Kisi Target Ekspansi';
    $cityKeyVal   = slugifyText($rawCityName);

    $city_key     = mysqli_real_escape_string($conn, $cityKeyVal);
    $city_name    = mysqli_real_escape_string($conn, $rawCityName);
    $region_label = mysqli_real_escape_string($conn, trim($_POST['region_label'] ?? ''));
    $status_label = mysqli_real_escape_string($conn, $statusLblVal);
    $target_badge = mysqli_real_escape_string($conn, trim($_POST['target_badge'] ?? ($status === 'active' ? 'Aktif' : 'Target Ekspansi')));
    $summary      = mysqli_real_escape_string($conn, cleanRichHtml($_POST['summary'] ?? ''));
    $is_default   = isset($_POST['is_default']) && $_POST['is_default'] == '1' ? 1 : 0;

    if ($is_default === 1) {
        mysqli_query($conn, "UPDATE expansion_cities SET is_default = 0");
    }
    if ($id > 0) {
        mysqli_query($conn, "UPDATE expansion_cities SET city_name='$city_name', region_label='$region_label', status='$status', status_label='$status_label', target_badge='$target_badge', summary='$summary', is_default=$is_default WHERE id=$id");
    } else {
        $sort_order = nextSortOrder($conn, 'expansion_cities');
        mysqli_query($conn, "INSERT INTO expansion_cities (city_key, city_name, region_label, status, status_label, target_badge, summary, is_default, sort_order) VALUES ('$city_key','$city_name','$region_label','$status','$status_label','$target_badge','$summary',$is_default,$sort_order)");
    }
    jsonOut(true, 'Kota ekspansi berhasil disimpan.');
}

if ($action === 'delete_expansion_city') {
    mysqli_query($conn, "DELETE FROM expansion_cities WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Kota ekspansi dihapus.');
}

// 7. ABOUT GALLERY
if ($action === 'save_about_gallery') {
    $id        = (int)($_POST['id'] ?? 0);
    $title     = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $caption   = mysqli_real_escape_string($conn, cleanRichHtml($_POST['caption'] ?? ''));
    $image_url = mysqli_real_escape_string($conn, handleImageUpload('image_url_file', $_POST['image_url'] ?? '/assets/images/artisan_coffee.jpg'));

    if ($title === '' || $image_url === '') jsonOut(false, 'Judul dan gambar galeri wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_gallery SET title='$title', caption='$caption', image_url='$image_url' WHERE id=$id");
    } else {
        $sort_order = nextSortOrder($conn, 'about_gallery');
        mysqli_query($conn, "INSERT INTO about_gallery (title, caption, image_url, sort_order) VALUES ('$title','$caption','$image_url',$sort_order)");
    }
    jsonOut(true, 'Galeri About berhasil disimpan.');
}

if ($action === 'delete_about_gallery') {
    mysqli_query($conn, "DELETE FROM about_gallery WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Item galeri About dihapus.');
}

jsonOut(false, 'Aksi About tidak dikenal.');
