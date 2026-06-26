<?php
require_once 'config.php';

class DataManager {
    private $pdo;
    private $userId;
    
    public function __construct($pdo, $userId) {
        $this->pdo = $pdo;
        $this->userId = $userId;
    }
    
    public function getUserData() {
        $stmt = $this->pdo->prepare("
            SELECT ugd.*, u.username 
            FROM user_game_data ugd 
            JOIN users u ON ugd.user_id = u.id 
            WHERE ugd.user_id = ?
        ");
        $stmt->execute([$this->userId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    public function getProjects() {
        $stmt = $this->pdo->prepare("SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$this->userId]);
        $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Преобразуем JSON строки в массивы
        foreach ($projects as &$project) {
            if ($project['assigned_members']) {
                $project['assigned_members'] = json_decode($project['assigned_members'], true);
            }
        }
        
        return $projects;
    }
    
    public function getTeam() {
        $stmt = $this->pdo->prepare("SELECT * FROM team_members WHERE user_id = ?");
        $stmt->execute([$this->userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function getInvestments() {
        $stmt = $this->pdo->prepare("SELECT * FROM investments WHERE user_id = ? AND status = 'active'");
        $stmt->execute([$this->userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function getNotifications() {
        $stmt = $this->pdo->prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50");
        $stmt->execute([$this->userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function addProject($projectData) {
        $stmt = $this->pdo->prepare("
            INSERT INTO projects (user_id, name, description, budget, deadline, difficulty) 
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        return $stmt->execute([
            $this->userId,
            $projectData['name'],
            $projectData['description'],
            $projectData['budget'],
            $projectData['deadline'],
            $projectData['difficulty']
        ]);
    }
    
    public function updateProject($projectId, $updates) {
        $setClause = [];
        $params = [];
        
        // Обрабатываем assigned_members как JSON
        if (isset($updates['assigned_members']) && is_array($updates['assigned_members'])) {
            $updates['assigned_members'] = json_encode($updates['assigned_members']);
        }
        
        foreach ($updates as $key => $value) {
            $setClause[] = "$key = ?";
            $params[] = $value;
        }
        
        $params[] = $projectId;
        $params[] = $this->userId;
        
        $stmt = $this->pdo->prepare("
            UPDATE projects SET " . implode(', ', $setClause) . " 
            WHERE id = ? AND user_id = ?
        ");
        
        return $stmt->execute($params);
    }
    
    public function updateGameData($updates) {
        $setClause = [];
        $params = [];
        
        foreach ($updates as $key => $value) {
            $setClause[] = "$key = ?";
            $params[] = $value;
        }
        
        $params[] = $this->userId;
        
        $stmt = $this->pdo->prepare("
            UPDATE user_game_data SET " . implode(', ', $setClause) . " 
            WHERE user_id = ?
        ");
        
        return $stmt->execute($params);
    }
    
    public function resetGameData() {
        // Delete all user data
        $tables = ['projects', 'team_members', 'investments', 'notifications'];
        
        foreach ($tables as $table) {
            $stmt = $this->pdo->prepare("DELETE FROM $table WHERE user_id = ?");
            $stmt->execute([$this->userId]);
        }
        
        // Reset game data to initial state
        $stmt = $this->pdo->prepare("
            UPDATE user_game_data SET 
            level = 1, experience = 0, budget = 100000.00, 
            total_project_income = 0, total_investment_income = 0,
            leadership_skill = 1, management_skill = 1, negotiation_skill = 1
            WHERE user_id = ?
        ");
        
        return $stmt->execute([$this->userId]);
    }
    
    // Добавьте этот метод для обновления пользователя
    public function updateUser($updates) {
        // В вашей структуре БД нет отдельной таблицы для навыков пользователя
        // Навыки хранятся в user_game_data
        return $this->updateGameData($updates);
    }
}
?>