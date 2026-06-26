<?php
require_once '../config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'error' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$projectId = $input['projectId'] ?? null;
$updates = $input['updates'] ?? [];

if (!$projectId || empty($updates)) {
    echo json_encode(['success' => false, 'error' => 'No project ID or updates provided']);
    exit;
}

require_once '../data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);

try {
    // Если проект завершен, рассчитываем доход
    if (isset($updates['status']) && $updates['status'] === 'completed') {
        $projects = $dataManager->getProjects();
        $project = null;
        foreach ($projects as $p) {
            if ($p['id'] == $projectId) {
                $project = $p;
                break;
            }
        }
        
        if ($project) {
            $incomeMultiplier = 1;
            switch($project['difficulty']) {
                case 'easy': $incomeMultiplier = 1.05; break;
                case 'medium': $incomeMultiplier = 1.1; break;
                case 'hard': $incomeMultiplier = 1.2; break;
            }
            
            $income = $project['budget'] * $incomeMultiplier;
            $userData = $dataManager->getUserData();
            
            $dataManager->updateGameData([
                'budget' => $userData['budget'] + $income,
                'total_project_income' => $userData['total_project_income'] + $income
            ]);
        }
    }
    
    if ($dataManager->updateProject($projectId, $updates)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to update project']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>