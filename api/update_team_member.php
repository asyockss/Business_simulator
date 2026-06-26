<?php
require_once '../config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'error' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$memberId = $input['memberId'] ?? null;
$updates = $input['updates'] ?? [];

if (!$memberId || empty($updates)) {
    echo json_encode(['success' => false, 'error' => 'No member ID or updates provided']);
    exit;
}

require_once '../data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);

try {
    $setClause = [];
    $params = [];
    
    foreach ($updates as $key => $value) {
        $setClause[] = "$key = ?";
        $params[] = $value;
    }
    
    $params[] = $memberId;
    $params[] = $_SESSION['user_id'];
    
    $stmt = $pdo->prepare("
        UPDATE team_members SET " . implode(', ', $setClause) . " 
        WHERE id = ? AND user_id = ?
    ");
    
    if ($stmt->execute($params)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to update team member']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>