// Модуль для работы с уведомлениями
const Notifications = {
    init() {
        this.setupAutoNotifications();
        setInterval(() => this.setupAutoNotifications(), 60000);
    },

    setupAutoNotifications() {
        // Ждем инициализации DataManager
        if (!window.DataManager || !DataManager.data) {
            setTimeout(() => this.setupAutoNotifications(), 1000);
            return;
        }

        const projects = DataManager.getProjects();
        const team = DataManager.getTeam();

        // Проверяем проекты с низким прогрессом
        projects.forEach(project => {
            if (project.status === 'active') {
                const created = new Date(project.created_at);
                const now = new Date();
                const daysPassed = Math.floor((now - created) / (1000 * 60 * 60 * 24));
                const expectedProgress = Math.min((daysPassed / project.deadline) * 100, 100);
                
                if (project.progress < expectedProgress - 20) {
                    // Проект отстает от графика
                    this.addIfNotExists({
                        title: 'Проект отстает от графика',
                        message: `Проект "${project.name}" отстает от графика. Текущий прогресс: ${Math.round(project.progress)}%`,
                        type: 'warning'
                    });
                }
            }
        });

        // Проверяем сотрудников с низкой мотивацией
        team.forEach(member => {
            if (member.motivation < 50) {
                this.addIfNotExists({
                    title: 'Низкая мотивация',
                    message: `Сотрудник ${member.name} имеет низкую мотивацию (${member.motivation}%)`,
                    type: 'warning'
                });
            }
        });
    },

    addIfNotExists(notification) {
        const notifications = DataManager.getNotifications();
        const exists = notifications.some(n => 
            n.title === notification.title && 
            n.message === notification.message
        );
        
        if (!exists) {
            DataManager.addNotification(notification);
            if (window.GameManager) {
                GameManager.updateNotifications();
            }
        }
    }
};

// Инициализация уведомлений после загрузки DataManager
document.addEventListener('DOMContentLoaded', () => {
    // Ждем инициализации DataManager
    const checkDataManager = setInterval(() => {
        if (window.DataManager && DataManager.data) {
            clearInterval(checkDataManager);
            Notifications.init();
        }
    }, 100);
});