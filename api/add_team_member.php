<?php
require_once '../config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'error' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode(['success' => false, 'error' => 'No data provided']);
    exit;
}

require_once '../data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);

try {
    // Проверяем бюджет
    $userData = $dataManager->getUserData();
    if ($userData['budget'] < $input['salary']) {
        echo json_encode(['success' => false, 'error' => 'Недостаточно средств для найма']);
        exit;
    }

    // Рассчитываем эффективность
    $efficiency = 100;
    switch($input['skill']) {
        case 'junior': $efficiency = 80; break;
        case 'middle': $efficiency = 100; break;
        case 'senior': $efficiency = 120; break;
    }

    $stmt = $pdo->prepare("
        INSERT INTO team_members (user_id, name, role, salary, skill, efficiency, motivation) 
        VALUES (?, ?, ?, ?, ?, ?, 100)
    ");
    
    if ($stmt->execute([
        $_SESSION['user_id'],
        $input['name'],
        $input['role'],
        $input['salary'],
        $input['skill'],
        $efficiency
    ])) {
        // Вычитаем зарплату
        $newBudget = $userData['budget'] - $input['salary'];
        $dataManager->updateGameData(['budget' => $newBudget]);
        
        echo json_encode(['success' => true, 'memberId' => $pdo->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to add team member']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>