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
    if ($userData['budget'] < $input['amount']) {
        echo json_encode(['success' => false, 'error' => 'Недостаточно средств для инвестиции']);
        exit;
    }

    // Определяем доходность
    $returnRate = 5;
    switch($input['type']) {
        case 'stocks': $returnRate = 10; break;
        case 'real_estate': $returnRate = 5; break;
        case 'crypto': $returnRate = 20; break;
    }

    $stmt = $pdo->prepare("
        INSERT INTO investments (user_id, type, amount, return_rate, status) 
        VALUES (?, ?, ?, ?, 'active')
    ");
    
    if ($stmt->execute([
        $_SESSION['user_id'],
        $input['type'],
        $input['amount'],
        $returnRate
    ])) {
        // Вычитаем сумму инвестиции
        $newBudget = $userData['budget'] - $input['amount'];
        $dataManager->updateGameData(['budget' => $newBudget]);
        
        echo json_encode(['success' => true, 'investmentId' => $pdo->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to add investment']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>