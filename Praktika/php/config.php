<?php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'college_board');

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Ошибка подключения к базе данных: ' . $conn->connect_error]));
}

$conn->set_charset("utf8mb4");

session_start();
?>
