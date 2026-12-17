<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$db_host = getenv('DB_HOST') ?: 'localhost';
$db_user = getenv('DB_USER') ?: 'root';
$db_pass = getenv('DB_PASS') ?: '';
$db_name = getenv('DB_NAME') ?: 'habit_group_db';

$conn = mysqli_connect($db_host, $db_user, $db_pass, $db_name);
if (!$conn) {
    die('Koneksi MySQL gagal: ' . mysqli_connect_error());
}
mysqli_set_charset($conn, 'utf8mb4');

if (!function_exists('h')) {
    function h($str)
    {
        return htmlspecialchars((string)($str ?? ''), ENT_QUOTES, 'UTF-8');
    }
}

if (!function_exists('qAll')) {
    function qAll($conn, $sql)
    {
        $rows = [];
        $res = mysqli_query($conn, $sql);
        if ($res) {
            while ($row = mysqli_fetch_assoc($res)) {
                $rows[] = $row;
            }
        }
        return $rows;
    }
}

if (!function_exists('qOne')) {
    function qOne($conn, $sql)
    {
        $res = mysqli_query($conn, $sql);
        if ($res) {
            return mysqli_fetch_assoc($res) ?: null;
        }
        return null;
    }
}

if (!function_exists('jsonOut')) {
    function jsonOut($ok, $message, $extra = [])
    {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(array_merge([
            'success' => (bool)$ok,
            'message' => (string)$message
        ], $extra), JSON_UNESCAPED_UNICODE);
        exit;
    }
}

if (!function_exists('handleImageUpload')) {
    function handleImageUpload($fileKey, $existingPath = '/assets/images/artisan_coffee.jpg')
    {
        $fallback = trim((string)$existingPath);
        if (!isset($_FILES[$fileKey]) || !is_array($_FILES[$fileKey]) || $_FILES[$fileKey]['error'] !== UPLOAD_ERR_OK) {
            return $fallback;
        }

        $origName = $_FILES[$fileKey]['name'] ?? '';
        $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'];
        if (!in_array($ext, $allowed, true)) {
            return $fallback;
        }

        $uploadDir = __DIR__ . '/../uploads/cms';
        if (!is_dir($uploadDir)) {
            @mkdir($uploadDir, 0775, true);
        }

        $filename = date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
        $target = $uploadDir . '/' . $filename;
        if (@move_uploaded_file($_FILES[$fileKey]['tmp_name'], $target)) {
            return '/uploads/cms/' . $filename;
        }
        return $fallback;
    }
}

if (!function_exists('renderImageInput')) {
    function renderImageInput($name, $currentVal = '', $label = 'Gambar', $required = false)
    {
        $val = trim((string)$currentVal);
        $previewSrc = $val !== '' ? $val : '/assets/images/artisan_coffee.jpg';
        $reqAttr = ($required && $val === '') ? 'data-require-img="1"' : '';
        return '<div>'
            . '<label class="form-label text-xs">' . h($label) . '</label>'
            . '<div class="img-upload-box flex items-center gap-3 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]">'
            . '  <div class="w-20 h-16 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface)] shrink-0">'
            . '    <img src="' . h($previewSrc) . '" alt="Preview" class="img-preview-thumb w-full h-full object-cover" onerror="this.src=\'/assets/images/artisan_coffee.jpg\'">'
            . '  </div>'
            . '  <div class="min-w-0 flex-1 space-y-1">'
            . '    <input type="hidden" name="' . h($name) . '" class="img-current-val" value="' . h($val) . '">'
            . '    <input type="file" name="' . h($name) . '_file" accept="image/*" class="img-upload-input block w-full text-xs text-[var(--muted)]" ' . $reqAttr . '>'
            . '    <div class="img-file-label text-[11px] text-[var(--muted)] truncate">' . h($val !== '' ? basename($val) : 'Belum ada file dipilih') . '</div>'
            . '  </div>'
            . '</div>'
            . '</div>';
    }
}

if (!function_exists('currentAdminUser')) {
    function currentAdminUser($conn)
    {
        $uid = (int)($_SESSION['admin_user_id'] ?? 1);
        if ($uid <= 0) $uid = 1;
        $user = qOne($conn, "SELECT id, username, full_name, role FROM admin_users WHERE id = $uid AND is_active = 1 LIMIT 1");
        if (!$user) {
            $user = qOne($conn, "SELECT id, username, full_name, role FROM admin_users WHERE is_active = 1 ORDER BY id ASC LIMIT 1");
        }
        return $user ?: [
            'id' => 1,
            'username' => 'admin',
            'full_name' => 'Super Admin Habit Group',
            'role' => 'superadmin'
        ];
    }
}

if (!function_exists('slugifyText')) {
    function slugifyText($text)
    {
        $s = strtolower(trim((string)$text));
        $s = preg_replace('/[^a-z0-9]+/', '-', $s);
        $s = trim($s, '-');
        return $s !== '' ? $s : 'item-' . time();
    }
}

if (!function_exists('uniqueSlug')) {
    function uniqueSlug($conn, $table, $sourceText, $ignoreId = 0)
    {
        $base = slugifyText($sourceText);
        $slug = $base;
        $n = 2;
        while (true) {
            $esc = mysqli_real_escape_string($conn, $slug);
            $ex = qOne($conn, "SELECT id FROM `$table` WHERE slug = '$esc' AND id != " . (int)$ignoreId . " LIMIT 1");
            if (!$ex) return $slug;
            $slug = $base . '-' . $n;
            $n++;
        }
    }
}

if (!function_exists('nextSortOrder')) {
    function nextSortOrder($conn, $table, $where = '1=1')
    {
        $row = qOne($conn, "SELECT COALESCE(MAX(sort_order), 0) AS m FROM `$table` WHERE $where");
        return ((int)($row['m'] ?? 0)) + 1;
    }
}

if (!function_exists('nextIndexCode')) {
    function nextIndexCode($conn, $table, $where = '1=1')
    {
        $row = qOne($conn, "SELECT COUNT(*) AS cnt FROM `$table` WHERE $where");
        $num = ((int)($row['cnt'] ?? 0)) + 1;
        return str_pad((string)$num, 2, '0', STR_PAD_LEFT);
    }
}

if (!function_exists('indonesianDateParts')) {
    function indonesianDateParts($dateStr)
    {
        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        $ts = strtotime((string)$dateStr ?: date('Y-m-d'));
        if ($ts === false) $ts = time();
        $day = date('d', $ts);
        $mon = $months[(int)date('n', $ts) - 1] ?? date('M', $ts);
        $year = date('Y', $ts);
        return [
            'day_label' => $day,
            'month_year_label' => $mon . ' ' . $year,
            'full_date_label' => $day . ' ' . $mon . ' ' . $year
        ];
    }
}

if (!function_exists('calcReadTime')) {
    function calcReadTime($html)
    {
        $words = str_word_count(trim(strip_tags((string)$html)));
        $mins = max(1, (int)ceil($words / 180));
        return $mins . ' mnt baca';
    }
}

if (!function_exists('extractInitials')) {
    function extractInitials($name)
    {
        $parts = preg_split('/\s+/', trim((string)$name));
        $init = '';
        foreach ($parts as $p) {
            if ($p !== '') {
                $init .= strtoupper(substr($p, 0, 1));
            }
            if (strlen($init) >= 2) break;
        }
        return $init !== '' ? $init : 'HG';
    }
}

if (!function_exists('cleanRichHtml')) {
    function cleanRichHtml($html)
    {
        $raw = trim((string)$html);
        if ($raw === '') return '';
        $clean = strip_tags($raw, '<p><br><b><strong><i><em><u><h3><h4><ul><ol><li><blockquote>');
        if ($clean === $raw && strpos($clean, '<') === false) {
            return nl2br(h($clean));
        }
        return $clean;
    }
}

if (!function_exists('plainSnippet')) {
    function plainSnippet($html, $limit = 110)
    {
        $txt = trim(preg_replace('/\s+/', ' ', strip_tags((string)$html)));
        if (function_exists('mb_strimwidth')) {
            return mb_strimwidth($txt, 0, $limit, '...');
        }
        return strlen($txt) > $limit ? substr($txt, 0, $limit) . '...' : $txt;
    }
}

if (!function_exists('renderRichEditor')) {
    function renderRichEditor($name, $currentHtml = '', $label = 'Deskripsi', $minHeight = '120px')
    {
        $val = (string)$currentHtml;
        $displayHtml = $val;
        if ($displayHtml !== '' && strpos($displayHtml, '<') === false) {
            $displayHtml = '<p>' . nl2br(h($displayHtml)) . '</p>';
        }
        return '<div class="rte-field">'
            . '<label class="form-label text-xs">' . h($label) . '</label>'
            . '<div class="rte-wrapper">'
            . '  <div class="rte-toolbar">'
            . '    <button type="button" class="rte-btn font-bold" data-cmd="bold" title="Bold">B</button>'
            . '    <button type="button" class="rte-btn italic" data-cmd="italic" title="Italic">I</button>'
            . '    <button type="button" class="rte-btn underline" data-cmd="underline" title="Underline">U</button>'
            . '    <span class="rte-sep"></span>'
            . '    <button type="button" class="rte-btn" data-cmd="formatBlock" data-val="H3" title="Subjudul">H3</button>'
            . '    <button type="button" class="rte-btn" data-cmd="insertUnorderedList" title="Bullet List">• List</button>'
            . '    <button type="button" class="rte-btn" data-cmd="insertOrderedList" title="Numbered List">1. List</button>'
            . '    <button type="button" class="rte-btn" data-cmd="formatBlock" data-val="BLOCKQUOTE" title="Kutipan">❝</button>'
            . '    <button type="button" class="rte-btn" data-cmd="removeFormat" title="Bersihkan Format">✕</button>'
            . '  </div>'
            . '  <div class="rte-editor" contenteditable="true" style="min-height:' . h($minHeight) . ';">' . $displayHtml . '</div>'
            . '  <textarea name="' . h($name) . '" class="hidden rte-hidden-input">' . h($val) . '</textarea>'
            . '</div>'
            . '</div>';
    }
}

