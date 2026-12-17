<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

// 1. GROUP METRICS
if ($action === 'save_metric') {
    $id            = (int)($_POST['id'] ?? 0);
    $val           = mysqli_real_escape_string($conn, trim($_POST['metric_value'] ?? ''));
    $lbl           = mysqli_real_escape_string($conn, trim($_POST['metric_label'] ?? ''));
    $sub           = mysqli_real_escape_string($conn, trim($_POST['metric_sublabel'] ?? ''));
    $show_home     = isset($_POST['show_on_home']) && $_POST['show_on_home'] == '1' ? 1 : 0;
    $show_about    = isset($_POST['show_on_about']) && $_POST['show_on_about'] == '1' ? 1 : 0;
    $sort_order    = (int)($_POST['sort_order'] ?? 1);

    if ($val === '' || $lbl === '') jsonOut(false, 'Angka & label metrik wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE group_metrics SET metric_value='$val', metric_label='$lbl', metric_sublabel='$sub', show_on_home=$show_home, show_on_about=$show_about, sort_order=$sort_order WHERE id=$id");
    } else {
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
    $id         = (int)($_POST['id'] ?? 0);
    $tab_label  = mysqli_real_escape_string($conn, trim($_POST['tab_label'] ?? ''));
    $headline   = mysqli_real_escape_string($conn, trim($_POST['headline'] ?? ''));
    $content    = mysqli_real_escape_string($conn, trim($_POST['content'] ?? ''));
    $image_url  = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $sort_order = (int)($_POST['sort_order'] ?? 1);

    if ($tab_label === '' || $headline === '') jsonOut(false, 'Label tab dan headline wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_stories SET tab_label='$tab_label', headline='$headline', content='$content', image_url='$image_url', sort_order=$sort_order WHERE id=$id");
    } else {
        mysqli_query($conn, "INSERT INTO about_stories (tab_label, headline, content, image_url, sort_order) VALUES ('$tab_label','$headline','$content','$image_url',$sort_order)");
    }
    jsonOut(true, 'Cerita About berhasil disimpan.');
}

if ($action === 'delete_story') {
    mysqli_query($conn, "DELETE FROM about_stories WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Cerita dihapus.');
}

// 3. VISIONS & MISSIONS
if ($action === 'save_vision_mission') {
    $id          = (int)($_POST['id'] ?? 0);
    $item_type   = ($_POST['item_type'] ?? 'mission') === 'vision' ? 'vision' : 'mission';
    $index_code  = mysqli_real_escape_string($conn, trim($_POST['index_code'] ?? ''));
    $title       = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $description = mysqli_real_escape_string($conn, trim($_POST['description'] ?? ''));
    $sort_order  = (int)($_POST['sort_order'] ?? 1);

    if ($title === '') jsonOut(false, 'Judul visi/misi wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_visions_missions SET item_type='$item_type', index_code='$index_code', title='$title', description='$description', sort_order=$sort_order WHERE id=$id");
    } else {
        mysqli_query($conn, "INSERT INTO about_visions_missions (item_type, index_code, title, description, sort_order) VALUES ('$item_type','$index_code','$title','$description',$sort_order)");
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
    $description = mysqli_real_escape_string($conn, trim($_POST['description'] ?? ''));
    $image_url   = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $sort_order  = (int)($_POST['sort_order'] ?? 1);

    if ($year_label === '' || $title === '') jsonOut(false, 'Tahun dan judul milestone wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_milestones SET year_label='$year_label', title='$title', description='$description', image_url='$image_url', sort_order=$sort_order WHERE id=$id");
    } else {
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
    $id         = (int)($_POST['id'] ?? 0);
    $name       = mysqli_real_escape_string($conn, trim($_POST['name'] ?? ''));
    $role       = mysqli_real_escape_string($conn, trim($_POST['role'] ?? ''));
    $photo_url  = mysqli_real_escape_string($conn, trim($_POST['photo_url'] ?? ''));
    $sort_order = (int)($_POST['sort_order'] ?? 1);
    $is_active  = isset($_POST['is_active']) && $_POST['is_active'] == '1' ? 1 : 0;

    if ($name === '' || $role === '') jsonOut(false, 'Nama dan jabatan tim wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE team_members SET name='$name', role='$role', photo_url='$photo_url', sort_order=$sort_order, is_active=$is_active WHERE id=$id");
    } else {
        mysqli_query($conn, "INSERT INTO team_members (name, role, photo_url, sort_order, is_active) VALUES ('$name','$role','$photo_url',$sort_order,$is_active)");
    }
    jsonOut(true, 'Anggota tim kepemimpinan berhasil disimpan.');
}

if ($action === 'delete_team_member') {
    mysqli_query($conn, "DELETE FROM team_members WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Anggota tim dihapus.');
}

// 6. EXPANSION CITIES (PETA EKSPANSI INDONESIA)
if ($action === 'save_expansion_city') {
    $id           = (int)($_POST['id'] ?? 0);
    $city_key     = mysqli_real_escape_string($conn, trim($_POST['city_key'] ?? ''));
    $city_name    = mysqli_real_escape_string($conn, trim($_POST['city_name'] ?? ''));
    $region_label = mysqli_real_escape_string($conn, trim($_POST['region_label'] ?? ''));
    $status       = ($_POST['status'] ?? 'target') === 'active' ? 'active' : 'target';
    $status_label = mysqli_real_escape_string($conn, trim($_POST['status_label'] ?? ''));
    $target_badge = mysqli_real_escape_string($conn, trim($_POST['target_badge'] ?? ''));
    $summary      = mysqli_real_escape_string($conn, trim($_POST['summary'] ?? ''));
    $is_default   = isset($_POST['is_default']) && $_POST['is_default'] == '1' ? 1 : 0;
    $sort_order   = (int)($_POST['sort_order'] ?? 1);

    if ($city_key === '' || $city_name === '') jsonOut(false, 'Kode kota dan nama kota wajib diisi.');
    if ($is_default === 1) {
        mysqli_query($conn, "UPDATE expansion_cities SET is_default = 0");
    }
    if ($id > 0) {
        mysqli_query($conn, "UPDATE expansion_cities SET city_key='$city_key', city_name='$city_name', region_label='$region_label', status='$status', status_label='$status_label', target_badge='$target_badge', summary='$summary', is_default=$is_default, sort_order=$sort_order WHERE id=$id");
    } else {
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
    $id         = (int)($_POST['id'] ?? 0);
    $title      = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $caption    = mysqli_real_escape_string($conn, trim($_POST['caption'] ?? ''));
    $image_url  = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $sort_order = (int)($_POST['sort_order'] ?? 1);

    if ($title === '' || $image_url === '') jsonOut(false, 'Judul dan gambar galeri wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE about_gallery SET title='$title', caption='$caption', image_url='$image_url', sort_order=$sort_order WHERE id=$id");
    } else {
        mysqli_query($conn, "INSERT INTO about_gallery (title, caption, image_url, sort_order) VALUES ('$title','$caption','$image_url',$sort_order)");
    }
    jsonOut(true, 'Galeri About berhasil disimpan.');
}

if ($action === 'delete_about_gallery') {
    mysqli_query($conn, "DELETE FROM about_gallery WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Item galeri About dihapus.');
}

jsonOut(false, 'Aksi About tidak dikenal.');
