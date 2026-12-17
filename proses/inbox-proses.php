<?php
require_once __DIR__ . '/../config/koneksi.php';

$action = $_POST['action'] ?? ($_GET['action'] ?? '');

// 1. CONTACT TOPICS
if ($action === 'save_topic') {
    $id           = (int)($_POST['id'] ?? 0);
    $topic_key    = mysqli_real_escape_string($conn, trim($_POST['topic_key'] ?? ''));
    $label        = mysqli_real_escape_string($conn, trim($_POST['label'] ?? ''));
    $template     = mysqli_real_escape_string($conn, trim($_POST['template_text'] ?? ''));
    $sort_order   = (int)($_POST['sort_order'] ?? 1);
    $is_active    = isset($_POST['is_active']) && $_POST['is_active'] == '1' ? 1 : 0;

    if ($topic_key === '' || $label === '') jsonOut(false, 'Kode topik dan label wajib diisi.');
    if ($id > 0) {
        mysqli_query($conn, "UPDATE contact_topics SET topic_key='$topic_key', label='$label', template_text='$template', sort_order=$sort_order, is_active=$is_active WHERE id=$id");
    } else {
        mysqli_query($conn, "INSERT INTO contact_topics (topic_key, label, template_text, sort_order, is_active) VALUES ('$topic_key','$label','$template',$sort_order,$is_active)");
    }
    jsonOut(true, 'Topik kontak berhasil disimpan.');
}

if ($action === 'delete_topic') {
    mysqli_query($conn, "DELETE FROM contact_topics WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Topik kontak dihapus.');
}

// 2. CONTACT MESSAGES
if ($action === 'update_message_status') {
    $id     = (int)($_POST['id'] ?? 0);
    $status = in_array($_POST['status'] ?? 'replied', ['unread', 'replied', 'archived'], true) ? $_POST['status'] : 'replied';
    $notes  = mysqli_real_escape_string($conn, trim($_POST['admin_notes'] ?? ''));
    mysqli_query($conn, "UPDATE contact_messages SET status='$status', admin_notes='$notes' WHERE id=$id");
    jsonOut(true, 'Status pesan kontak diperbarui.');
}

if ($action === 'delete_message') {
    mysqli_query($conn, "DELETE FROM contact_messages WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Pesan kontak dihapus.');
}

// 3. EVENT RSVPS
if ($action === 'update_rsvp_status') {
    $id     = (int)($_POST['id'] ?? 0);
    $status = in_array($_POST['status'] ?? 'confirmed', ['confirmed', 'checked_in', 'cancelled'], true) ? $_POST['status'] : 'confirmed';
    mysqli_query($conn, "UPDATE event_rsvps SET status='$status' WHERE id=$id");
    jsonOut(true, 'Status RSVP acara diperbarui.');
}

if ($action === 'delete_rsvp') {
    mysqli_query($conn, "DELETE FROM event_rsvps WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Data RSVP dihapus.');
}

// 4. CAREER APPLICATIONS
if ($action === 'update_application_status') {
    $id     = (int)($_POST['id'] ?? 0);
    $status = in_array($_POST['status'] ?? 'reviewing', ['submitted', 'reviewing', 'interview', 'accepted', 'rejected'], true) ? $_POST['status'] : 'reviewing';
    $notes  = mysqli_real_escape_string($conn, trim($_POST['admin_notes'] ?? ''));
    mysqli_query($conn, "UPDATE career_applications SET status='$status', admin_notes='$notes' WHERE id=$id");
    jsonOut(true, 'Status lamaran pelamar diperbarui.');
}

if ($action === 'delete_application') {
    mysqli_query($conn, "DELETE FROM career_applications WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Data lamaran dihapus.');
}

// 5. NEWSLETTER SUBSCRIBERS
if ($action === 'update_subscriber_status') {
    $id     = (int)($_POST['id'] ?? 0);
    $status = ($_POST['status'] ?? 'active') === 'unsubscribed' ? 'unsubscribed' : 'active';
    mysqli_query($conn, "UPDATE newsletter_subscribers SET status='$status' WHERE id=$id");
    jsonOut(true, 'Status subscriber diperbarui.');
}

if ($action === 'delete_subscriber') {
    mysqli_query($conn, "DELETE FROM newsletter_subscribers WHERE id = " . (int)($_POST['id'] ?? 0));
    jsonOut(true, 'Subscriber dihapus.');
}

jsonOut(false, 'Aksi Inbox tidak dikenal.');
