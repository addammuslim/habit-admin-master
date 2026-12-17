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
