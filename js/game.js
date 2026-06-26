// Основной игровой модуль
const GameManager = {
    async init() {
        // Ждем инициализации DataManager
        if (!window.DataManager || !DataManager.data) {
            console.log('Ожидание инициализации DataManager...');
            await new Promise(resolve => {
                const checkInit = setInterval(() => {
                    if (window.DataManager && DataManager.data) {
                        clearInterval(checkInit);
                        resolve();
                    }
                }, 100);
            });
        }

        this.setupEventListeners();
        this.updateDashboard();
        this.renderProjects();
        this.renderTeam();
        this.renderInvestments();
        this.updateNotifications();
        
        // Запускаем таймеры
        this.startProjectTimer();
        this.startInvestmentTimer();
        this.startMotivationTimer();
        
        console.log('GameManager initialized successfully');
    },

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    },

    closeSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    },

    startProjectTimer() {
        setInterval(() => {
            this.updateProjectsProgress();
        }, 1000);
    },

    startInvestmentTimer() {
        setInterval(() => {
            this.processInvestmentIncome();
        }, 30000);
    },

    startMotivationTimer() {
        setInterval(() => {
            this.updateTeamMotivation();
        }, 60000);
    },

    updateProjectsProgress() {
        const projects = DataManager.getProjects().filter(p => p.status === 'active');
        const team = DataManager.getTeam();
        const user = DataManager.getUser();
        
        if (!user || !team) return;

        projects.forEach(project => {
            if (!project.assigned_members || project.assigned_members.length === 0) {
                return;
            }

            // Рассчитываем скорость выполнения на основе команды
            let totalEfficiency = 0;
            project.assigned_members.forEach(memberId => {
                const member = team.find(m => m.id == memberId);
                if (member) {
                    const memberEfficiency = member.efficiency * (member.motivation / 100);
                    const leadershipBonus = 1 + (user.skills.leadership * 0.05);
                    totalEfficiency += memberEfficiency * leadershipBonus;
                }
            });

            const managementBonus = 1 + (user.skills.management * 0.03);
            const progressIncrement = (totalEfficiency / 100) * managementBonus;
            
            let newProgress = Math.min((project.progress || 0) + progressIncrement, 100);
            
            const roundedProgress = Math.round(newProgress);
            DataManager.updateProject(project.id, { 
                progress: newProgress, 
                displayProgress: roundedProgress 
            });
            
            if (newProgress >= 100) {
                this.completeProject(project.id);
            }
        });

        this.updateDashboard();
        this.renderProjects();
    },

    processInvestmentIncome() {
        const investments = DataManager.getInvestments();
        const gameData = DataManager.getGameData();
        let totalIncome = 0;

        if (!investments || !gameData) return;

        investments.forEach(investment => {
            let minReturn, maxReturn;
            switch(investment.type) {
                case 'stocks':
                    minReturn = 0.05; maxReturn = 0.15;
                    break;
                case 'real_estate':
                    minReturn = 0.03; maxReturn = 0.08;
                    break;
                case 'crypto':
                    minReturn = 0.10; maxReturn = 0.30;
                    break;
                default:
                    minReturn = 0.05; maxReturn = 0.10;
            }
            
            const returnRate = minReturn + Math.random() * (maxReturn - minReturn);
            const income = Math.floor(investment.amount * returnRate);
            totalIncome += income;
        });

        if (totalIncome > 0) {
            gameData.budget += totalIncome;
            gameData.totalInvestmentIncome = (gameData.totalInvestmentIncome || 0) + totalIncome;
            DataManager.updateGameData(gameData);

            DataManager.addNotification({
                title: 'Доход от инвестиций',
                message: `Начислено ${totalIncome.toLocaleString()} ₽`,
                type: 'success'
            });

            this.updateDashboard();
            this.updateNotifications();
            this.updateAnalytics();
            this.showMessage(`Получен доход от инвестиций: ${totalIncome.toLocaleString()} ₽`, 'success');
        }
    },

    updateTeamMotivation() {
        const team = DataManager.getTeam();
        const user = DataManager.getUser();
        
        if (!team || !user) return;
        
        team.forEach(member => {
            let newMotivation = Math.max(member.motivation - 2, 10);
            const leadershipBonus = user.skills.leadership * 0.5;
            newMotivation += leadershipBonus;
            
            DataManager.updateTeamMember(member.id, { 
                motivation: Math.min(newMotivation, 100) 
            });
        });

        this.renderTeam();
    },

    setupEventListeners() {
        // Навигация
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.currentTarget.getAttribute('href').substring(1);
                this.showSection(target);
            });
        });

        // Мобильное меню
        const menuToggle = document.querySelector('.menu-toggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Оверлей для закрытия меню на мобильных
        const sidebarOverlay = document.querySelector('.sidebar-overlay');
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', () => {
                this.closeSidebar();
            });
        }

        // Закрытие меню при клике на ссылки на мобильных
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 1024) {
                    this.closeSidebar();
                }
            });
        });

        // Кнопки быстрых действий
        const newProjectBtn = document.getElementById('new-project-btn');
        const hireTeamBtn = document.getElementById('hire-team-btn');
        const investBtn = document.getElementById('invest-btn');
        const upgradeSkillsBtn = document.getElementById('upgrade-skills-btn');

        if (newProjectBtn) newProjectBtn.addEventListener('click', () => this.showModal('project-form'));
        if (hireTeamBtn) hireTeamBtn.addEventListener('click', () => this.showModal('team-member-form'));
        if (investBtn) investBtn.addEventListener('click', () => this.showModal('investment-form'));
        if (upgradeSkillsBtn) upgradeSkillsBtn.addEventListener('click', () => this.showUpgradeSkills());

        // Кнопки в секциях
        const addProjectBtn = document.getElementById('add-project-btn');
        const hireMemberBtn = document.getElementById('hire-member-btn');
        const addInvestmentBtn = document.getElementById('add-investment-btn');

        if (addProjectBtn) addProjectBtn.addEventListener('click', () => this.showModal('project-form'));
        if (hireMemberBtn) hireMemberBtn.addEventListener('click', () => this.showModal('team-member-form'));
        if (addInvestmentBtn) addInvestmentBtn.addEventListener('click', () => this.showModal('investment-form'));

        // Формы
        const projectForm = document.getElementById('new-project-form');
        const teamForm = document.getElementById('new-team-member-form');
        const investmentForm = document.getElementById('new-investment-form');

        if (projectForm) projectForm.addEventListener('submit', (e) => this.handleProjectSubmit(e));
        if (teamForm) teamForm.addEventListener('submit', (e) => this.handleTeamMemberSubmit(e));
        if (investmentForm) investmentForm.addEventListener('submit', (e) => this.handleInvestmentSubmit(e));

        // Инвестиционные опции
        document.querySelectorAll('.invest-option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.getAttribute('data-type');
                this.showInvestmentModal(type);
            });
        });

        // Уведомления
        const notificationBtn = document.querySelector('.notification-btn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                document.querySelector('.notifications-panel').classList.add('active');
                this.updateNotifications();
            });
        }

        const closeNotifications = document.querySelector('.close-notifications');
        if (closeNotifications) {
            closeNotifications.addEventListener('click', () => {
                document.querySelector('.notifications-panel').classList.remove('active');
            });
        }

        // Кнопка сброса игры
        const resetBtn = document.getElementById('reset-game-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetGame();
            });
        }
        
        // Закрытие модальных окон
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.style.display = 'none';
                });
            });
        });

        // Закрытие модальных окон при клике вне их
        window.addEventListener('click', (e) => {
            document.querySelectorAll('.modal').forEach(modal => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
    },

    showSection(sectionId) {
        // Обновляем активные ссылки навигации
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`a[href="#${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Показываем выбранную секцию
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        if (sectionId === 'reports') {
            setTimeout(() => {
                this.updateAnalytics();
            }, 50);
        }
    },

    updateAnalytics() {
        if (typeof Charts !== 'undefined') {
            Charts.init();
        }
    },

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        }
    },

    updateDashboard() {
        const projects = DataManager.getProjects();
        const team = DataManager.getTeam();
        const gameData = DataManager.getGameData();
        const user = DataManager.getUser();

        if (!gameData || !user) return;

        const activeProjects = projects.filter(p => p.status === 'active').length;
        const completedProjects = projects.filter(p => p.status === 'completed').length;

        // Обновляем статистику
        const activeProjectsEl = document.getElementById('active-projects');
        const completedProjectsEl = document.getElementById('completed-projects');
        const budgetEl = document.getElementById('budget');
        const teamCountEl = document.getElementById('team-count');
        const headerBudgetEl = document.getElementById('header-budget');
        const userLevelEl = document.getElementById('user-level');
        const userNameEl = document.getElementById('user-name');

        if (activeProjectsEl) activeProjectsEl.textContent = activeProjects;
        if (completedProjectsEl) completedProjectsEl.textContent = completedProjects;
        if (budgetEl) budgetEl.textContent = gameData.budget.toLocaleString() + ' ₽';
        if (teamCountEl) teamCountEl.textContent = team.length;
        if (headerBudgetEl) headerBudgetEl.textContent = gameData.budget.toLocaleString() + ' ₽';
        if (userLevelEl) userLevelEl.textContent = user.level;
        if (userNameEl) userNameEl.textContent = user.username;

        // Обновляем мини-список проектов
        const miniList = document.getElementById('projects-mini-list');
        const activeProjectsList = projects.filter(p => p.status === 'active').slice(0, 3);

        if (miniList) {
            if (activeProjectsList.length > 0) {
                miniList.innerHTML = activeProjectsList.map(project => `
                    <div class="project-mini-card">
                        <h4>${project.name}</h4>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${Math.min(project.displayProgress || project.progress, 100)}%"></div>
                        </div>
                        <span>${Math.round(project.displayProgress || project.progress)}% завершено</span>
                    </div>
                `).join('');
            } else {
                miniList.innerHTML = `
                    <div class="no-data">
                        <h3>Нет активных проектов</h3>
                        <p>Создайте первый проект чтобы начать зарабатывать</p>
                    </div>
                `;
            }
        }
    },

    renderProjects() {
        const projects = DataManager.getProjects();
        const container = document.getElementById('projects-list');

        if (!container) return;

        if (projects.length > 0) {
            container.innerHTML = projects.map(project => `
                <div class="project-card" data-id="${project.id}">
                    <div class="project-header">
                        <h3 class="project-title">${project.name}</h3>
                        <span class="project-status status-${project.status}">
                            ${this.getStatusText(project.status)}
                        </span>
                    </div>
                    <p class="project-description">${project.description}</p>
                    
                    <div class="project-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${Math.min(project.displayProgress || project.progress, 100)}%"></div>
                        </div>
                        <span class="progress-text">${Math.round(project.displayProgress || project.progress)}%</span>
                    </div>
                    
                    <div class="project-details">
                        <div class="detail-item">
                            <span>${project.budget.toLocaleString()} ₽</span>
                        </div>
                        <div class="detail-item">
                            <span>${project.deadline} дней</span>
                        </div>
                        <div class="detail-item">
                            <span>${project.assigned_members ? project.assigned_members.length : 0} человек</span>
                        </div>
                    </div>
                    
                    <div class="project-actions">
                        <button class="btn btn-sm btn-primary assign-btn" data-id="${project.id}">
                            Назначить
                        </button>
                        ${project.status === 'active' ? `
                            <button class="btn btn-sm btn-success complete-btn" data-id="${project.id}">
                                Завершить
                            </button>
                        ` : ''}
                        <button class="btn btn-sm btn-danger delete-btn" data-id="${project.id}">
                            Удалить
                        </button>
                    </div>
                </div>
            `).join('');

            // Добавляем обработчики для кнопок проектов
            container.querySelectorAll('.assign-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const projectId = parseInt(e.currentTarget.getAttribute('data-id'));
                    this.showAssignModal(projectId);
                });
            });

            container.querySelectorAll('.complete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const projectId = parseInt(e.currentTarget.getAttribute('data-id'));
                    this.completeProject(projectId);
                });
            });

            container.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const projectId = parseInt(e.currentTarget.getAttribute('data-id'));
                    this.deleteProject(projectId);
                });
            });
        } else {
            container.innerHTML = `
                <div class="no-data">
                    <h3>Проектов пока нет</h3>
                    <p>Создайте свой первый проект чтобы начать зарабатывать</p>
                </div>
            `;
        }
    },

    renderTeam() {
        const team = DataManager.getTeam();
        const container = document.getElementById('team-grid');

        if (!container) return;

        if (team.length > 0) {
            container.innerHTML = team.map(member => `
                <div class="team-member-card" data-id="${member.id}">
                    <div class="member-header">
                        <div class="member-avatar">
                            ${member.name.charAt(0).toUpperCase()}
                        </div>
                        <div class="member-info">
                            <div class="member-name">${member.name}</div>
                            <div class="member-role">
                                ${this.getRoleText(member.role)} • ${this.getSkillText(member.skill)}
                            </div>
                        </div>
                    </div>
                    
                    <div class="member-stats">
                        <div class="stat-item">
                            <div class="stat-value">${member.salary.toLocaleString()} ₽</div>
                            <div class="stat-label">Зарплата</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${member.efficiency}%</div>
                            <div class="stat-label">Эффективность</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${member.motivation}%</div>
                            <div class="stat-label">Мотивация</div>
                        </div>
                    </div>
                    
                    <div class="member-motivation">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${member.motivation}%; background: #4cc9f0;"></div>
                        </div>
                    </div>
                    
                    <div class="member-actions">
                        <button class="btn btn-sm btn-primary train-btn" data-id="${member.id}">
                            Обучить (+10% эфф.)
                        </button>
                        <button class="btn btn-sm btn-warning motivate-btn" data-id="${member.id}">
                            Мотивировать (+15%)
                        </button>
                        <button class="btn btn-sm btn-danger fire-btn" data-id="${member.id}">
                            Уволить
                        </button>
                    </div>
                </div>
            `).join('');

            // Добавляем обработчики для кнопок команды
            container.querySelectorAll('.train-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const memberId = parseInt(e.currentTarget.getAttribute('data-id'));
                    this.trainMember(memberId);
                });
            });

            container.querySelectorAll('.motivate-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const memberId = parseInt(e.currentTarget.getAttribute('data-id'));
                    this.motivateMember(memberId);
                });
            });

            container.querySelectorAll('.fire-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const memberId = parseInt(e.currentTarget.getAttribute('data-id'));
                    this.fireMember(memberId);
                });
            });
        } else {
            container.innerHTML = `
                <div class="no-data">
                    <h3>Команды пока нет</h3>
                    <p>Наняйте первых сотрудников для работы над проектами</p>
                </div>
            `;
        }
    },

    renderInvestments() {
        const investments = DataManager.getInvestments();
        const container = document.getElementById('investments-list');

        if (!container) return;

        if (investments.length > 0) {
            container.innerHTML = investments.map(investment => `
                <div class="investment-item">
                    <h4>${this.getInvestmentTypeText(investment.type)}</h4>
                    <p>Сумма: ${investment.amount.toLocaleString()} ₽</p>
                    <p>Доходность: ${investment.return_rate || investment.returnRate}% в месяц</p>
                    <p>Дата: ${new Date(investment.created_at).toLocaleDateString()}</p>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="no-data">
                    <h3>Инвестиций пока нет</h3>
                    <p>Начните инвестировать для получения пассивного дохода</p>
                </div>
            `;
        }
    },

    async handleProjectSubmit(e) {
        e.preventDefault();
        
        const project = {
            name: document.getElementById('project-name').value,
            description: document.getElementById('project-description').value,
            budget: parseInt(document.getElementById('project-budget').value),
            deadline: parseInt(document.getElementById('project-deadline').value),
            difficulty: document.getElementById('project-difficulty').value
        };

        // Проверяем бюджет
        const gameData = DataManager.getGameData();
        if (gameData.budget < project.budget) {
            alert('Недостаточно средств для создания проекта!');
            return;
        }

        try {
            // Создаем проект
            await DataManager.addProject(project);

            // Вычитаем бюджет проекта
            gameData.budget -= project.budget;
            await DataManager.updateGameData(gameData);

            // Добавляем уведомление
            await DataManager.addNotification({
                title: 'Новый проект',
                message: `Проект "${project.name}" создан успешно`,
                type: 'success'
            });

            // Закрываем модальное окно и обновляем интерфейс
            document.getElementById('project-form').style.display = 'none';
            this.updateDashboard();
            this.renderProjects();
            this.updateNotifications();
            this.updateAnalytics();
            this.showMessage('Проект создан успешно!', 'success');

            // Очищаем форму
            e.target.reset();
        } catch (error) {
            console.error('Ошибка при создании проекта:', error);
            this.showMessage('Ошибка при создании проекта', 'error');
        }
    },

    async handleTeamMemberSubmit(e) {
        e.preventDefault();
        
        const member = {
            name: document.getElementById('member-name').value,
            role: document.getElementById('member-role').value,
            salary: parseInt(document.getElementById('member-salary').value),
            skill: document.getElementById('member-skill').value
        };

        // Проверяем бюджет
        const gameData = DataManager.getGameData();
        if (gameData.budget < member.salary) {
            alert('Недостаточно средств для найма сотрудника!');
            return;
        }

        try {
            // Нанимаем сотрудника
            await DataManager.addTeamMember(member);

            // Вычитаем зарплату за первый месяц
            gameData.budget -= member.salary;
            await DataManager.updateGameData(gameData);

            // Добавляем уведомление
            await DataManager.addNotification({
                title: 'Новый сотрудник',
                message: `${member.name} присоединился к команде`,
                type: 'success'
            });

            // Закрываем модальное окно и обновляем интерфейс
            document.getElementById('team-member-form').style.display = 'none';
            this.updateDashboard();
            this.renderTeam();
            this.updateNotifications();
            this.updateAnalytics();
            this.showMessage('Сотрудник нанят успешно!', 'success');

            // Очищаем форму
            e.target.reset();
        } catch (error) {
            console.error('Ошибка при найме сотрудника:', error);
            this.showMessage('Ошибка при найме сотрудника', 'error');
        }
    },

    async handleInvestmentSubmit(e) {
        e.preventDefault();
        
        const investment = {
            type: document.getElementById('investment-type').value,
            amount: parseInt(document.getElementById('investment-amount').value),
            returnRate: this.getReturnRate(document.getElementById('investment-type').value)
        };

        // Проверяем бюджет
        const gameData = DataManager.getGameData();
        if (gameData.budget < investment.amount) {
            alert('Недостаточно средств для инвестиции!');
            return;
        }

        try {
            // Создаем инвестицию
            await DataManager.addInvestment(investment);

            // Вычитаем сумму инвестиции
            gameData.budget -= investment.amount;
            await DataManager.updateGameData(gameData);

            // Добавляем уведомление
            await DataManager.addNotification({
                title: 'Новая инвестиция',
                message: `Инвестиция в ${this.getInvestmentTypeText(investment.type)} на сумму ${investment.amount.toLocaleString()} ₽`,
                type: 'success'
            });

            // Закрываем модальное окно и обновляем интерфейс
            document.getElementById('investment-form').style.display = 'none';
            this.updateDashboard();
            this.renderInvestments();
            this.updateNotifications();
            this.updateAnalytics();
            this.showMessage('Инвестиция создана успешно!', 'success');

            // Очищаем форму
            e.target.reset();
        } catch (error) {
            console.error('Ошибка при создании инвестиции:', error);
            this.showMessage('Ошибка при создании инвестиции', 'error');
        }
    },

    showInvestmentModal(type) {
        document.getElementById('investment-type').value = type;
        document.getElementById('expected-return').textContent = this.getReturnRate(type) + '%';
        this.showModal('investment-form');
    },

    showAssignModal(projectId) {
    const team = DataManager.getTeam();
    const project = DataManager.getProjects().find(p => p.id == projectId);
    
    if (!project) return;

    const container = document.getElementById('assign-members-list');
    container.innerHTML = `
        <h4>Назначение команды на проект: ${project.name}</h4>
        ${team.map(member => `
            <div class="assign-member-item">
                <label>
                    <input type="checkbox" value="${member.id}" ${project.assigned_members && project.assigned_members.includes(member.id) ? 'checked' : ''}>
                    ${member.name} (${this.getRoleText(member.role)}) - Эффективность: ${member.efficiency}%
                </label>
            </div>
        `).join('')}
        <div class="form-actions">
            <button class="btn btn-primary" id="save-assignments" data-project="${projectId}">Сохранить</button>
        </div>
    `;

    document.getElementById('save-assignments').addEventListener('click', async () => {
        const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
        const assignedMembers = Array.from(checkboxes).map(cb => parseInt(cb.value));
        
        try {
            await DataManager.updateProject(projectId, { assigned_members: assignedMembers });
            this.updateDashboard();
            this.renderProjects();
            document.getElementById('assign-modal').style.display = 'none';
            this.showMessage('Команда назначена на проект!', 'success');
        } catch (error) {
            console.error('Ошибка при назначении команды:', error);
            this.showMessage('Ошибка при назначении команды', 'error');
        }
    });

    this.showModal('assign-modal');
},

    async completeProject(projectId) {
        const project = DataManager.getProjects().find(p => p.id === projectId);
        if (!project) return;

        // Рассчитываем доход в зависимости от сложности
        let incomeMultiplier = 1;
        switch(project.difficulty) {
            case 'easy': incomeMultiplier = 1.05; break;
            case 'medium': incomeMultiplier = 1.1; break;
            case 'hard': incomeMultiplier = 1.2; break;
        }

        // Бонус от навыка negotiation
        const user = DataManager.getUser();
        const negotiationBonus = 1 + (user.skills.negotiation * 0.02);
        incomeMultiplier *= negotiationBonus;

        const income = Math.floor(project.budget * incomeMultiplier);
        
        // Обновляем бюджет и общий доход от проектов
        const gameData = DataManager.getGameData();
        gameData.budget += income;
        gameData.totalProjectIncome = (gameData.totalProjectIncome || 0) + income;
        await DataManager.updateGameData(gameData);

        // Отмечаем проект как завершенный
        await DataManager.updateProject(projectId, { 
            status: 'completed', 
            progress: 100,
            displayProgress: 100,
            completed_at: new Date().toISOString()
        });

        // Добавляем уведомление
        await DataManager.addNotification({
            title: 'Проект завершен',
            message: `Проект "${project.name}" завершен. Доход: ${income.toLocaleString()} ₽`,
            type: 'success'
        });

        // Обновляем интерфейс
        this.updateDashboard();
        this.renderProjects();
        this.updateNotifications();
        this.updateAnalytics();
        this.showMessage(`Проект завершен! Доход: ${income.toLocaleString()} ₽`, 'success');
    },

    async deleteProject(projectId) {
        if (confirm('Вы уверены, что хотите удалить проект?')) {
            await DataManager.deleteProject(projectId);
            this.updateDashboard();
            this.renderProjects();
            this.updateAnalytics();
            this.showMessage('Проект удален!', 'success');
        }
    },

    async trainMember(memberId) {
        const member = DataManager.getTeam().find(m => m.id === memberId);
        if (!member) return;

        const cost = 10000; // Стоимость обучения

        // Проверяем бюджет
        const gameData = DataManager.getGameData();
        if (gameData.budget < cost) {
            alert('Недостаточно средств для обучения!');
            return;
        }

        try {
            // Вычитаем стоимость обучения
            gameData.budget -= cost;
            await DataManager.updateGameData(gameData);

            // Повышаем эффективность
            const newEfficiency = Math.min(member.efficiency + 10, 150);
            await DataManager.updateTeamMember(memberId, { efficiency: newEfficiency });

            // Добавляем уведомление
            await DataManager.addNotification({
                title: 'Обучение сотрудника',
                message: `${member.name} прошел обучение. Эффективность: +10%`,
                type: 'success'
            });

            // Обновляем интерфейс
            this.updateDashboard();
            this.renderTeam();
            this.updateNotifications();
            this.updateAnalytics();
            this.showMessage('Сотрудник обучен! Эффективность +10%', 'success');
        } catch (error) {
            console.error('Ошибка при обучении сотрудника:', error);
            this.showMessage('Ошибка при обучении сотрудника', 'error');
        }
    },

    async motivateMember(memberId) {
        const member = DataManager.getTeam().find(m => m.id === memberId);
        if (!member) return;

        const cost = 5000; // Стоимость мотивации

        // Проверяем бюджет
        const gameData = DataManager.getGameData();
        if (gameData.budget < cost) {
            alert('Недостаточно средств для мотивации!');
            return;
        }

        try {
            // Вычитаем стоимость мотивации
            gameData.budget -= cost;
            await DataManager.updateGameData(gameData);

            // Повышаем мотивацию
            const newMotivation = Math.min(member.motivation + 15, 100);
            await DataManager.updateTeamMember(memberId, { motivation: newMotivation });

            // Добавляем уведомление
            await DataManager.addNotification({
                title: 'Мотивация сотрудника',
                message: `Мотивация ${member.name} повышена на 15%`,
                type: 'success'
            });

            // Обновляем интерфейс
            this.updateDashboard();
            this.renderTeam();
            this.updateNotifications();
            this.updateAnalytics();
            this.showMessage('Мотивация сотрудника повышена!', 'success');
        } catch (error) {
            console.error('Ошибка при мотивации сотрудника:', error);
            this.showMessage('Ошибка при мотивации сотрудника', 'error');
        }
    },

    async fireMember(memberId) {
        const member = DataManager.getTeam().find(m => m.id === memberId);
        if (!member) return;

        if (confirm(`Вы уверены, что хотите уволить ${member.name}?`)) {
            try {
                await DataManager.deleteTeamMember(memberId);

                // Добавляем уведомление
                await DataManager.addNotification({
                    title: 'Увольнение',
                    message: `${member.name} уволен из команды`,
                    type: 'warning'
                });

                // Обновляем интерфейс
                this.updateDashboard();
                this.renderTeam();
                this.updateNotifications();
                this.updateAnalytics();
                this.showMessage('Сотрудник уволен!', 'success');
            } catch (error) {
                console.error('Ошибка при увольнении сотрудника:', error);
                this.showMessage('Ошибка при увольнении сотрудника', 'error');
            }
        }
    },

    async showUpgradeSkills() {
        const user = DataManager.getUser();
        const gameData = DataManager.getGameData();
        
        const upgradeCost = user.level * 5000;
        
        if (gameData.budget < upgradeCost) {
            alert(`Недостаточно средств для обучения! Необходимо: ${upgradeCost.toLocaleString()} ₽`);
            return;
        }

        if (confirm(`Повысить уровень менеджера за ${upgradeCost.toLocaleString()} ₽?\n\nТекущий уровень: ${user.level}\nСледующий уровень: ${user.level + 1}\n\nБонусы:\n- Лидерство: +${user.skills.leadership} → +${user.skills.leadership + 1}\n- Менеджмент: +${user.skills.management} → +${user.skills.management + 1}\n- Переговоры: +${user.skills.negotiation} → +${user.skills.negotiation + 1}`)) {
            
            try {
                // Списываем стоимость обучения
                gameData.budget -= upgradeCost;
                await DataManager.updateGameData(gameData);
                
                // Повышаем уровень и навыки
                user.level += 1;
                user.skills.leadership += 1;
                user.skills.management += 1;
                user.skills.negotiation += 1;
                await DataManager.updateUser(user);
                
                await DataManager.addNotification({
                    title: 'Повышение уровня!',
                    message: `Уровень менеджера повышен до ${user.level}`,
                    type: 'success'
                });

                this.updateDashboard();
                this.updateNotifications();
                this.updateAnalytics();
                this.showMessage(`Уровень повышен до ${user.level}!`, 'success');
            } catch (error) {
                console.error('Ошибка при повышении уровня:', error);
                this.showMessage('Ошибка при повышении уровня', 'error');
            }
        }
    },

    updateNotifications() {
        const unreadCount = DataManager.getUnreadNotifications().length;
        const badge = document.querySelector('.notification-count');
        
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount;
                badge.classList.add('show');
            } else {
                badge.classList.remove('show');
            }
        }

        // Обновляем список уведомлений
        const notifications = DataManager.getNotifications();
        const container = document.getElementById('notifications-list');
        
        if (container) {
            if (notifications.length > 0) {
                container.innerHTML = notifications.slice(0, 10).map(notification => `
                    <div class="notification-item ${notification.type}">
                        <h4>${notification.title}</h4>
                        <p>${notification.message}</p>
                        <small>${new Date(notification.timestamp).toLocaleString()}</small>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p>Нет уведомлений</p>';
            }
        }
    },

    showMessage(message, type) {
        // Удаляем предыдущие сообщения
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Создаем элемент сообщения
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;

        // Добавляем в тело документа
        document.body.appendChild(messageEl);

        // Удаляем через 3 секунды
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    },

    // Вспомогательные методы
    getStatusText(status) {
        switch(status) {
            case 'active': return 'Активный';
            case 'completed': return 'Завершен';
            case 'failed': return 'Провален';
            default: return status;
        }
    },

    getRoleText(role) {
        switch(role) {
            case 'developer': return 'Разработчик';
            case 'designer': return 'Дизайнер';
            case 'analyst': return 'Аналитик';
            case 'manager': return 'Менеджер';
            default: return role;
        }
    },

    getSkillText(skill) {
        switch(skill) {
            case 'junior': return 'Junior';
            case 'middle': return 'Middle';
            case 'senior': return 'Senior';
            default: return skill;
        }
    },

    getInvestmentTypeText(type) {
        switch(type) {
            case 'stocks': return 'Акции';
            case 'real_estate': return 'Недвижимость';
            case 'crypto': return 'Криптовалюты';
            default: return type;
        }
    },

    getReturnRate(type) {
        switch(type) {
            case 'stocks': return 10;
            case 'real_estate': return 5;
            case 'crypto': return 20;
            default: return 5;
        }
    },

    async resetGame() {
        if (confirm('Вы уверены, что хотите сбросить всю игру? Все данные будут удалены без возможности восстановления.')) {
            try {
                const success = await DataManager.resetProgress();
                if (success) {
                    location.reload();
                } else {
                    this.showMessage('Ошибка при сбросе игры', 'error');
                }
            } catch (error) {
                console.error('Ошибка при сбросе игры:', error);
                this.showMessage('Ошибка при сбросе игры', 'error');
            }
        }
    }
};

// Инициализация игры при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    await GameManager.init();
});