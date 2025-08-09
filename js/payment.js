/**
 * 充值系统管理模块
 * 负责充值套餐、支付流程、订单管理等功能
 */

class PaymentManager {
    constructor() {
        this.packages = this.getPackages();
        this.orders = [];
        this.init();
    }

    /**
     * 初始化充值系统
     */
    init() {
        this.loadOrders();
        console.log('充值系统初始化完成');
    }

    /**
     * 获取充值套餐
     */
    getPackages() {
        return [
            {
                id: 'starter',
                name: '新手包',
                credits: 50,
                price: 9.9,
                originalPrice: 15.0,
                discount: 34,
                popular: false,
                description: '适合新手用户，性价比高',
                features: ['50积分', '标准质量生成', '基础编辑功能']
            },
            {
                id: 'standard',
                name: '标准包',
                credits: 200,
                price: 29.9,
                originalPrice: 60.0,
                discount: 50,
                popular: true,
                description: '最受欢迎的套餐，性价比极高',
                features: ['200积分', '高质量生成', '所有编辑功能', '优先客服']
            },
            {
                id: 'professional',
                name: '专业包',
                credits: 500,
                price: 59.9,
                originalPrice: 150.0,
                discount: 60,
                popular: false,
                description: '适合专业设计师，大量创作',
                features: ['500积分', '最高质量生成', '所有功能', '专属客服', '批量处理']
            },
            {
                id: 'enterprise',
                name: '企业包',
                credits: 1000,
                price: 99.9,
                originalPrice: 300.0,
                discount: 67,
                popular: false,
                description: '企业级套餐，团队协作',
                features: ['1000积分', '最高质量生成', '所有功能', '企业客服', 'API访问', '团队管理']
            }
        ];
    }

    /**
     * 加载订单记录
     */
    loadOrders() {
        try {
            const savedOrders = localStorage.getItem('paymentOrders');
            this.orders = savedOrders ? JSON.parse(savedOrders) : [];
        } catch (error) {
            console.error('加载订单记录失败:', error);
            this.orders = [];
        }
    }

    /**
     * 保存订单记录
     */
    saveOrders() {
        try {
            localStorage.setItem('paymentOrders', JSON.stringify(this.orders));
        } catch (error) {
            console.error('保存订单记录失败:', error);
        }
    }

    /**
     * 创建订单
     */
    createOrder(packageId) {
        const pkg = this.packages.find(p => p.id === packageId);
        if (!pkg) {
            throw new Error('套餐不存在');
        }

        const order = {
            id: this.generateOrderId(),
            packageId: packageId,
            packageName: pkg.name,
            credits: pkg.credits,
            price: pkg.price,
            status: 'pending', // pending, paid, cancelled, failed
            createdAt: new Date().toISOString(),
            paidAt: null,
            paymentMethod: null,
            transactionId: null
        };

        this.orders.unshift(order);
        this.saveOrders();

        return order;
    }

    /**
     * 生成订单ID
     */
    generateOrderId() {
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substr(2, 6);
        return `ORDER_${timestamp}_${random}`.toUpperCase();
    }

    /**
     * 处理支付
     */
    async processPayment(orderId, paymentMethod = 'demo') {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) {
            throw new Error('订单不存在');
        }

        if (order.status !== 'pending') {
            throw new Error('订单状态不正确');
        }

        try {
            // 模拟支付处理
            await this.simulatePayment(order, paymentMethod);
            
            // 更新订单状态
            order.status = 'paid';
            order.paidAt = new Date().toISOString();
            order.paymentMethod = paymentMethod;
            order.transactionId = this.generateTransactionId();
            
            this.saveOrders();
            
            // 添加积分到用户账户
            creditsManager.addCredits(order.credits, `充值 - ${order.packageName}`, 'purchase');
            
            return order;
        } catch (error) {
            order.status = 'failed';
            this.saveOrders();
            throw error;
        }
    }

    /**
     * 模拟支付处理
     */
    async simulatePayment(order, paymentMethod) {
        return new Promise((resolve, reject) => {
            // 模拟网络延迟
            setTimeout(() => {
                // 模拟支付成功率95%
                if (Math.random() > 0.05) {
                    resolve();
                } else {
                    reject(new Error('支付失败，请重试'));
                }
            }, 2000);
        });
    }

    /**
     * 生成交易ID
     */
    generateTransactionId() {
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substr(2, 8);
        return `TXN_${timestamp}_${random}`.toUpperCase();
    }

    /**
     * 获取订单
     */
    getOrder(orderId) {
        return this.orders.find(o => o.id === orderId);
    }

    /**
     * 获取所有订单
     */
    getAllOrders() {
        return this.orders;
    }

    /**
     * 获取用户订单统计
     */
    getOrderStats() {
        const totalOrders = this.orders.length;
        const paidOrders = this.orders.filter(o => o.status === 'paid').length;
        const totalSpent = this.orders
            .filter(o => o.status === 'paid')
            .reduce((sum, o) => sum + o.price, 0);
        const totalCredits = this.orders
            .filter(o => o.status === 'paid')
            .reduce((sum, o) => sum + o.credits, 0);

        return {
            totalOrders,
            paidOrders,
            totalSpent,
            totalCredits,
            successRate: totalOrders > 0 ? (paidOrders / totalOrders * 100).toFixed(1) : 0
        };
    }

    /**
     * 取消订单
     */
    cancelOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) {
            throw new Error('订单不存在');
        }

        if (order.status !== 'pending') {
            throw new Error('只能取消待支付的订单');
        }

        order.status = 'cancelled';
        this.saveOrders();
        return order;
    }

    /**
     * 显示充值模态框
     */
    showRechargeModal() {
        const modal = new bootstrap.Modal(document.getElementById('rechargeModal'));
        this.renderPackages();
        modal.show();
    }

    /**
     * 渲染充值套餐
     */
    renderPackages() {
        const packagesContainer = document.getElementById('packagesContainer');
        if (!packagesContainer) return;

        packagesContainer.innerHTML = this.packages.map(pkg => `
            <div class="col-lg-6 col-md-12 mb-4">
                <div class="package-card ${pkg.popular ? 'popular' : ''}">
                    ${pkg.popular ? '<div class="popular-badge">最受欢迎</div>' : ''}
                    <div class="package-header">
                        <h4>${pkg.name}</h4>
                        <div class="price-section">
                            <span class="current-price">¥${pkg.price}</span>
                            <span class="original-price">¥${pkg.originalPrice}</span>
                            <span class="discount">-${pkg.discount}%</span>
                        </div>
                    </div>
                    <div class="package-credits">
                        <span class="credits-amount">${pkg.credits}</span>
                        <span class="credits-label">积分</span>
                    </div>
                    <p class="package-description">${pkg.description}</p>
                    <ul class="package-features">
                        ${pkg.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                    </ul>
                    <button class="btn btn-primary w-100" onclick="paymentManager.selectPackage('${pkg.id}')">
                        立即购买
                    </button>
                </div>
            </div>
        `).join('');
    }

    /**
     * 选择套餐
     */
    selectPackage(packageId) {
        try {
            const order = this.createOrder(packageId);
            this.showPaymentModal(order);
        } catch (error) {
            creditsManager.showNotification(error.message, 'error');
        }
    }

    /**
     * 显示支付模态框
     */
    showPaymentModal(order) {
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        
        // 更新支付模态框内容
        document.getElementById('paymentOrderId').textContent = order.id;
        document.getElementById('paymentPackageName').textContent = order.packageName;
        document.getElementById('paymentCredits').textContent = order.credits;
        document.getElementById('paymentPrice').textContent = `¥${order.price}`;
        
        paymentModal.show();
    }

    /**
     * 处理支付确认
     */
    async confirmPayment(paymentMethod = 'demo') {
        const orderId = document.getElementById('paymentOrderId').textContent;
        
        try {
            // 显示加载状态
            const confirmBtn = document.getElementById('confirmPaymentBtn');
            const originalText = confirmBtn.innerHTML;
            confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>处理中...';
            confirmBtn.disabled = true;

            // 处理支付
            const order = await this.processPayment(orderId, paymentMethod);
            
            // 关闭支付模态框
            const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
            paymentModal.hide();
            
            // 显示成功消息
            creditsManager.showNotification(`充值成功！获得 ${order.credits} 积分`, 'success');
            
            // 更新积分显示
            creditsManager.updateCreditsDisplay();
            
        } catch (error) {
            creditsManager.showNotification(error.message, 'error');
        } finally {
            // 恢复按钮状态
            const confirmBtn = document.getElementById('confirmPaymentBtn');
            confirmBtn.innerHTML = originalText;
            confirmBtn.disabled = false;
        }
    }

    /**
     * 显示订单历史
     */
    showOrderHistory() {
        const historyModal = new bootstrap.Modal(document.getElementById('orderHistoryModal'));
        this.renderOrderHistory();
        historyModal.show();
    }

    /**
     * 渲染订单历史
     */
    renderOrderHistory() {
        const historyContainer = document.getElementById('orderHistoryContainer');
        if (!historyContainer) return;

        if (this.orders.length === 0) {
            historyContainer.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-receipt fa-3x text-muted mb-3"></i>
                    <p class="text-muted">暂无订单记录</p>
                </div>
            `;
            return;
        }

        historyContainer.innerHTML = this.orders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-info">
                        <h6>${order.packageName}</h6>
                        <small class="text-muted">订单号: ${order.id}</small>
                    </div>
                    <div class="order-status">
                        <span class="badge bg-${this.getStatusColor(order.status)}">${this.getStatusText(order.status)}</span>
                    </div>
                </div>
                <div class="order-details">
                    <div class="row">
                        <div class="col-6">
                            <span class="label">积分:</span>
                            <span class="value">${order.credits}</span>
                        </div>
                        <div class="col-6">
                            <span class="label">金额:</span>
                            <span class="value">¥${order.price}</span>
                        </div>
                    </div>
                    <div class="order-date">
                        <small class="text-muted">创建时间: ${new Date(order.createdAt).toLocaleString()}</small>
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * 获取状态颜色
     */
    getStatusColor(status) {
        const colors = {
            pending: 'warning',
            paid: 'success',
            cancelled: 'secondary',
            failed: 'danger'
        };
        return colors[status] || 'secondary';
    }

    /**
     * 获取状态文本
     */
    getStatusText(status) {
        const texts = {
            pending: '待支付',
            paid: '已支付',
            cancelled: '已取消',
            failed: '支付失败'
        };
        return texts[status] || '未知';
    }

    /**
     * 导出订单数据
     */
    exportOrderData() {
        const data = {
            orders: this.orders,
            stats: this.getOrderStats(),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `order_data_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// 创建全局支付管理器实例
const paymentManager = new PaymentManager(); 