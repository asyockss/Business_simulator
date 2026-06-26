const Charts = {
charts: {}, // Храним ссылки на графики

    init() {
        this.destroyCharts(); // Уничтожаем старые графики
        this.renderProjectsChart();
        this.renderBudgetChart();
        this.renderTeamChart();
        this.updateStats();
        
        const exportPdfBtn = document.getElementById('export-pdf');
        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => {
                this.generatePDFReport();
            });
        }
    },

    destroyCharts() {
        // Уничтожаем все существующие графики
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });
        this.charts = {};
    },

    renderProjectsChart() {
        const ctx = document.getElementById('projects-chart');
        if (!ctx) return;
        
        const projects = DataManager.getProjects();
        
        const active = projects.filter(p => p.status === 'active').length;
        const completed = projects.filter(p => p.status === 'completed').length;
        const failed = projects.filter(p => p.status === 'failed').length;

        // Уничтожаем старый график если существует
        if (this.charts.projects) {
            this.charts.projects.destroy();
        }

        this.charts.projects = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Активные', 'Завершенные', 'Проваленные'],
                datasets: [{
                    data: [active, completed, failed],
                    backgroundColor: ['#4361ee', '#4cc9f0', '#f72585']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    renderBudgetChart() {
        const ctx = document.getElementById('budget-chart');
        if (!ctx) return;
        
        const projects = DataManager.getProjects();
        const investments = DataManager.getInvestments();
        const gameData = DataManager.getGameData();
        
        const projectCosts = projects.reduce((sum, p) => sum + p.budget, 0);
        const investmentCosts = investments.reduce((sum, i) => sum + i.amount, 0);
        const teamCosts = DataManager.getTeam().reduce((sum, m) => sum + m.salary, 0);
        const remaining = gameData.budget;

        if (this.charts.budget) {
            this.charts.budget.destroy();
        }

        this.charts.budget = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Проекты', 'Инвестиции', 'Команда', 'Остаток'],
                datasets: [{
                    data: [projectCosts, investmentCosts, teamCosts, remaining],
                    backgroundColor: ['#4361ee', '#4cc9f0', '#f8961e', '#6c757d']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    renderTeamChart() {
        const ctx = document.getElementById('team-chart');
        if (!ctx) return;
        
        const team = DataManager.getTeam();
        
        const roles = {};
        team.forEach(member => {
            roles[member.role] = (roles[member.role] || 0) + 1;
        });

        if (this.charts.team) {
            this.charts.team.destroy();
        }

        this.charts.team = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(roles).map(role => {
                    switch(role) {
                        case 'developer': return 'Разработчики';
                        case 'designer': return 'Дизайнеры';
                        case 'analyst': return 'Аналитики';
                        case 'manager': return 'Менеджеры';
                        default: return role;
                    }
                }),
                datasets: [{
                    label: 'Количество сотрудников',
                    data: Object.values(roles),
                    backgroundColor: '#4361ee'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

generatePDFReport() {
    const projects = DataManager.getProjects();
    const team = DataManager.getTeam();
    const gameData = DataManager.getGameData();
    const investments = DataManager.getInvestments();
    const user = DataManager.getUser();

    // Расчет данных как в аналитике
    const active = projects.filter(p => p.status === 'active').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const failed = projects.filter(p => p.status === 'failed').length;
    
    const projectCosts = projects.reduce((sum, p) => sum + p.budget, 0);
    const investmentCosts = investments.reduce((sum, i) => sum + i.amount, 0);
    const teamCosts = team.reduce((sum, m) => sum + m.salary, 0);
    const remaining = gameData.budget;
    
    const totalProjectIncome = gameData.totalProjectIncome || 0;
    const totalInvestmentIncome = gameData.totalInvestmentIncome || 0;
    const totalIncome = totalProjectIncome + totalInvestmentIncome;

    // Группировка команды по ролям
    const roles = {};
    team.forEach(member => {
        roles[member.role] = (roles[member.role] || 0) + 1;
    });

    let reportText = `ОТЧЕТ ПО БИЗНЕС-СИМУЛЯЦИИ\n`;
    reportText += `Дата генерации: ${new Date().toLocaleDateString('ru-RU')}\n\n`;
    
    reportText += `СТАТИСТИКА ПРОЕКТОВ:\n`;
    reportText += `Успешные: ${completed}\n`;
    reportText += `В процессе: ${active}\n`;
    reportText += `Проваленные: ${failed}\n`;
    reportText += `Доход от проектов: ${totalProjectIncome.toLocaleString()} ₽\n`;
    reportText += `Доход от инвестиций: ${totalInvestmentIncome.toLocaleString()} ₽\n`;
    reportText += `Общий доход: ${totalIncome.toLocaleString()} ₽\n\n`;
    
    reportText += `РАСПРЕДЕЛЕНИЕ БЮДЖЕТА:\n`;
    reportText += `Проекты: ${projectCosts.toLocaleString()} ₽\n`;
    reportText += `Инвестиции: ${investmentCosts.toLocaleString()} ₽\n`;
    reportText += `Команда: ${teamCosts.toLocaleString()} ₽\n`;
    reportText += `Остаток: ${remaining.toLocaleString()} ₽\n\n`;
    
    reportText += `СОСТАВ КОМАНДЫ (${team.length} чел.):\n`;
    Object.entries(roles).forEach(([role, count]) => {
        const roleName = this.getRoleText(role);
        reportText += `- ${roleName}: ${count} чел.\n`;
    });
    reportText += `\n`;
    
    reportText += `НАВЫКИ МЕНЕДЖЕРА:\n`;
    reportText += `Лидерство: ${user.skills.leadership}\n`;
    reportText += `Менеджмент: ${user.skills.management}\n`;
    reportText += `Переговоры: ${user.skills.negotiation}\n\n`;
    
    reportText += `ДЕТАЛИ КОМАНДЫ:\n`;
    team.forEach(member => {
        reportText += `- ${member.name}: ${this.getRoleText(member.role)} (${this.getSkillText(member.skill)})\n`;
    });

    // Создаем и скачиваем текстовый файл
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `business-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    GameManager.showMessage('Отчет сохранен в формате TXT', 'success');
},
calculateTotalIncome() {
    const projects = DataManager.getProjects();
    return projects
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => {
            let multiplier = 1;
            switch(p.difficulty) {
                case 'easy': multiplier = 1.05; break;
                case 'medium': multiplier = 1.1; break;
                case 'hard': multiplier = 1.2; break;
            }
            return sum + Math.floor(p.budget * multiplier);
        }, 0);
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

updateStats() {
    const projects = DataManager.getProjects();
    const user = DataManager.getUser();
    const gameData = DataManager.getGameData();
    
    const successCount = projects.filter(p => p.status === 'completed').length;
    const failedCount = projects.filter(p => p.status === 'failed').length;
    const inProgressCount = projects.filter(p => p.status === 'active').length;
    
    const totalProjectIncome = gameData.totalProjectIncome || 0;
    const totalInvestmentIncome = gameData.totalInvestmentIncome || 0;
    const totalIncome = totalProjectIncome + totalInvestmentIncome;

    const successEl = document.getElementById('success-count');
    const failedEl = document.getElementById('failed-count');
    const inProgressEl = document.getElementById('in-progress-count');
    const incomeEl = document.getElementById('total-income');
    const projectIncomeEl = document.getElementById('project-income');
    const investmentIncomeEl = document.getElementById('investment-income');

    if (successEl) successEl.textContent = successCount;
    if (failedEl) failedEl.textContent = failedCount;
    if (inProgressEl) inProgressEl.textContent = inProgressCount;
    if (incomeEl) incomeEl.textContent = totalIncome.toLocaleString() + ' ₽';
    if (projectIncomeEl) projectIncomeEl.textContent = totalProjectIncome.toLocaleString() + ' ₽';
    if (investmentIncomeEl) investmentIncomeEl.textContent = totalInvestmentIncome.toLocaleString() + ' ₽';

    const leadershipEl = document.getElementById('leadership-skill');
    const managementEl = document.getElementById('management-skill');
    const negotiationEl = document.getElementById('negotiation-skill');
    // const experienceEl = document.getElementById('user-experience');

    if (leadershipEl) leadershipEl.textContent = user.skills.leadership;
    if (managementEl) managementEl.textContent = user.skills.management;
    if (negotiationEl) negotiationEl.textContent = user.skills.negotiation;
    // if (experienceEl) experienceEl.textContent = `${user.experience}/${user.level * 1000}`;
}
};