<?php
require_once 'config.php';

if (!isLoggedIn()) {
    redirect('login.php');
}

require_once 'data.php';
$dataManager = new DataManager($pdo, $_SESSION['user_id']);
$userData = $dataManager->getUserData();
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Бизнес-симуляция</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <nav class="sidebar">
        <div class="logo">
            <div class="up"></div>
            <span>Virtual бизнес</span>
        </div>
        <ul class="nav-links">
            <li>
                <a href="#dashboard" class="nav-link active">
                    <div class="home"></div>
                    <span>Доска задач</span>
                </a>
            </li>
            <li>
                <a href="#projects" class="nav-link">
                    <div class="list"></div>
                    <span>Проекты</span>
                </a>
            </li>
            <li>
                <a href="#team" class="nav-link">
                    <div class="people"></div>
                    <span>Команда</span>
                </a>
            </li>
            <li>
                <a href="#reports" class="nav-link">
                    <div class="histogram"></div>
                    <span>Аналитика</span>
                </a>
            </li>
            <li>
                <a href="#investments" class="nav-link">
                    <div class="invest"></div>
                    <span>Инвестиции</span>
                </a>
            </li>
            <li>
            <a href="#reset" class="nav-link" id="reset-game-btn">
                <div class="exit"></div>
                <span>Сбросить игру</span>
            </a>
        </li>
         <li>
                <a href="logout.php" class="nav-link">
                    <div class="exit"></div>
                    <span>Выйти</span>
                </a>
            </li>
        </ul>
    </nav>
    <div class="sidebar-overlay"></div>

    <main class="main-content">
        <header class="top-header">
            <div class="header-left">
                <button class="menu-toggle">☰</button>
                <h1>Доска задач</h1>
            </div>
            <div class="header-right">
                <div class="user-info">
                    <div class="user-avatar"></div>
                    <div class="user-details">
                        <span class="user-name" id="user-name"><?php echo htmlspecialchars($_SESSION['username']); ?></span>
                        <span class="user-level">Уровень <span id="user-level"><?php echo $userData['level']; ?></span></span>
                    </div>
                </div>
                <div class="budget-info">
                    <span class="budget-amount" id="header-budget"><?php echo number_format($userData['budget'], 0, ',', ' '); ?> ₽</span>
                </div>
                <div class="notifications">
                    <button class="notification-btn">
                        <div class="bell"></div>
                        <span class="notification-count">0</span>
                    </button>
                </div>
            </div>
        </header>

        <section id="dashboard" class="section active">
            <div class="stats-grid">
                <div class="stat-card primary">
                    <div class="stat-icon">
                        <div class="play"></div>
                    </div>
                    <div class="stat-info">
                        <h3>Активные проекты</h3>
                        <span class="stat-number" id="active-projects">0</span>
                    </div>
                </div>
                <div class="stat-card success">
                    <div class="stat-icon">
                        <div class="check"></div>
                    </div>
                    <div class="stat-info">
                        <h3>Завершено</h3>
                        <span class="stat-number" id="completed-projects">0</span>
                    </div>
                </div>
                <div class="stat-card warning">
                    <div class="stat-icon">
                        <div class="wallet"></div>
                    </div>
                    <div class="stat-info">
                        <h3>Бюджет</h3>
                        <span class="stat-number" id="budget">100,000 ₽</span>
                    </div>
                </div>
                <div class="stat-card info">
                    <div class="stat-icon">
                        <div class="people2"></div>
                    </div>
                    <div class="stat-info">
                        <h3>Команда</h3>
                        <span class="stat-number" id="team-count">0</span>
                    </div>
                </div>
            </div>

            <div class="content-grid">
                <div class="card">
                    <div class="card-header">
                        <h3>Быстрые действия</h3>
                    </div>
                    <div class="card-body">
                        <div class="quick-actions">
                            <button class="action-btn primary" id="new-project-btn">
                                <div class="plus"></div>
                                Новый проект
                            </button>
                            <button class="action-btn success" id="hire-team-btn">
                                <div class="user_add"></div>
                                Нанять команду
                            </button>
                            <button class="action-btn info" id="invest-btn">
                                <div class="invest2"></div>
                                Инвестировать
                            </button>
                            <button class="action-btn warning" id="upgrade-skills-btn">
                                <div class="cap"></div>
                                Обучение
                            </button>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h3>Активные проекты</h3>
                    </div>
                    <div class="card-body">
                        <div class="projects-mini-list" id="projects-mini-list">
                            <div class="no-data">
                                <h3>Нет активных проектов</h3>
                                <p>Создайте первый проект чтобы начать зарабатывать</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section id="projects" class="section">
            <div class="section-header">
                <h2>Управление проектами</h2>
                <button class="btn btn-primary" id="add-project-btn">
                    Новый проект
                </button>
            </div>
            <div class="projects-grid" id="projects-list">
                <div class="no-data">
                    <h3>Проектов пока нет</h3>
                    <p>Создайте свой первый проект чтобы начать зарабатывать</p>
                </div>
            </div>
        </section>

        <section id="team" class="section">
            <div class="section-header">
                <h2>Управление командой</h2>
                <button class="btn btn-primary" id="hire-member-btn">
                    Нанять сотрудника
                </button>
            </div>
            <div class="team-grid" id="team-grid">
                <div class="no-data">
                    <h3>Команды пока нет</h3>
                    <p>Наняйте первых сотрудников для работы над проектами</p>
                </div>
            </div>
        </section>

        <section id="reports" class="section">
            <div class="section-header">
                <h2>Аналитика и отчеты</h2>
                <div class="export-buttons">
                    <button class="btn btn-secondary" id="export-pdf">
                        Отчет
                    </button>
                </div>
            </div>
            
            <div class="charts-grid">
                <div class="chart-card">
                    <h3>Статус проектов</h3>
                    <canvas id="projects-chart"></canvas>
                </div>
                <div class="chart-card">
                    <h3>Распределение бюджета</h3>
                    <canvas id="budget-chart"></canvas>
                </div>
                <div class="chart-card">
                    <h3>Состав команды</h3>
                    <canvas id="team-chart"></canvas>
                </div>
            </div>
                <div class="stats-card">
                <h3>Статистика проектов</h3>
                <div class="stats-list">
                    <div class="stat-item">
                        <span class="stat-label">Успешные проекты</span>
                        <span class="stat-value" id="success-count">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Проваленные проекты</span>
                        <span class="stat-value" id="failed-count">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">В процессе</span>
                        <span class="stat-value" id="in-progress-count">0</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Доход от проектов</span>
                        <span class="stat-value" id="project-income">0 ₽</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Доход от инвестиций</span>
                        <span class="stat-value" id="investment-income">0 ₽</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Общий доход</span>
                        <span class="stat-value" id="total-income">0 ₽</span>
                    </div>
                </div>
            </div>
            <div class="stats-card">
                <h3>Навыки менеджера</h3>
                <div class="stats-list">
                    <div class="stat-item">
                        <span class="stat-label">Лидерство</span>
                        <span class="stat-value" id="leadership-skill">1</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Менеджмент</span>
                        <span class="stat-value" id="management-skill">1</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Переговоры</span>
                        <span class="stat-value" id="negotiation-skill">1</span>
                    </div>
                    <!-- <div class="stat-item">
                        <span class="stat-label">Опыт</span>
                        <span class="stat-value" id="user-experience">0/1000</span>
                    </div> -->
                </div>
            </div>
        </section>

        <section id="investments" class="section">
            <div class="section-header">
                <h2>Инвестиции и бизнес</h2>
                <button class="btn btn-primary" id="add-investment-btn">
                    Новая инвестиция
                </button>
            </div>
            
            <div class="investments-grid">
                <div class="card">
                    <div class="card-header">
                        <h3>Мои инвестиции</h3>
                    </div>
                    <div class="card-body">
                        <div id="investments-list">
                            <div class="no-data">
                                <h3>Инвестиций пока нет</h3>
                                <p>Начните инвестировать для получения пассивного дохода</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header">
                        <h3>Доступные инвестиции</h3>
                    </div>
                    <div class="card-body">
                        <div class="investment-options">
                            <div class="investment-option">
                                <h4>Акции</h4>
                                <p>Доходность: 5-15% в месяц</p>
                                <p>Риск: Средний</p>
                                <button class="btn btn-primary invest-option-btn" data-type="stocks">
                                    Инвестировать
                                </button>
                            </div>
                            <div class="investment-option">
                                <h4>Недвижимость</h4>
                                <p>Доходность: 3-8% в месяц</p>
                                <p>Риск: Низкий</p>
                                <button class="btn btn-primary invest-option-btn" data-type="real_estate">
                                    Инвестировать
                                </button>
                            </div>
                            <div class="investment-option">
                                <h4>Криптовалюты</h4>
                                <p>Доходность: 10-30% в месяц</p>
                                <p>Риск: Высокий</p>
                                <button class="btn btn-primary invest-option-btn" data-type="crypto">
                                    Инвестировать
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Модальные окна -->
    <div id="project-form" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Создание проекта</h3>
                <span class="close">&times;</span>
            </div>
            <form id="new-project-form">
                <div class="form-group">
                    <label for="project-name">Название проекта</label>
                    <input type="text" id="project-name" required placeholder="Введите название проекта">
                </div>
                <div class="form-group">
                    <label for="project-description">Описание</label>
                    <textarea id="project-description" rows="3" placeholder="Опишите проект"></textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="project-budget">Бюджет (₽)</label>
                        <input type="number" id="project-budget" min="10000" max="1000000" value="50000" required>
                    </div>
                    <div class="form-group">
                        <label for="project-deadline">Срок (дней)</label>
                        <input type="number" id="project-deadline" min="7" max="365" value="30" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="project-difficulty">Сложность</label>
                    <select id="project-difficulty">
                        <option value="easy">Легкая (+5% доход)</option>
                        <option value="medium" selected>Средняя (+10% доход)</option>
                        <option value="hard">Сложная (+20% доход)</option>
                    </select>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Создать проект</button>
                </div>
            </form>
        </div>
    </div>

    <div id="team-member-form" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Найм сотрудника</h3>
                <span class="close">&times;</span>
            </div>
            <form id="new-team-member-form">
                <div class="form-group">
                    <label for="member-name">Имя сотрудника</label>
                    <input type="text" id="member-name" required placeholder="Введите имя">
                </div>
                <div class="form-group">
                    <label for="member-role">Должность</label>
                    <select id="member-role">
                        <option value="developer">Разработчик</option>
                        <option value="designer">Дизайнер</option>
                        <option value="analyst">Аналитик</option>
                        <option value="manager">Менеджер</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="member-salary">Зарплата (₽/мес)</label>
                        <input type="number" id="member-salary" min="30000" max="300000" value="50000" required>
                    </div>
                    <div class="form-group">
                        <label for="member-skill">Уровень</label>
                        <select id="member-skill">
                            <option value="junior">Junior (80% эффективность)</option>
                            <option value="middle" selected>Middle (100% эффективность)</option>
                            <option value="senior">Senior (120% эффективность)</option>
                        </select>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Нанять</button>
                </div>
            </form>
        </div>
    </div>

    <div id="investment-form" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Новая инвестиция</h3>
                <span class="close">&times;</span>
            </div>
            <form id="new-investment-form">
                <div class="form-group">
                    <label for="investment-type">Тип инвестиции</label>
                    <select id="investment-type" required>
                        <option value="stocks">Акции</option>
                        <option value="real_estate">Недвижимость</option>
                        <option value="crypto">Криптовалюты</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="investment-amount">Сумма инвестиции (₽)</label>
                    <input type="number" id="investment-amount" min="10000" max="1000000" value="50000" required>
                </div>
                <div class="form-group">
                    <label>Ожидаемая доходность: <span id="expected-return">5%</span> в месяц</label>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Инвестировать</button>
                </div>
            </form>
        </div>
    </div>

    <div id="assign-modal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Назначение команды на проект</h3>
                <span class="close">&times;</span>
            </div>
            <div class="modal-body">
                <div id="assign-members-list"></div>
            </div>
        </div>
    </div>

    <div class="notifications-panel">
        <div class="notifications-header">
            <h3>Уведомления</h3>
            <span class="close-notifications">X</span>
        </div>
        <div class="notifications-list" id="notifications-list">
        </div>
    </div>
   <script>
        // PHP data to JavaScript
        const userData = <?php echo json_encode($userData); ?>;
        const userId = <?php echo $_SESSION['user_id']; ?>;
    </script>
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="js/data.js"></script>
    <script src="js/game.js"></script>
    <script src="js/charts.js"></script>
    <script src="js/notifications.js"></script>
</body>
</html>