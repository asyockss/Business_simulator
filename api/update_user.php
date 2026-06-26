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
    // Преобразуем структуру данных для БД
    $dbUpdates = [];
    if (isset($input['level'])) {
        $dbUpdates['level'] = $input['level'];
    }
    if (isset($input['skills'])) {
        if (isset($input['skills']['leadership'])) {
            $dbUpdates['leadership_skill'] = $input['skills']['leadership'];
        }
        if (isset($input['skills']['management'])) {
            $dbUpdates['management_skill'] = $input['skills']['management'];
        }
        if (isset($input['skills']['negotiation'])) {
            $dbUpdates['negotiation_skill'] = $input['skills']['negotiation'];
        }
    }
    
    if ($dataManager->updateGameData($dbUpdates)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to update user']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>