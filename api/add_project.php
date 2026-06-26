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
    if ($userData['budget'] < $input['budget']) {
        echo json_encode(['success' => false, 'error' => 'Недостаточно средств']);
        exit;
    }

    // Создаем проект
    if ($dataManager->addProject($input)) {
        // Вычитаем бюджет проекта
        $newBudget = $userData['budget'] - $input['budget'];
        $dataManager->updateGameData(['budget' => $newBudget]);
        
        echo json_encode(['success' => true, 'projectId' => $pdo->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to add project']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>