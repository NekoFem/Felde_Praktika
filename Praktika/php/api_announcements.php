<?php
require_once 'functions.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'get_all':
        $includeHidden = isset($_GET['admin']) && $_GET['admin'] === 'true' && isAdminLogged();
        $announcements = getAnnouncements($includeHidden);
        
        // Форматирование для отправки
        foreach ($announcements as &$ann) {
            $ann['created_at_formatted'] = formatDate($ann['created_at']);
            $ann['price_formatted'] = formatPrice($ann['price']);
        }
        
        echo json_encode($announcements);
        break;
    
    case 'get_one':
        $id = $_GET['id'] ?? 0;
        $announcement = getAnnouncementById($id);
        
        if ($announcement) {
            $announcement['created_at_formatted'] = formatDate($announcement['created_at']);
            $announcement['price_formatted'] = formatPrice($announcement['price']);
            echo json_encode($announcement);
        } else {
            echo json_encode(['error' => 'Объявление не найдено']);
        }
        break;
    
    case 'create':
        $title = $_POST['title'] ?? '';
        $text = $_POST['text'] ?? '';
        $price = $_POST['price'] ?? '';
        $phone = $_POST['phone'] ?? '';
        $authorName = $_POST['author_name'] ?? 'Аноним';
        
        if (empty($title) || empty($text) || empty($phone)) {
            echo json_encode(['success' => false, 'error' => 'Заполните обязательные поля']);
        } else {
            $result = createAnnouncement($title, $text, $price, $phone, $authorName);
            echo json_encode($result);
        }
        break;
    
    case 'delete':
        if (!isAdminLogged()) {
            echo json_encode(['success' => false, 'error' => 'Не авторизованы']);
            exit;
        }
        
        $id = $_POST['id'] ?? 0;
        $result = deleteAnnouncement($id);
        echo json_encode($result);
        break;
    
    case 'toggle':
        if (!isAdminLogged()) {
            echo json_encode(['success' => false, 'error' => 'Не авторизованы']);
            exit;
        }
        
        $id = $_POST['id'] ?? 0;
        $status = $_POST['status'] ?? 'active';
        $result = toggleAnnouncement($id, $status);
        echo json_encode($result);
        break;
    
    default:
        echo json_encode(['error' => 'Неизвестное действие']);
}
?>
