<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

// AMBIL DAFTAR BRAND UNTUK SIDEBAR SELECTBOX
if ($action === 'list_brands') {
    $brands = qAll($conn, "SELECT id, slug, index_code, name, category, category_label, is_active FROM brands ORDER BY sort_order ASC, id ASC");
    jsonOut(true, 'OK', ['brands' => $brands]);
}

// TAMBAH BRAND BARU
if ($action === 'create_brand') {
    $slug            = mysqli_real_escape_string($conn, trim($_POST['slug'] ?? ''));
    $index_code      = mysqli_real_escape_string($conn, trim($_POST['index_code'] ?? '07'));
    $logo_variant    = mysqli_real_escape_string($conn, trim($_POST['logo_variant'] ?? $slug));
    $name            = mysqli_real_escape_string($conn, trim($_POST['name'] ?? ''));
    $category        = mysqli_real_escape_string($conn, $_POST['category'] ?? 'kopi-roti');
    $category_label  = mysqli_real_escape_string($conn, trim($_POST['category_label'] ?? ''));
    $tagline         = mysqli_real_escape_string($conn, trim($_POST['tagline'] ?? ''));
    $short_desc      = mysqli_real_escape_string($conn, trim($_POST['short_desc'] ?? ''));
    $location        = mysqli_real_escape_string($conn, trim($_POST['location'] ?? 'Sukabumi'));
    $full_address    = mysqli_real_escape_string($conn, trim($_POST['full_address'] ?? ''));
    $hours           = mysqli_real_escape_string($conn, trim($_POST['hours'] ?? '08.00 — 22.00 WIB'));
    $established     = mysqli_real_escape_string($conn, trim($_POST['established_year'] ?? date('Y')));
    $cover_image     = mysqli_real_escape_string($conn, trim($_POST['cover_image'] ?? '/assets/images/artisan_coffee.jpg'));

    if ($slug === '' || $name === '') {
        jsonOut(false, 'Slug dan Nama Brand wajib diisi.');
    }

    $sql = "INSERT INTO brands (
        slug, index_code, logo_variant, name, category, category_label, tagline, short_desc,
        location, full_address, hours, established_year, cover_image,
        history_headline, history_text, about_highlight, about_description, about_image,
        crew_quote, crew_showcase_image, is_featured_home, is_active, sort_order
    ) VALUES (
        '$slug', '$index_code', '$logo_variant', '$name', '$category', '$category_label', '$tagline', '$short_desc',
        '$location', '$full_address', '$hours', '$established', '$cover_image',
        '$name', '$short_desc', '$tagline', '$short_desc', '$cover_image',
        'Pelayanan hangat dan berkarakter.', '$cover_image', 1, 1, 99
    )";

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menambah brand: ' . mysqli_error($conn));
    }
    jsonOut(true, 'Brand baru berhasil ditambahkan.', ['id' => mysqli_insert_id($conn)]);
}

if ($action === 'delete_brand') {
    $id = (int)($_POST['id'] ?? 0);
    if ($id <= 0) jsonOut(false, 'ID brand tidak valid.');
    mysqli_query($conn, "DELETE FROM brands WHERE id = $id");
    jsonOut(true, 'Brand berhasil dihapus.');
}

// UPDATE PROFIL & PENGATURAN LENGKAP BRAND SPESIFIK
if ($action === 'save_brand_profile') {
    $id                    = (int)($_POST['id'] ?? 0);
    if ($id <= 0) jsonOut(false, 'ID brand tidak valid.');

    $index_code            = mysqli_real_escape_string($conn, trim($_POST['index_code'] ?? ''));
    $name                  = mysqli_real_escape_string($conn, trim($_POST['name'] ?? ''));
    $slug                  = mysqli_real_escape_string($conn, trim($_POST['slug'] ?? ''));
    $logo_variant          = mysqli_real_escape_string($conn, trim($_POST['logo_variant'] ?? ''));
    $category              = mysqli_real_escape_string($conn, $_POST['category'] ?? 'kopi-roti');
    $category_label        = mysqli_real_escape_string($conn, trim($_POST['category_label'] ?? ''));
    $tagline               = mysqli_real_escape_string($conn, trim($_POST['tagline'] ?? ''));
    $short_desc            = mysqli_real_escape_string($conn, trim($_POST['short_desc'] ?? ''));

    $location              = mysqli_real_escape_string($conn, trim($_POST['location'] ?? ''));
    $full_address          = mysqli_real_escape_string($conn, trim($_POST['full_address'] ?? ''));
    $district_landmarks    = mysqli_real_escape_string($conn, trim($_POST['district_landmarks'] ?? ''));
    $coordinates_lat_lng   = mysqli_real_escape_string($conn, trim($_POST['coordinates_lat_lng'] ?? ''));
    $maps_url              = mysqli_real_escape_string($conn, trim($_POST['maps_url'] ?? ''));
    $hours                 = mysqli_real_escape_string($conn, trim($_POST['hours'] ?? ''));
    $established_year      = mysqli_real_escape_string($conn, trim($_POST['established_year'] ?? ''));
    $phone                 = mysqli_real_escape_string($conn, trim($_POST['phone'] ?? ''));
    $email                 = mysqli_real_escape_string($conn, trim($_POST['email'] ?? ''));
    $instagram_handle      = mysqli_real_escape_string($conn, trim($_POST['instagram_handle'] ?? ''));
    $cover_image           = mysqli_real_escape_string($conn, trim($_POST['cover_image'] ?? ''));

    $history_headline      = mysqli_real_escape_string($conn, trim($_POST['history_headline'] ?? ''));
    $history_text          = mysqli_real_escape_string($conn, trim($_POST['history_text'] ?? ''));
    $about_highlight       = mysqli_real_escape_string($conn, trim($_POST['about_highlight'] ?? ''));
    $about_description     = mysqli_real_escape_string($conn, trim($_POST['about_description'] ?? ''));
    $about_image           = mysqli_real_escape_string($conn, trim($_POST['about_image'] ?? ''));
    $atmosphere_tags       = mysqli_real_escape_string($conn, trim($_POST['atmosphere_tags'] ?? ''));
    $crew_quote            = mysqli_real_escape_string($conn, trim($_POST['crew_quote'] ?? ''));
    $crew_showcase_image   = mysqli_real_escape_string($conn, trim($_POST['crew_showcase_image'] ?? ''));
    $product_section_title = mysqli_real_escape_string($conn, trim($_POST['product_section_title'] ?? 'Menu & Penawaran'));
    $versatility_headline  = mysqli_real_escape_string($conn, trim($_POST['versatility_headline'] ?? ''));
    $next_brand_slug       = mysqli_real_escape_string($conn, trim($_POST['next_brand_slug'] ?? ''));
    $is_featured_home      = isset($_POST['is_featured_home']) && $_POST['is_featured_home'] == '1' ? 1 : 0;
    $is_active             = isset($_POST['is_active']) && $_POST['is_active'] == '1' ? 1 : 0;
    $sort_order            = (int)($_POST['sort_order'] ?? 1);

    $sql = "UPDATE brands SET
        index_code = '$index_code',
        name = '$name',
        slug = '$slug',
        logo_variant = '$logo_variant',
        category = '$category',
        category_label = '$category_label',
        tagline = '$tagline',
        short_desc = '$short_desc',
        location = '$location',
        full_address = '$full_address',
        district_landmarks = '$district_landmarks',
        coordinates_lat_lng = '$coordinates_lat_lng',
        maps_url = '$maps_url',
        hours = '$hours',
        established_year = '$established_year',
        phone = '$phone',
        email = '$email',
        instagram_handle = '$instagram_handle',
        cover_image = '$cover_image',
        history_headline = '$history_headline',
        history_text = '$history_text',
        about_highlight = '$about_highlight',
        about_description = '$about_description',
        about_image = '$about_image',
        atmosphere_tags = '$atmosphere_tags',
        crew_quote = '$crew_quote',
        crew_showcase_image = '$crew_showcase_image',
        product_section_title = '$product_section_title',
        versatility_headline = '$versatility_headline',
        next_brand_slug = '$next_brand_slug',
        is_featured_home = $is_featured_home,
        is_active = $is_active,
        sort_order = $sort_order
        WHERE id = $id";

    if (!mysqli_query($conn, $sql)) {
        jsonOut(false, 'Gagal menyimpan profil brand: ' . mysqli_error($conn));
    }
    jsonOut(true, "Profil brand \"$name\" berhasil disimpan.");
}

// CRUD GALERI RUANG BRAND
if ($action === 'save_brand_gallery') {
    $id         = (int)($_POST['id'] ?? 0);
    $brand_id   = (int)($_POST['brand_id'] ?? 0);
    $title      = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $caption    = mysqli_real_escape_string($conn, trim($_POST['caption'] ?? ''));
    $image_url  = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $grid_span  = ($_POST['grid_span'] ?? 'wide') === 'narrow' ? 'narrow' : 'wide';
    $sort_order = (int)($_POST['sort_order'] ?? 1);

    if ($brand_id <= 0 || $title === '' || $image_url === '') {
        jsonOut(false, 'Brand ID, judul, dan URL gambar galeri wajib diisi.');
    }

    if ($id > 0) {
        $sql = "UPDATE brand_galleries SET title='$title', caption='$caption', image_url='$image_url', grid_span='$grid_span', sort_order=$sort_order WHERE id=$id AND brand_id=$brand_id";
    } else {
        $sql = "INSERT INTO brand_galleries (brand_id, title, caption, image_url, grid_span, sort_order) VALUES ($brand_id, '$title', '$caption', '$image_url', '$grid_span', $sort_order)";
    }
    mysqli_query($conn, $sql);
    jsonOut(true, 'Foto galeri brand berhasil disimpan.');
}

if ($action === 'delete_brand_gallery') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM brand_galleries WHERE id = $id");
    jsonOut(true, 'Foto galeri dihapus.');
}

// CRUD TIM & CREW BRAND
if ($action === 'save_brand_crew') {
    $id         = (int)($_POST['id'] ?? 0);
    $brand_id   = (int)($_POST['brand_id'] ?? 0);
    $initials   = mysqli_real_escape_string($conn, trim($_POST['initials'] ?? ''));
    $name       = mysqli_real_escape_string($conn, trim($_POST['name'] ?? ''));
    $role       = mysqli_real_escape_string($conn, trim($_POST['role'] ?? ''));
    $note       = mysqli_real_escape_string($conn, trim($_POST['note'] ?? ''));
    $photo_url  = mysqli_real_escape_string($conn, trim($_POST['photo_url'] ?? ''));
    $sort_order = (int)($_POST['sort_order'] ?? 1);

    if ($brand_id <= 0 || $name === '') {
        jsonOut(false, 'Nama crew wajib diisi.');
    }
    if ($id > 0) {
        $sql = "UPDATE brand_crew SET initials='$initials', name='$name', role='$role', note='$note', photo_url='$photo_url', sort_order=$sort_order WHERE id=$id AND brand_id=$brand_id";
    } else {
        $sql = "INSERT INTO brand_crew (brand_id, initials, name, role, note, photo_url, sort_order) VALUES ($brand_id, '$initials', '$name', '$role', '$note', '$photo_url', $sort_order)";
    }
    mysqli_query($conn, $sql);
    jsonOut(true, 'Data crew berhasil disimpan.');
}

if ($action === 'delete_brand_crew') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM brand_crew WHERE id = $id");
    jsonOut(true, 'Crew dihapus.');
}

// CRUD PENGALAMAN & ATMOSFER BRAND
if ($action === 'save_brand_experience') {
    $id         = (int)($_POST['id'] ?? 0);
    $brand_id   = (int)($_POST['brand_id'] ?? 0);
    $index_code = mysqli_real_escape_string($conn, trim($_POST['index_code'] ?? '01'));
    $title      = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $detail     = mysqli_real_escape_string($conn, trim($_POST['detail'] ?? ''));
    $image_url  = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $sort_order = (int)($_POST['sort_order'] ?? 1);

    if ($brand_id <= 0 || $title === '') jsonOut(false, 'Judul pengalaman wajib diisi.');
    if ($id > 0) {
        $sql = "UPDATE brand_experiences SET index_code='$index_code', title='$title', detail='$detail', image_url='$image_url', sort_order=$sort_order WHERE id=$id AND brand_id=$brand_id";
    } else {
        $sql = "INSERT INTO brand_experiences (brand_id, index_code, title, detail, image_url, sort_order) VALUES ($brand_id, '$index_code', '$title', '$detail', '$image_url', $sort_order)";
    }
    mysqli_query($conn, $sql);
    jsonOut(true, 'Pengalaman brand disimpan.');
}

if ($action === 'delete_brand_experience') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM brand_experiences WHERE id = $id");
    jsonOut(true, 'Pengalaman dihapus.');
}

if ($action === 'save_brand_spec') {
    $id         = (int)($_POST['id'] ?? 0);
    $brand_id   = (int)($_POST['brand_id'] ?? 0);
    $spec_label = mysqli_real_escape_string($conn, trim($_POST['spec_label'] ?? ''));
    $spec_value = mysqli_real_escape_string($conn, trim($_POST['spec_value'] ?? ''));
    $sort_order = (int)($_POST['sort_order'] ?? 1);

    if ($brand_id <= 0 || $spec_label === '') jsonOut(false, 'Label spesifikasi wajib diisi.');
    if ($id > 0) {
        $sql = "UPDATE brand_atmosphere_specs SET spec_label='$spec_label', spec_value='$spec_value', sort_order=$sort_order WHERE id=$id AND brand_id=$brand_id";
    } else {
        $sql = "INSERT INTO brand_atmosphere_specs (brand_id, spec_label, spec_value, sort_order) VALUES ($brand_id, '$spec_label', '$spec_value', $sort_order)";
    }
    mysqli_query($conn, $sql);
    jsonOut(true, 'Spesifikasi atmosfer disimpan.');
}

if ($action === 'delete_brand_spec') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM brand_atmosphere_specs WHERE id = $id");
    jsonOut(true, 'Spesifikasi atmosfer dihapus.');
}

// CRUD MENU, PRODUK & LAYANAN BRAND
if ($action === 'save_brand_product') {
    $id           = (int)($_POST['id'] ?? 0);
    $brand_id     = (int)($_POST['brand_id'] ?? 0);
    $product_type = ($_POST['product_type'] ?? 'signatures') === 'services' ? 'services' : 'signatures';
    $name         = mysqli_real_escape_string($conn, trim($_POST['name'] ?? ''));
    $price_label  = mysqli_real_escape_string($conn, trim($_POST['price_label'] ?? ''));
    $description  = mysqli_real_escape_string($conn, trim($_POST['description'] ?? ''));
    $image_url    = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $is_available = isset($_POST['is_available']) && $_POST['is_available'] == '1' ? 1 : 0;
    $sort_order   = (int)($_POST['sort_order'] ?? 1);

    if ($brand_id <= 0 || $name === '') jsonOut(false, 'Nama produk/layanan wajib diisi.');
    if ($id > 0) {
        $sql = "UPDATE brand_products SET product_type='$product_type', name='$name', price_label='$price_label', description='$description', image_url='$image_url', is_available=$is_available, sort_order=$sort_order WHERE id=$id AND brand_id=$brand_id";
    } else {
        $sql = "INSERT INTO brand_products (brand_id, product_type, name, price_label, description, image_url, is_available, sort_order) VALUES ($brand_id, '$product_type', '$name', '$price_label', '$description', '$image_url', $is_available, $sort_order)";
    }
    mysqli_query($conn, $sql);
    jsonOut(true, 'Menu / Layanan brand berhasil disimpan.');
}

if ($action === 'delete_brand_product') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM brand_products WHERE id = $id");
    jsonOut(true, 'Produk brand dihapus.');
}

// CRUD VERSATILITY / PAKET ACARA BRAND
if ($action === 'save_brand_versatility') {
    $id                     = (int)($_POST['id'] ?? 0);
    $brand_id               = (int)($_POST['brand_id'] ?? 0);
    $title                  = mysqli_real_escape_string($conn, trim($_POST['title'] ?? ''));
    $capacity_label         = mysqli_real_escape_string($conn, trim($_POST['capacity_label'] ?? ''));
    $description            = mysqli_real_escape_string($conn, trim($_POST['description'] ?? ''));
    $image_url              = mysqli_real_escape_string($conn, trim($_POST['image_url'] ?? ''));
    $inquire_brief_template = mysqli_real_escape_string($conn, trim($_POST['inquire_brief_template'] ?? ''));
    $sort_order             = (int)($_POST['sort_order'] ?? 1);

    if ($brand_id <= 0 || $title === '') jsonOut(false, 'Judul paket acara wajib diisi.');
    if ($id > 0) {
        $sql = "UPDATE brand_versatility SET title='$title', capacity_label='$capacity_label', description='$description', image_url='$image_url', inquire_brief_template='$inquire_brief_template', sort_order=$sort_order WHERE id=$id AND brand_id=$brand_id";
    } else {
        $sql = "INSERT INTO brand_versatility (brand_id, title, capacity_label, description, image_url, inquire_brief_template, sort_order) VALUES ($brand_id, '$title', '$capacity_label', '$description', '$image_url', '$inquire_brief_template', $sort_order)";
    }
    mysqli_query($conn, $sql);
    jsonOut(true, 'Paket acara brand berhasil disimpan.');
}

if ($action === 'delete_brand_versatility') {
    $id = (int)($_POST['id'] ?? 0);
    mysqli_query($conn, "DELETE FROM brand_versatility WHERE id = $id");
    jsonOut(true, 'Paket acara dihapus.');
}

jsonOut(false, 'Aksi brand tidak dikenal.');
