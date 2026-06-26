<?php
require_once '../config.php';

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'error' => 'Not logged in']);
    exit;
}

require_once '../data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);
$userData = $dataManager->getUserData();

if (!$userData) {
    echo json_encode(['success' => false, 'error' => 'User data not found']);
    exit;
}

$data = [
    'user' => [
        'id' => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'level' => $userData['level'],
        'skills' => [
            'leadership' => $userData['leadership_skill'],
            'management' => $userData['management_skill'],
            'negotiation' => $userData['negotiation_skill']
        ]
    ],
    'gameData' => [
        'budget' => floatval($userData['budget']),
        'experience' => $userData['experience'],
        'totalProjectIncome' => floatval($userData['total_project_income']),
        'totalInvestmentIncome' => floatval($userData['total_investment_income'])
    ],
    'projects' => $dataManager->getProjects(),
    'team' => $dataManager->getTeam(),
    'investments' => $dataManager->getInvestments(),
    'notifications' => $dataManager->getNotifications()
];

// Convert JSON strings to arrays
foreach ($data['projects'] as &$project) {
    if ($project['assigned_members'] && !is_array($project['assigned_members'])) {
        $project['assigned_members'] = json_decode($project['assigned_members'], true) ?: [];
    }
}

header('Content-Type: application/json');
echo json_encode(['success' => true, 'data' => $data]);
?>