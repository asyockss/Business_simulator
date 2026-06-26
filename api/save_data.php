<?php
require_once '../config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'error' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$data = $input['data'] ?? null;

if (!$data) {
    echo json_encode(['success' => false, 'error' => 'No data provided']);
    exit;
}

require_once '../data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);

// Update game data
if (isset($data['gameData'])) {
    $dataManager->updateGameData($data['gameData']);
}

// Note: In a production app, you'd want to implement proper saving for all entities

echo json_encode(['success' => true]);
?>