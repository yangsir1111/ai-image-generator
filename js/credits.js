/**
 * 积分系统管理模块
 * 负责用户积分余额管理、扣点规则、消费记录等功能
 */

class CreditsManager {
    constructor() {
        this.credits = 0;
        this.transactions = [];
        this.costRules = this.getCostRules();
        this.init();
    }

    /**
     * 初始化积分系统
     */
    init() {
        this.loadCredits();
        this.loadTransactions();
        this.checkFirstTimeUser();
        this.updateCreditsDisplay();
        console.log('积分系统初始化完成');
    }

    /**
     * 获取扣点规则
     */
    getCostRules() {
        return {
            // 图像生成扣点
            generation: {
                standard: 1,    // 标准质量
                hd: 2,          // 高质量
                vector: 1       // 矢量导出额外扣点
            },
            // 图像编辑扣点
            editing: {
                background_removal: 1,  // 背景移除
                upscale: 2,             // 图像放大
                mockup: 3               // Mockup生成
            },
            // 批量生成折扣
            batch_discount: {
                2: 0.9,  // 2张9折
                3: 0.8,  // 3张8折
                4: 0.7   // 4张7折
            }
        };
    }

    /**
     * 加载用户积分
     */
    loadCredits() {
        try {
            const savedCredits = localStorage.getItem('userCredits');
            this.credits = savedCredits ? parseInt(savedCredits) : 0;
        } catch (error) {
            console.error('加载积分失败:', error);
            this.credits = 0;
        }
    }

    /**
     * 保存用户积分
     */
    saveCredits() {
        try {
            localStorage.setItem('userCredits', this.credits.toString());
        } catch (error) {
            console.error('保存积分失败:', error);
        }
    }

    /**
     * 加载交易记录
     */
    loadTransactions() {
        try {
            const savedTransactions = localStorage.getItem('creditTransactions');
            this.transactions = savedTransactions ? JSON.parse(savedTransactions) : [];
        } catch (error) {
            console.error('加载交易记录失败:', error);
            this.transactions = [];
        }
    }

    /**
     * 保存交易记录
     */
    saveTransactions() {
        try {
            localStorage.setItem('creditTransactions', JSON.stringify(this.transactions));
        } catch (error) {
            console.error('保存交易记录失败:', error);
        }
    }

    /**
     * 检查新用户并赠送积分
     */
    checkFirstTimeUser() {
        const isFirstTime = localStorage.getItem('isFirstTimeUser');
        if (!isFirstTime) {
            this.addCredits(10, '新用户注册奖励', 'bonus');
            localStorage.setItem('isFirstTimeUser', 'false');
        }
    }

    /**
     * 添加积分
     */
    addCredits(amount, description, type = 'purchase') {
        if (amount <= 0) return false;
        
        this.credits += amount;
        this.saveCredits();
        
        // 记录交易
        this.recordTransaction(amount, description, type, 'credit');
        
        // 更新显示
        this.updateCreditsDisplay();
        
        // 显示通知
        this.showNotification(`获得 ${amount} 积分`, 'success');
        
        return true;
    }

    /**
     * 扣除积分
     */
    deductCredits(amount, description, type = 'consumption') {
        if (amount <= 0) return false;
        
        if (this.credits < amount) {
            this.showInsufficientCreditsModal();
            return false;
        }
        
        this.credits -= amount;
        this.saveCredits();
        
        // 记录交易
        this.recordTransaction(amount, description, type, 'debit');
        
        // 更新显示
        this.updateCreditsDisplay();
        
        return true;
    }

    /**
     * 记录交易
     */
    recordTransaction(amount, description, type, direction) {
        const transaction = {
            id: Date.now().toString(),
            amount: direction === 'credit' ? amount : -amount,
            description: description,
            type: type,
            direction: direction,
            timestamp: new Date().toISOString(),
            balance: this.credits
        };
        
        this.transactions.unshift(transaction);
        
        // 只保留最近100条记录
        if (this.transactions.length > 100) {
            this.transactions = this.transactions.slice(0, 100);
        }
        
        this.saveTransactions();
    }

    /**
     * 计算图像生成费用
     */
    calculateGenerationCost(count, quality, includeVector = false) {
        let baseCost = this.costRules.generation[quality] || this.costRules.generation.standard;
        let totalCost = baseCost * count;
        
        // 应用批量折扣
        if (count > 1 && this.costRules.batch_discount[count]) {
            totalCost = Math.ceil(totalCost * this.costRules.batch_discount[count]);
        }
        
        // 矢量导出额外费用
        if (includeVector) {
            totalCost += this.costRules.generation.vector * count;
        }
        
        return totalCost;
    }

    /**
     * 计算图像编辑费用
     */
    calculateEditingCost(operation) {
        return this.costRules.editing[operation] || 0;
    }

    /**
     * 检查积分是否足够
     */
    hasEnoughCredits(amount) {
        return this.credits >= amount;
    }

    /**
     * 获取积分余额
     */
    getCredits() {
        return this.credits;
    }

    /**
     * 获取交易记录
     */
    getTransactions(limit = 20) {
        return this.transactions.slice(0, limit);
    }

    /**
     * 获取积分统计
     */
    getCreditsStats() {
        const now = new Date();
        const thisMonth = now.getMonth();
        const thisYear = now.getFullYear();
        
        let monthlySpent = 0;
        let monthlyEarned = 0;
        let totalSpent = 0;
        let totalEarned = 0;
        
        this.transactions.forEach(transaction => {
            const transactionDate = new Date(transaction.timestamp);
            const isThisMonth = transactionDate.getMonth() === thisMonth && 
                               transactionDate.getFullYear() === thisYear;
            
            if (transaction.direction === 'debit') {
                totalSpent += Math.abs(transaction.amount);
                if (isThisMonth) monthlySpent += Math.abs(transaction.amount);
            } else {
                totalEarned += transaction.amount;
                if (isThisMonth) monthlyEarned += transaction.amount;
            }
        });
        
        return {
            current: this.credits,
            monthlySpent,
            monthlyEarned,
            totalSpent,
            totalEarned,
            totalTransactions: this.transactions.length
        };
    }

    /**
     * 更新积分显示
     */
    updateCreditsDisplay() {
        const creditsElements = document.querySelectorAll('.credits-display');
        creditsElements.forEach(element => {
            element.textContent = this.credits.toLocaleString();
        });
        
        // 更新导航栏积分显示
        const navbarCredits = document.getElementById('navbarCredits');
        if (navbarCredits) {
            navbarCredits.textContent = this.credits.toLocaleString();
        }
    }

    /**
     * 显示积分不足模态框
     */
    showInsufficientCreditsModal() {
        const modal = new bootstrap.Modal(document.getElementById('insufficientCreditsModal'));
        modal.show();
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
     * 每日签到
     */
    dailyCheckIn() {
        const today = new Date().toDateString();
        const lastCheckIn = localStorage.getItem('lastCheckIn');
        
        if (lastCheckIn === today) {
            this.showNotification('今日已签到，明天再来吧！', 'warning');
            return false;
        }
        
        this.addCredits(1, '每日签到奖励', 'checkin');
        localStorage.setItem('lastCheckIn', today);
        
        this.showNotification('签到成功！获得1积分', 'success');
        return true;
    }

    /**
     * 分享作品获得积分
     */
    shareWork() {
        this.addCredits(2, '分享作品奖励', 'share');
        this.showNotification('分享成功！获得2积分', 'success');
    }

    /**
     * 邀请好友获得积分
     */
    inviteFriend() {
        this.addCredits(5, '邀请好友奖励', 'invite');
        this.showNotification('邀请成功！获得5积分', 'success');
    }

    /**
     * 重置积分系统（仅用于测试）
     */
    resetCredits() {
        this.credits = 0;
        this.transactions = [];
        this.saveCredits();
        this.saveTransactions();
        this.updateCreditsDisplay();
        localStorage.removeItem('isFirstTimeUser');
        localStorage.removeItem('lastCheckIn');
    }

    /**
     * 导出积分数据
     */
    exportCreditsData() {
        const data = {
            credits: this.credits,
            transactions: this.transactions,
            stats: this.getCreditsStats(),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `credits_data_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// 创建全局积分管理器实例
const creditsManager = new CreditsManager(); 