<?php
require_once 'config.php';

class Auth {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }
    
    public function register($username, $password, $email) {
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        
        $stmt = $this->pdo->prepare("INSERT INTO users (username, password, email) VALUES (?, ?, ?)");
        $stmt->execute([$username, $hashedPassword, $email]);
        
        $userId = $this->pdo->lastInsertId();
        
        // Initialize game data
        $stmt = $this->pdo->prepare("INSERT INTO user_game_data (user_id) VALUES (?)");
        $stmt->execute([$userId]);
        
        return $userId;
    }
    
    public function login($username, $password) {
        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            
            // Update last login
            $stmt = $this->pdo->prepare("UPDATE user_game_data SET last_login = NOW() WHERE user_id = ?");
            $stmt->execute([$user['id']]);
            
            return true;
        }
        
        return false;
    }
    
    public function logout() {
        session_destroy();
        redirect('login.php');
    }
}
?>