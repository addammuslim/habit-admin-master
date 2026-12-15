<?php
require_once 'backend/config.php';
include_once 'backend/session-check.php';
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);


/* =========================
   SESSION SECURITY
========================= */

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
   CHECK LOGIN
========================= */

if (!isset($_SESSION['user_id'])) {
    header('Location: login.php');
    exit;
}

/* =========================
   CHECK REQUEST METHOD
========================= */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

/* =========================
   VALIDATE CSRF
========================= */

$csrf = $_POST['csrf_token'] ?? '';

if (
    !is_string($csrf) ||
    empty($_SESSION['lock_action_csrf']) ||
    !hash_equals($_SESSION['lock_action_csrf'], $csrf)
) {
    http_response_code(403);
    exit('Invalid CSRF Token. Silakan refresh halaman.');
}

/* =========================
   LOCK APPLICATION
========================= */

// Tandai aplikasi terkunci
$_SESSION['app_locked'] = true;

// Regenerasi session ID
session_regenerate_id(true);

// Hapus token lama
unset($_SESSION['lock_action_csrf']);

// Redirect ke lock screen
header('Location: lock-screen.php');
exit;
