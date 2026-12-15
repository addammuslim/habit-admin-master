
<?php
require_once 'config.php';

/* =========================================
   SESSION SECURITY
========================================= */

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

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

/* =========================================
   CSRF TOKEN
========================================= */

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

/* =========================================
   UNLOCK PROCESS
========================================= */

$unlock_error = '';

if (
    $_SERVER['REQUEST_METHOD'] === 'POST' &&
    isset($_POST['unlock_app'])
) {

    if (!isset($_SESSION['user_id'])) {
        header('Location: login.php');
        exit;
    }

    $csrf = $_POST['csrf_token'] ?? '';
    $password = $_POST['password'] ?? '';

    if (
        !is_string($csrf) ||
        empty($_SESSION['unlock_csrf']) ||
        !hash_equals($_SESSION['unlock_csrf'], $csrf)
    ) {
        $unlock_error = 'Permintaan tidak valid. Silakan refresh halaman.';

    } elseif (!is_string($password) || $password === '') {
        $unlock_error = 'Password wajib diisi.';

    } elseif (strlen($password) > 1024) {
        $unlock_error = 'Password tidak valid.';

    } else {

        $stmt = $conn->prepare("
            SELECT password, status
            FROM users
            WHERE id = ?
            LIMIT 1
        ");

        $stmt->bind_param('i', $_SESSION['user_id']);
        $stmt->execute();
        $stmt->bind_result($hash, $status);

        $found = $stmt->fetch();
        $stmt->close();

        if (!$found || $status !== 'active') {

            $_SESSION = [];
            session_destroy();

            header('Location: login.php');
            exit;

        } elseif (password_verify($password, $hash)) {

            // Regenerasi session ID
            session_regenerate_id(true);

            // Buka aplikasi
            unset($_SESSION['app_locked']);

            // Perbarui aktivitas
            $_SESSION['last_activity'] = time();

            // Token unlock baru
            $_SESSION['unlock_csrf'] = bin2hex(random_bytes(32));

            header('Location: index.php');
            exit;

        } else {

            $unlock_error = 'Password yang Anda masukkan salah.';
        }
    }
}

/* =========================================
   REDIRECT LOGIN IF ALREADY AUTHENTICATED
========================================= */

$currentPage = basename($_SERVER['SCRIPT_NAME']);

if ($currentPage === 'login.php' && isset($_SESSION['user_id'])) {

    if (!empty($_SESSION['app_locked'])) {
        header('Location: lock-screen.php');
    } else {
        header('Location: index.php');
    }

    exit;
}

/* =========================================
   LOGIN PROCESS
========================================= */

$error = '';

if (
    $_SERVER['REQUEST_METHOD'] === 'POST' &&
    isset($_POST['login'])
) {

    $csrf = $_POST['csrf_token'] ?? '';

    if (
        !is_string($csrf) ||
        !hash_equals($_SESSION['csrf_token'], $csrf)
    ) {

        $error = 'Permintaan tidak valid. Silakan refresh halaman.';

    } else {

        $identity = trim($_POST['identity'] ?? '');
        $password = $_POST['password'] ?? '';

        if (!is_string($identity) || !is_string($password)) {

            $error = 'Input tidak valid.';

        } elseif ($identity === '' || $password === '') {

            $error = 'Username dan password wajib diisi.';

        } elseif (
            strlen($identity) > 190 ||
            strlen($password) > 1024
        ) {

            $error = 'Username atau password tidak valid.';

        } else {

            try {

                $stmt = $conn->prepare("
                    SELECT id, username, password, role,
                           status, failed_attempts, locked_until
                    FROM users
                    WHERE username = ? OR email = ?
                    LIMIT 1
                ");

                $stmt->bind_param('ss', $identity, $identity);
                $stmt->execute();

                $stmt->bind_result(
                    $id,
                    $username,
                    $hash,
                    $role,
                    $status,
                    $failed,
                    $locked
                );

                $found = $stmt->fetch();
                $stmt->close();

                if (!$found) {

                    $error = 'Username atau password salah.';

                } elseif ($status !== 'active') {

                    $error = 'Akun tidak dapat digunakan.';

                } elseif (
                    $locked !== null &&
                    strtotime($locked) > time()
                ) {

                    $error = 'Terlalu banyak percobaan. Coba kembali nanti.';

                } elseif (!password_verify($password, $hash)) {

                    $failed++;

                    if ($failed >= 5) {

                        $update = $conn->prepare("
                            UPDATE users
                            SET failed_attempts = 0,
                                locked_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
                            WHERE id = ?
                        ");

                        $update->bind_param('i', $id);

                    } else {

                        $update = $conn->prepare("
                            UPDATE users
                            SET failed_attempts = ?
                            WHERE id = ?
                        ");

                        $update->bind_param('ii', $failed, $id);
                    }

                    $update->execute();
                    $update->close();

                    $error = 'Username atau password salah.';

                } else {

                    /* PASSWORD REHASH */

                    if (
                        password_needs_rehash(
                            $hash,
                            PASSWORD_BCRYPT,
                            ['cost' => 12]
                        )
                    ) {

                        $newHash = password_hash(
                            $password,
                            PASSWORD_BCRYPT,
                            ['cost' => 12]
                        );

                        $update = $conn->prepare("
                            UPDATE users
                            SET password = ?
                            WHERE id = ?
                        ");

                        $update->bind_param('si', $newHash, $id);
                        $update->execute();
                        $update->close();
                    }

                    /* SESSION REGENERATION */

                    session_regenerate_id(true);

                    /* UPDATE LOGIN INFORMATION */

                    $ip = $_SERVER['REMOTE_ADDR'] ?? '';

                    $update = $conn->prepare("
                        UPDATE users
                        SET failed_attempts = 0,
                            locked_until = NULL,
                            last_login_at = NOW(),
                            last_login_ip = ?
                        WHERE id = ?
                    ");

                    $update->bind_param('si', $ip, $id);
                    $update->execute();
                    $update->close();

                    /* STORE SESSION */

                    $_SESSION['user_id'] = $id;
                    $_SESSION['username'] = $username;
                    $_SESSION['role'] = $role;

                    $_SESSION['login_time'] = time();
                    $_SESSION['last_activity'] = time();

                    unset($_SESSION['app_locked']);

                    // Token baru setelah login
                    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
                    $_SESSION['unlock_csrf'] = bin2hex(random_bytes(32));

                    $_SESSION['lock_action_csrf'] = bin2hex(random_bytes(32));

                    header('Location: index.php');
                    exit;
                }

            } catch (Throwable $e) {

                error_log($e->getMessage());

                $error = 'Terjadi kesalahan sistem. Silakan coba lagi.';
            }
        }
    }
}

?>
