<?php
require_once '../config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'error' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$memberId = $input['memberId'] ?? null;

if (!$memberId) {
    echo json_encode(['success' => false, 'error' => 'No member ID provided']);
    exit;
}

require_once '../data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);

try {
    $stmt = $pdo->prepare("DELETE FROM team_members WHERE id = ? AND user_id = ?");
    if ($stmt->execute([$memberId, $_SESSION['user_id']])) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to delete team member']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>