<?php
require_once 'functions.php';

header('Content-Type: application/json');

$action = $_POST['action'] ?? '';

if ($action === 'login') {
    $username = $_POST['username'] ?? '';
    $password = $_POST['password'] ?? '';
    
    if (empty($username) || empty($password)) {
        echo json_encode(['success' => false, 'error' => 'Заполните логин и пароль']);
        exit;
    }
    
    $result = checkAdminLogin($username, $password);
    
    if ($result['success']) {
        $_SESSION['admin_logged'] = true;
        $_SESSION['admin_id'] = $result['userId'];
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Неверные логин или пароль']);
    }
} elseif ($action === 'logout') {
    $_SESSION['admin_logged'] = false;
    unset($_SESSION['admin_id']);
    echo json_encode(['success' => true]);
} elseif ($action === 'check') {
    echo json_encode(['logged' => isAdminLogged()]);
} else {
    echo json_encode(['error' => 'Неизвестное действие']);
}
?>
