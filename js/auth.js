/**
 * 用户认证系统管理模块
 * 负责用户注册、登录、用户信息管理等功能
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.init();
    }

    /**
     * 初始化认证系统
     */
    init() {
        this.loadCurrentUser();
        this.updateAuthUI();
        console.log('用户认证系统初始化完成');
    }

    /**
     * 加载当前用户信息
     */
    loadCurrentUser() {
        try {
            const userData = localStorage.getItem('currentUser');
            if (userData) {
                this.currentUser = JSON.parse(userData);
                this.isAuthenticated = true;
            }
        } catch (error) {
            console.error('加载用户信息失败:', error);
            this.currentUser = null;
            this.isAuthenticated = false;
        }
    }

    /**
     * 保存用户信息
     */
    saveUser(userData) {
        try {
            localStorage.setItem('currentUser', JSON.stringify(userData));
            this.currentUser = userData;
            this.isAuthenticated = true;
            return true;
        } catch (error) {
            console.error('保存用户信息失败:', error);
            return false;
        }
    }

    /**
     * 用户注册
     */
    async register(userData) {
        try {
            // 验证用户数据
            if (!this.validateUserData(userData)) {
                throw new Error('用户数据验证失败');
            }

            // 检查用户是否已存在
            const existingUsers = this.getAllUsers();
            const userExists = existingUsers.some(user => 
                user.email === userData.email || user.username === userData.username
            );

            if (userExists) {
                throw new Error('用户已存在');
            }

            // 创建新用户
            const newUser = {
                id: this.generateUserId(),
                username: userData.username,
                email: userData.email,
                password: this.hashPassword(userData.password),
                avatar: userData.avatar || this.generateDefaultAvatar(),
                createdAt: new Date().toISOString(),
                lastLoginAt: new Date().toISOString(),
                profile: {
                    displayName: userData.displayName || userData.username,
                    bio: userData.bio || '',
                    website: userData.website || '',
                    location: userData.location || ''
                },
                settings: {
                    theme: 'dark',
                    language: 'zh-CN',
                    notifications: true,
                    autoSave: true
                },
                stats: {
                    totalGenerations: 0,
                    totalDownloads: 0,
                    totalShares: 0,
                    joinDate: new Date().toISOString()
                }
            };

            // 保存用户
            existingUsers.push(newUser);
            localStorage.setItem('users', JSON.stringify(existingUsers));

            // 自动登录
            this.saveUser(newUser);
            this.updateAuthUI();

            // 为新用户赠送积分
            creditsManager.addCredits(10, '新用户注册奖励', 'bonus');

            return newUser;
        } catch (error) {
            console.error('用户注册失败:', error);
            throw error;
        }
    }

    /**
     * 用户登录
     */
    async login(credentials) {
        try {
            const users = this.getAllUsers();
            const user = users.find(u => 
                (u.email === credentials.email || u.username === credentials.email) &&
                u.password === this.hashPassword(credentials.password)
            );

            if (!user) {
                throw new Error('用户名或密码错误');
            }

            // 更新最后登录时间
            user.lastLoginAt = new Date().toISOString();
            this.updateUser(user);

            // 保存当前用户
            this.saveUser(user);
            this.updateAuthUI();

            return user;
        } catch (error) {
            console.error('用户登录失败:', error);
            throw error;
        }
    }

    /**
     * 用户登出
     */
    logout() {
        this.currentUser = null;
        this.isAuthenticated = false;
        localStorage.removeItem('currentUser');
        this.updateAuthUI();
        
        // 显示登出通知
        this.showNotification('已成功登出', 'success');
    }

    /**
     * 更新用户信息
     */
    updateUserProfile(profileData) {
        if (!this.isAuthenticated) {
            throw new Error('用户未登录');
        }

        const updatedUser = { ...this.currentUser };
        updatedUser.profile = { ...updatedUser.profile, ...profileData };
        
        // 更新本地存储
        this.updateUser(updatedUser);
        this.saveUser(updatedUser);
        
        return updatedUser;
    }

    /**
     * 更新用户设置
     */
    updateUserSettings(settings) {
        if (!this.isAuthenticated) {
            throw new Error('用户未登录');
        }

        const updatedUser = { ...this.currentUser };
        updatedUser.settings = { ...updatedUser.settings, ...settings };
        
        // 更新本地存储
        this.updateUser(updatedUser);
        this.saveUser(updatedUser);
        
        return updatedUser;
    }

    /**
     * 更新用户统计
     */
    updateUserStats(stats) {
        if (!this.isAuthenticated) {
            return;
        }

        const updatedUser = { ...this.currentUser };
        updatedUser.stats = { ...updatedUser.stats, ...stats };
        
        this.updateUser(updatedUser);
        this.saveUser(updatedUser);
    }

    /**
     * 获取所有用户
     */
    getAllUsers() {
        try {
            const users = localStorage.getItem('users');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('获取用户列表失败:', error);
            return [];
        }
    }

    /**
     * 更新用户数据
     */
    updateUser(userData) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.id === userData.id);
        
        if (index !== -1) {
            users[index] = userData;
            localStorage.setItem('users', JSON.stringify(users));
        }
    }

    /**
     * 验证用户数据
     */
    validateUserData(userData) {
        if (!userData.username || userData.username.length < 3) {
            throw new Error('用户名至少需要3个字符');
        }
        
        if (!userData.email || !this.isValidEmail(userData.email)) {
            throw new Error('请输入有效的邮箱地址');
        }
        
        if (!userData.password || userData.password.length < 6) {
            throw new Error('密码至少需要6个字符');
        }
        
        return true;
    }

    /**
     * 验证邮箱格式
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * 生成用户ID
     */
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 生成默认头像
     */
    generateDefaultAvatar() {
        const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        return `https://ui-avatars.com/api/?name=U&background=${color.substring(1)}&color=fff&size=128`;
    }

    /**
     * 密码哈希（简单实现）
     */
    hashPassword(password) {
        // 实际项目中应使用更安全的哈希算法
        return btoa(password + '_salt');
    }

    /**
     * 更新认证UI
     */
    updateAuthUI() {
        const authContainer = document.getElementById('authContainer');
        const userMenu = document.getElementById('userMenu');
        
        if (this.isAuthenticated && this.currentUser) {
            // 显示用户菜单
            if (authContainer) {
                authContainer.innerHTML = `
                    <div class="user-menu" id="userMenu">
                        <div class="user-avatar" onclick="authManager.toggleUserMenu()">
                            <img src="${this.currentUser.avatar}" alt="${this.currentUser.profile.displayName}">
                        </div>
                        <div class="user-dropdown" id="userDropdown">
                            <div class="user-info">
                                <h6>${this.currentUser.profile.displayName}</h6>
                                <small class="text-muted">${this.currentUser.email}</small>
                            </div>
                            <div class="dropdown-divider"></div>
                            <a href="#" onclick="authManager.showProfile()">
                                <i class="fas fa-user me-2"></i>个人资料
                            </a>
                            <a href="#" onclick="authManager.showSettings()">
                                <i class="fas fa-cog me-2"></i>设置
                            </a>
                            <a href="#" onclick="authManager.showStats()">
                                <i class="fas fa-chart-bar me-2"></i>统计
                            </a>
                            <div class="dropdown-divider"></div>
                            <a href="#" onclick="authManager.logout()" class="text-danger">
                                <i class="fas fa-sign-out-alt me-2"></i>登出
                            </a>
                        </div>
                    </div>
                `;
            }
        } else {
            // 显示登录/注册按钮
            if (authContainer) {
                authContainer.innerHTML = `
                    <button class="btn btn-outline-light btn-sm me-2" onclick="authManager.showLoginModal()">
                        <i class="fas fa-sign-in-alt me-2"></i>登录
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="authManager.showRegisterModal()">
                        <i class="fas fa-user-plus me-2"></i>注册
                    </button>
                `;
            }
        }
    }

    /**
     * 切换用户菜单
     */
    toggleUserMenu() {
        const dropdown = document.getElementById('userDropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }
    }

    /**
     * 显示登录模态框
     */
    showLoginModal() {
        const modal = new bootstrap.Modal(document.getElementById('loginModal'));
        modal.show();
    }

    /**
     * 显示注册模态框
     */
    showRegisterModal() {
        const modal = new bootstrap.Modal(document.getElementById('registerModal'));
        modal.show();
    }

    /**
     * 显示个人资料
     */
    showProfile() {
        const modal = new bootstrap.Modal(document.getElementById('profileModal'));
        this.loadProfileData();
        modal.show();
    }

    /**
     * 显示设置
     */
    showSettings() {
        const modal = new bootstrap.Modal(document.getElementById('settingsModal'));
        modal.show();
    }

    /**
     * 显示统计
     */
    showStats() {
        const modal = new bootstrap.Modal(document.getElementById('statsModal'));
        this.loadStatsData();
        modal.show();
    }

    /**
     * 加载个人资料数据
     */
    loadProfileData() {
        if (!this.currentUser) return;

        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.querySelector('[name="displayName"]').value = this.currentUser.profile.displayName;
            profileForm.querySelector('[name="bio"]').value = this.currentUser.profile.bio;
            profileForm.querySelector('[name="website"]').value = this.currentUser.profile.website;
            profileForm.querySelector('[name="location"]').value = this.currentUser.profile.location;
        }
    }

    /**
     * 加载统计数据
     */
    loadStatsData() {
        if (!this.currentUser) return;

        const statsContainer = document.getElementById('statsContainer');
        if (statsContainer) {
            statsContainer.innerHTML = `
                <div class="row">
                    <div class="col-md-4">
                        <div class="stat-card">
                            <h3>${this.currentUser.stats.totalGenerations}</h3>
                            <p>生成次数</p>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stat-card">
                            <h3>${this.currentUser.stats.totalDownloads}</h3>
                            <p>下载次数</p>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stat-card">
                            <h3>${this.currentUser.stats.totalShares}</h3>
                            <p>分享次数</p>
                        </div>
                    </div>
                </div>
                <div class="mt-4">
                    <p><strong>注册时间:</strong> ${new Date(this.currentUser.stats.joinDate).toLocaleDateString()}</p>
                    <p><strong>最后登录:</strong> ${new Date(this.currentUser.lastLoginAt).toLocaleString()}</p>
                </div>
            `;
        }
    }

    /**
     * 处理登录表单提交
     */
    async handleLogin(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const credentials = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            const user = await this.login(credentials);
            this.showNotification(`欢迎回来，${user.profile.displayName}！`, 'success');
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
            modal.hide();
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    /**
     * 处理注册表单提交
     */
    async handleRegister(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const userData = {
            username: formData.get('username'),
            email: formData.get('email'),
            password: formData.get('password'),
            displayName: formData.get('displayName') || formData.get('username'),
            bio: formData.get('bio') || ''
        };

        try {
            const user = await this.register(userData);
            this.showNotification(`注册成功，欢迎 ${user.profile.displayName}！`, 'success');
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
            modal.hide();
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    /**
     * 处理个人资料更新
     */
    handleProfileUpdate(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const profileData = {
            displayName: formData.get('displayName'),
            bio: formData.get('bio'),
            website: formData.get('website'),
            location: formData.get('location')
        };

        try {
            this.updateUserProfile(profileData);
            this.showNotification('个人资料更新成功', 'success');
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('profileModal'));
            modal.hide();
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    /**
     * 显示通知
     */
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }

    /**
     * 获取当前用户
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * 检查是否已登录
     */
    isLoggedIn() {
        return this.isAuthenticated;
    }
}

// 创建全局认证管理器实例
const authManager = new AuthManager(); 