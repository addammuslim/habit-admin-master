<?php
/* =========================
   SESSION SECURITY
========================= */


if (empty($_SESSION['lock_action_csrf'])) {
    $_SESSION['lock_action_csrf'] = bin2hex(random_bytes(32));
}
$isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';

ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Strict'
]);

session_start();

/* =========================
   AUTHENTICATION CHECK
========================= */

if (!isset($_SESSION['user_id'])) {
    header('Location: login.php');
    exit;
}

/* =========================
   CHECK APP LOCK
========================= */

if (!empty($_SESSION['app_locked'])) {
    header('Location: lock-screen.php');
    exit;
}

/* =========================
   SESSION TIMEOUT: 30 MENIT
========================= */

$timeout = 1800;

if (
    !isset($_SESSION['last_activity']) ||
    (time() - $_SESSION['last_activity']) >= $timeout
) {
    // Kunci aplikasi tanpa menghapus session
    $_SESSION['app_locked'] = true;

    header('Location: lock-screen.php');
    exit;
}

/* =========================
   VERIFY USER STATUS
========================= */

$stmt = $conn->prepare("
    SELECT id, status, role
    FROM users
    WHERE id = ?
    LIMIT 1
");

$stmt->bind_param('i', $_SESSION['user_id']);
$stmt->execute();

$stmt->bind_result($userId, $status, $role);

$validUser = $stmt->fetch();
$stmt->close();

if (!$validUser || $status !== 'active') {
    $_SESSION = [];
    session_destroy();

    header('Location: login.php');
    exit;
}

// Update role dari database
$_SESSION['role'] = $role;

// Token CSRF global untuk endpoint AJAX PHP
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// Update aktivitas terakhir
$_SESSION['last_activity'] = time();
?>
