<?php
require_once 'config.php';

function getAnnouncements($includeHidden = false) {
    global $conn;
    
    if ($includeHidden) {
        $sql = "SELECT * FROM announcements ORDER BY created_at DESC";
    } else {
        $sql = "SELECT * FROM announcements WHERE status = 'active' ORDER BY created_at DESC";
    }
    
    $result = $conn->query($sql);
    $announcements = [];
    
    if ($result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $announcements[] = $row;
        }
    }
    
    return $announcements;
}

function getAnnouncementById($id) {
    global $conn;
    
    $id = intval($id);
    $sql = "SELECT * FROM announcements WHERE id = $id";
    $result = $conn->query($sql);
    
    if ($result->num_rows > 0) {
        return $result->fetch_assoc();
    }
    
    return null;
}

function createAnnouncement($title, $text, $price, $phone, $authorName) {
    global $conn;
    
    $title = $conn->real_escape_string($title);
    $text = $conn->real_escape_string($text);
    $price = empty($price) ? 'NULL' : floatval($price);
    $phone = $conn->real_escape_string($phone);
    $authorName = $conn->real_escape_string($authorName);
    
    $sql = "INSERT INTO announcements (title, text, price, phone, author_name, status) 
            VALUES ('$title', '$text', $price, '$phone', '$authorName', 'active')";
    
    if ($conn->query($sql) === TRUE) {
        return ['success' => true, 'id' => $conn->insert_id];
    } else {
        return ['success' => false, 'error' => $conn->error];
    }
}

function deleteAnnouncement($id) {
    global $conn;
    
    $id = intval($id);
    $sql = "DELETE FROM announcements WHERE id = $id";
    
    if ($conn->query($sql) === TRUE) {
        return ['success' => true];
    } else {
        return ['success' => false, 'error' => $conn->error];
    }
}

function toggleAnnouncement($id, $status) {
    global $conn;
    
    $id = intval($id);
    $status = ($status === 'active') ? 'hidden' : 'active';
    
    $sql = "UPDATE announcements SET status = '$status' WHERE id = $id";
    
    if ($conn->query($sql) === TRUE) {
        return ['success' => true, 'newStatus' => $status];
    } else {
        return ['success' => false, 'error' => $conn->error];
    }
}

function checkAdminLogin($username, $password) {
    global $conn;
    
    $username = $conn->real_escape_string($username);
    $sql = "SELECT * FROM users WHERE username = '$username'";
    $result = $conn->query($sql);
    
    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        // Используем простую проверку для демо (пароль: admin)
        if ($password === 'admin') {
            return ['success' => true, 'userId' => $user['id']];
        }
    }
    
    return ['success' => false];
}

function isAdminLogged() {
    return isset($_SESSION['admin_logged']) && $_SESSION['admin_logged'] === true;
}

function formatDate($date) {
    $datetime = new DateTime($date);
    $now = new DateTime();
    $interval = $datetime->diff($now);
    
    if ($interval->days == 0) {
        if ($interval->h == 0) {
            return $interval->i . ' мин назад';
        }
        return $interval->h . ' ч назад';
    } elseif ($interval->days == 1) {
        return 'Вчера в ' . $datetime->format('H:i');
    } elseif ($interval->days < 7) {
        return $interval->days . ' дней назад';
    } else {
        return $datetime->format('d.m.Y H:i');
    }
}

function formatPrice($price) {
    if ($price === null || $price === '') {
        return 'Договорная';
    }
    return number_format($price, 0, '.', ' ') . ' руб.';
}
?>
