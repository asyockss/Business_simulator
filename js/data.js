// data.js - Менеджер данных для бизнес-симуляции с PHP бэкендом
const DataManager = {
    data: null,

    // Инициализация данных
    async init() {
        await this.loadFromServer();
        
        // Запускаем периодическую синхронизацию с сервером
        setInterval(() => this.syncWithServer(), 30000);
        console.log('DataManager initialized successfully');
    },

    // Загрузка данных с сервера
async loadFromServer() {
    try {
        const response = await fetch('api/load_data.php');
        const text = await response.text();
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        let result;
        try {
            result = JSON.parse(text);
        } catch (e) {
            console.error('Invalid JSON response:', text);
            throw new Error('Server returned invalid JSON');
        }
        
        if (result.success) {
            this.data = result.data;
            console.log('Данные успешно загружены с сервера');
        } else {
            console.error('Ошибка загрузки данных:', result.error);
            this.data = this.getInitialData();
        }
    } catch (error) {
        console.error('Ошибка сети при загрузке данных:', error);
        this.data = this.getInitialData();
    }
},

    // Синхронизация данных с сервером
    async syncWithServer() {
        if (!this.data || !this.data.user) return;
        
        try {
            const response = await fetch('api/save_data.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: {
                        gameData: this.data.gameData
                    }
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            if (!result.success) {
                console.warn('Ошибка синхронизации:', result.error);
            }
        } catch (error) {
            console.warn('Ошибка синхронизации:', error);
        }
    },

    // Получение начальных данных
    getInitialData() {
        return {
            user: {
                id: window.userId || 1,
                username: window.userData?.username || 'Игрок',
                level: window.userData?.level || 1,
                skills: {
                    leadership: window.userData?.leadership_skill || 1,
                    management: window.userData?.management_skill || 1,
                    negotiation: window.userData?.negotiation_skill || 1
                }
            },
            gameData: {
                budget: parseFloat(window.userData?.budget) || 100000,
                experience: window.userData?.experience || 0,
                totalProjectIncome: parseFloat(window.userData?.total_project_income) || 0,
                totalInvestmentIncome: parseFloat(window.userData?.total_investment_income) || 0,
                lastSync: new Date().toISOString()
            },
            projects: [],
            team: [],
            investments: [],
            notifications: []
        };
    },

    // === МЕТОДЫ ДЛЯ РАБОТЫ С ПРОЕКТАМИ ===
    
    async addProject(projectData) {
        try {
            const response = await fetch('api/add_project.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(projectData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                projectData.id = result.projectId;
                projectData.created_at = new Date().toISOString();
                projectData.status = 'active';
                projectData.progress = 0;
                projectData.displayProgress = 0;
                projectData.assigned_members = [];
                
                this.data.projects.push(projectData);
                await this.syncWithServer();
                return projectData;
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Ошибка при создании проекта:', error);
            // Локальное сохранение как fallback
            projectData.id = Date.now();
            projectData.created_at = new Date().toISOString();
            projectData.status = 'active';
            projectData.progress = 0;
            projectData.displayProgress = 0;
            projectData.assigned_members = [];
            
            this.data.projects.push(projectData);
            return projectData;
        }
    },

    async updateProject(projectId, updates) {
        try {
            const response = await fetch('api/update_project.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    projectId,
                    updates
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                const projectIndex = this.data.projects.findIndex(p => p.id == projectId);
                if (projectIndex !== -1) {
                    this.data.projects[projectIndex] = { ...this.data.projects[projectIndex], ...updates };
                }
            }
        } catch (error) {
            console.error('Ошибка при обновлении проекта:', error);
            // Локальное обновление как fallback
            const projectIndex = this.data.projects.findIndex(p => p.id == projectId);
            if (projectIndex !== -1) {
                this.data.projects[projectIndex] = { ...this.data.projects[projectIndex], ...updates };
            }
        }
    },

    async deleteProject(projectId) {
        try {
            const response = await fetch('api/delete_project.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ projectId })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                this.data.projects = this.data.projects.filter(p => p.id != projectId);
            }
        } catch (error) {
            console.error('Ошибка при удалении проекта:', error);
            // Локальное удаление как fallback
            this.data.projects = this.data.projects.filter(p => p.id != projectId);
        }
    },

    getProjects() {
        return this.data?.projects || [];
    },

    // === МЕТОДЫ ДЛЯ РАБОТЫ С КОМАНДОЙ ===
    
    async addTeamMember(memberData) {
        try {
            const response = await fetch('api/add_team_member.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(memberData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                memberData.id = result.memberId;
                memberData.efficiency = memberData.skill === 'junior' ? 80 : memberData.skill === 'middle' ? 100 : 120;
                memberData.motivation = 100;
                
                this.data.team.push(memberData);
                await this.syncWithServer();
                return memberData;
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Ошибка при найме сотрудника:', error);
            // Локальное сохранение как fallback
            memberData.id = Date.now();
            memberData.efficiency = memberData.skill === 'junior' ? 80 : memberData.skill === 'middle' ? 100 : 120;
            memberData.motivation = 100;
            
            this.data.team.push(memberData);
            return memberData;
        }
    },

    async updateTeamMember(memberId, updates) {
        try {
            const response = await fetch('api/update_team_member.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    memberId,
                    updates
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                const memberIndex = this.data.team.findIndex(m => m.id == memberId);
                if (memberIndex !== -1) {
                    this.data.team[memberIndex] = { ...this.data.team[memberIndex], ...updates };
                }
            }
        } catch (error) {
            console.error('Ошибка при обновлении сотрудника:', error);
            // Локальное обновление как fallback
            const memberIndex = this.data.team.findIndex(m => m.id == memberId);
            if (memberIndex !== -1) {
                this.data.team[memberIndex] = { ...this.data.team[memberIndex], ...updates };
            }
        }
    },

    async deleteTeamMember(memberId) {
        try {
            const response = await fetch('api/delete_team_member.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ memberId })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                this.data.team = this.data.team.filter(m => m.id != memberId);
            }
        } catch (error) {
            console.error('Ошибка при увольнении сотрудника:', error);
            // Локальное удаление как fallback
            this.data.team = this.data.team.filter(m => m.id != memberId);
        }
        
        // Удаляем сотрудника из всех проектов
        this.data.projects.forEach(project => {
            if (project.assigned_members) {
                project.assigned_members = project.assigned_members.filter(id => id != memberId);
            }
        });
    },

    getTeam() {
        return this.data?.team || [];
    },

    // === МЕТОДЫ ДЛЯ РАБОТЫ С ИНВЕСТИЦИЯМИ ===
    
    async addInvestment(investmentData) {
        try {
            const response = await fetch('api/add_investment.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(investmentData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                investmentData.id = result.investmentId;
                investmentData.created_at = new Date().toISOString();
                investmentData.status = 'active';
                investmentData.return_rate = investmentData.returnRate;
                
                this.data.investments.push(investmentData);
                await this.syncWithServer();
                return investmentData;
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Ошибка при создании инвестиции:', error);
            // Локальное сохранение как fallback
            investmentData.id = Date.now();
            investmentData.created_at = new Date().toISOString();
            investmentData.status = 'active';
            investmentData.return_rate = investmentData.returnRate;
            
            this.data.investments.push(investmentData);
            return investmentData;
        }
    },

    getInvestments() {
        return this.data?.investments || [];
    },

    // === МЕТОДЫ ДЛЯ РАБОТЫ С УВЕДОМЛЕНИЯМИ ===
    
    async addNotification(notification) {
        // Только локальное сохранение, так как нет API для уведомлений
        notification.id = Date.now();
        notification.timestamp = new Date().toISOString();
        notification.read = false;
        
        this.data.notifications.unshift(notification);
        
        // Ограничиваем количество уведомлений
        if (this.data.notifications.length > 50) {
            this.data.notifications = this.data.notifications.slice(0, 50);
        }
    },

    getNotifications() {
        return this.data?.notifications || [];
    },

    getUnreadNotifications() {
        return this.getNotifications().filter(n => !n.read);
    },

    async markNotificationAsRead(notificationId) {
        // Только локальное обновление
        const notification = this.data.notifications.find(n => n.id == notificationId);
        if (notification) {
            notification.read = true;
        }
    },

    // === МЕТОДЫ ДЛЯ РАБОТЫ С ИГРОВЫМИ ДАННЫМИ ===
    
    async updateGameData(updates) {
        try {
            const response = await fetch('api/update_game_data.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updates)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                Object.assign(this.data.gameData, updates);
            }
        } catch (error) {
            console.error('Ошибка при обновлении игровых данных:', error);
            // Локальное обновление как fallback
            Object.assign(this.data.gameData, updates);
        }
    },

    async updateUser(userData) {
        try {
            const response = await fetch('api/update_user.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                Object.assign(this.data.user, userData);
            }
        } catch (error) {
            console.error('Ошибка при обновлении пользователя:', error);
            // Локальное обновление как fallback
            Object.assign(this.data.user, userData);
        }
    },

    // === ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ ===
    
    getUser() {
        return this.data?.user;
    },

    getGameData() {
        return this.data?.gameData;
    },

    // Сброс прогресса
    async resetProgress() {
        try {
            const response = await fetch('api/reset_progress.php', {
                method: 'POST'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                await this.loadFromServer();
                return true;
            }
        } catch (error) {
            console.error('Ошибка при сбросе прогресса:', error);
            // Локальный сброс как fallback
            this.data = this.getInitialData();
            return true;
        }
        return false;
    }
};

// Автоматическая инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    await DataManager.init();
});

// Делаем DataManager глобально доступным
window.DataManager = DataManager;