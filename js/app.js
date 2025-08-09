/**
 * 主应用逻辑
 * 负责整个应用的用户交互和功能协调
 */

class AIImageGeneratorApp {
    constructor() {
        this.currentImages = [];
        this.isGenerating = false;
        this.currentFilter = 'all';
        this.currentTool = 'generate';
        this.currentStyle = '';
        this.init();
    }

    /**
     * 初始化应用
     */
    async init() {
        try {
            // 等待所有模块初始化完成
            await this.waitForModules();
            
            // 初始化事件监听器
            this.initEventListeners();
            
            // 加载初始数据
            this.loadInitialData();
            
            // 应用用户设置
            this.applyUserSettings();
            
            // 初始化积分系统
            this.initCreditsSystem();
            
            // 初始化画布界面
            this.initCanvasInterface();
            
            console.log('AI文生图应用初始化完成');
        } catch (error) {
            console.error('应用初始化失败:', error);
            Utils.showNotification('应用初始化失败，请刷新页面重试', 'error');
        }
    }

    /**
     * 等待所有模块初始化完成
     */
    async waitForModules() {
        const modules = ['configManager', 'imageGenerationAPI', 'Utils', 'creditsManager', 'paymentManager', 'authManager'];
        
        for (const moduleName of modules) {
            await new Promise(resolve => {
                const checkModule = () => {
                    if (window[moduleName]) {
                        resolve();
                    } else {
                        setTimeout(checkModule, 100);
                    }
                };
                checkModule();
            });
        }
    }

    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        // 表单提交事件
        const generationForm = document.getElementById('generationForm');
        if (generationForm) {
            generationForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        }

        // 提示词输入事件
        const promptInput = document.getElementById('promptInput');
        if (promptInput) {
            promptInput.addEventListener('input', this.handlePromptInput.bind(this));
        }

        // 主题切换事件
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', this.handleThemeToggle.bind(this));
        }

        // 重新生成事件
        const regenerateBtn = document.getElementById('regenerateBtn');
        if (regenerateBtn) {
            regenerateBtn.addEventListener('click', this.handleRegenerate.bind(this));
        }

        // 下载全部事件
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        if (downloadAllBtn) {
            downloadAllBtn.addEventListener('click', this.handleDownloadAll.bind(this));
        }

        // 画廊过滤器事件
        const filterButtons = document.querySelectorAll('[data-filter]');
        filterButtons.forEach(button => {
            button.addEventListener('click', this.handleFilterChange.bind(this));
        });

        // 导航链接事件
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', this.handleNavLinkClick.bind(this));
        });

        // 图片卡片点击事件
        document.addEventListener('click', this.handleImageCardClick.bind(this));

        // 键盘快捷键
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));

        // 积分系统相关事件
        this.initCreditsEventListeners();

        // 画布界面事件
        this.initCanvasEventListeners();
    }

    /**
     * 初始化画布界面事件监听器
     */
    initCanvasEventListeners() {
        // 工具按钮事件
        const toolButtons = document.querySelectorAll('.tool-btn');
        toolButtons.forEach(btn => {
            btn.addEventListener('click', this.handleToolChange.bind(this));
        });

        // 风格按钮事件
        const styleButtons = document.querySelectorAll('.style-btn');
        styleButtons.forEach(btn => {
            btn.addEventListener('click', this.handleStyleChange.bind(this));
        });

        // 点击外部关闭用户菜单
        document.addEventListener('click', (event) => {
            const userMenu = document.querySelector('.user-menu');
            const dropdown = document.getElementById('userDropdown');
            
            if (userMenu && !userMenu.contains(event.target) && dropdown) {
                dropdown.classList.remove('show');
            }
        });
    }

    /**
     * 初始化积分系统事件监听器
     */
    initCreditsEventListeners() {
        // 费用预览更新事件
        const qualitySelect = document.getElementById('qualitySelect');
        const countSelect = document.getElementById('countSelect');
        
        if (qualitySelect) {
            qualitySelect.addEventListener('change', this.updateCostPreview.bind(this));
        }
        
        if (countSelect) {
            countSelect.addEventListener('change', this.updateCostPreview.bind(this));
        }
    }

    /**
     * 初始化画布界面
     */
    initCanvasInterface() {
        // 设置默认工具
        this.setActiveTool('generate');
        
        // 更新费用预览
        this.updateCostPreview();
        
        // 更新积分显示
        creditsManager.updateCreditsDisplay();
    }

    /**
     * 处理工具切换
     */
    handleToolChange(event) {
        const tool = event.currentTarget.dataset.tool;
        this.setActiveTool(tool);
    }

    /**
     * 设置活动工具
     */
    setActiveTool(tool) {
        this.currentTool = tool;
        
        // 更新按钮状态
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-tool="${tool}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // 根据工具切换界面
        this.switchToolInterface(tool);
    }

    /**
     * 切换工具界面
     */
    switchToolInterface(tool) {
        const generationPanel = document.getElementById('generationPanel');
        const resultsPanel = document.getElementById('resultsPanel');
        
        switch (tool) {
            case 'generate':
                if (generationPanel) generationPanel.style.display = 'block';
                if (resultsPanel) resultsPanel.style.display = 'none';
                break;
            case 'edit':
                if (generationPanel) generationPanel.style.display = 'none';
                if (resultsPanel) resultsPanel.style.display = 'block';
                break;
            case 'vector':
                if (generationPanel) generationPanel.style.display = 'none';
                if (resultsPanel) resultsPanel.style.display = 'block';
                break;
        }
    }

    /**
     * 处理风格切换
     */
    handleStyleChange(event) {
        const style = event.currentTarget.dataset.style;
        this.setActiveStyle(style);
    }

    /**
     * 设置活动风格
     */
    setActiveStyle(style) {
        this.currentStyle = style;
        
        // 更新按钮状态
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-style="${style}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // 更新风格选择器
        const styleSelect = document.getElementById('styleSelect');
        if (styleSelect) {
            styleSelect.value = style;
        }
    }

    /**
     * 初始化积分系统
     */
    initCreditsSystem() {
        // 更新费用预览
        this.updateCostPreview();
        
        // 更新积分显示
        creditsManager.updateCreditsDisplay();
    }

    /**
     * 更新费用预览
     */
    updateCostPreview() {
        const qualitySelect = document.getElementById('qualitySelect');
        const countSelect = document.getElementById('countSelect');
        const costPreview = document.getElementById('costPreview');
        
        if (!qualitySelect || !countSelect || !costPreview) return;
        
        const quality = qualitySelect.value;
        const count = parseInt(countSelect.value);
        
        const cost = creditsManager.calculateGenerationCost(count, quality);
        costPreview.textContent = `${cost} 积分`;
        
        // 检查积分是否足够
        if (creditsManager.hasEnoughCredits(cost)) {
            costPreview.style.color = 'var(--success-color)';
        } else {
            costPreview.style.color = 'var(--danger-color)';
        }
    }

    /**
     * 处理表单提交
     */
    async handleFormSubmit(event) {
        event.preventDefault();
        
        // 检查用户是否已登录
        if (!authManager.isLoggedIn()) {
            authManager.showNotification('请先登录后再使用生成功能', 'warning');
            authManager.showLoginModal();
            return;
        }
        
        const formData = new FormData(event.target);
        const prompt = formData.get('prompt') || document.getElementById('promptInput').value;
        const style = formData.get('style') || document.getElementById('styleSelect').value;
        const size = formData.get('size') || document.getElementById('sizeSelect').value;
        const quality = formData.get('quality') || document.getElementById('qualitySelect').value;
        const count = parseInt(formData.get('count') || document.getElementById('countSelect').value);
        
        if (!prompt.trim()) {
            Utils.showNotification('请输入图像描述', 'warning');
            return;
        }
        
        // 检查积分是否足够
        const cost = creditsManager.calculateGenerationCost(count, quality);
        if (!creditsManager.hasEnoughCredits(cost)) {
            creditsManager.showInsufficientCreditsModal();
            return;
        }
        
        // 扣除积分
        const deductionSuccess = creditsManager.deductCredits(
            cost, 
            `生成图像 - ${count}张${quality === 'hd' ? '高质量' : '标准质量'}`, 
            'generation'
        );
        
        if (!deductionSuccess) {
            return;
        }
        
        const params = {
            prompt,
            style,
            size,
            quality,
            count
        };
        
        await this.generateImages(params);
    }

    /**
     * 处理提示词输入
     */
    handlePromptInput(event) {
        const charCount = document.getElementById('charCount');
        if (charCount) {
            charCount.textContent = event.target.value.length;
        }
        
        // 更新费用预览
        this.updateCostPreview();
    }

    /**
     * 处理主题切换
     */
    handleThemeToggle() {
        const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        configManager.updateUserSettings({ theme: newTheme });
        
        // 更新图标
        const icon = document.querySelector('#themeToggle i');
        if (icon) {
            icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    /**
     * 处理重新生成
     */
    async handleRegenerate() {
        if (this.currentImages.length === 0) {
            Utils.showNotification('没有可重新生成的图像', 'warning');
            return;
        }
        
        // 检查积分是否足够
        const cost = creditsManager.calculateGenerationCost(this.currentImages.length, 'standard');
        if (!creditsManager.hasEnoughCredits(cost)) {
            creditsManager.showInsufficientCreditsModal();
            return;
        }
        
        // 扣除积分
        const deductionSuccess = creditsManager.deductCredits(
            cost, 
            `重新生成图像 - ${this.currentImages.length}张`, 
            'regeneration'
        );
        
        if (!deductionSuccess) {
            return;
        }
        
        // 获取上次的参数
        const lastPrompt = this.currentImages[0]?.prompt || '';
        const lastStyle = this.currentImages[0]?.style || '';
        const lastSize = this.currentImages[0]?.size || '1024x1024';
        const lastQuality = this.currentImages[0]?.quality || 'standard';
        const lastCount = this.currentImages.length;
        
        const params = {
            prompt: lastPrompt,
            style: lastStyle,
            size: lastSize,
            quality: lastQuality,
            count: lastCount
        };
        
        await this.generateImages(params);
    }

    /**
     * 处理下载全部
     */
    async handleDownloadAll() {
        if (this.currentImages.length === 0) {
            Utils.showNotification('没有可下载的图像', 'warning');
            return;
        }
        
        // 检查积分是否足够（矢量下载额外费用）
        const vectorCost = creditsManager.calculateGenerationCost(this.currentImages.length, 'standard', true);
        const hasEnoughForVector = creditsManager.hasEnoughCredits(vectorCost);
        
        if (!hasEnoughForVector) {
            Utils.showNotification('积分不足，无法下载矢量版本', 'warning');
            return;
        }
        
        // 扣除矢量下载费用
        creditsManager.deductCredits(
            this.currentImages.length, 
            `矢量下载 - ${this.currentImages.length}张`, 
            'vector_download'
        );
        
        for (let i = 0; i < this.currentImages.length; i++) {
            const image = this.currentImages[i];
            await this.downloadImage(image.url, i + 1, true);
        }
        
        Utils.showNotification(`已下载 ${this.currentImages.length} 张图像`, 'success');
    }

    /**
     * 处理过滤器变化
     */
    handleFilterChange(event) {
        const filter = event.target.dataset.filter;
        this.currentFilter = filter;
        
        // 更新按钮状态
        document.querySelectorAll('[data-filter]').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // 过滤画廊内容
        this.filterGallery(filter);
    }

    /**
     * 处理导航链接点击
     */
    handleNavLinkClick(event) {
        const target = event.target.getAttribute('href');
        if (target && target.startsWith('#')) {
            event.preventDefault();
            
            const element = document.querySelector(target);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
            
            // 更新导航状态
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            event.target.classList.add('active');
        }
    }

    /**
     * 处理图片卡片点击
     */
    handleImageCardClick(event) {
        const imageCard = event.target.closest('.result-item, .gallery-item, .history-item');
        if (imageCard) {
            const imageUrl = imageCard.querySelector('img').src;
            const prompt = imageCard.dataset.prompt || '';
            this.showImageModal(imageUrl, prompt);
        }
    }

    /**
     * 处理键盘快捷键
     */
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + Enter: 生成图像
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            const generateBtn = document.getElementById('generateBtn');
            if (generateBtn && !generateBtn.disabled) {
                generateBtn.click();
            }
        }
        
        // Ctrl/Cmd + D: 下载全部
        if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
            event.preventDefault();
            const downloadAllBtn = document.getElementById('downloadAllBtn');
            if (downloadAllBtn) {
                downloadAllBtn.click();
            }
        }
        
        // Ctrl/Cmd + R: 重新生成
        if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
            event.preventDefault();
            const regenerateBtn = document.getElementById('regenerateBtn');
            if (regenerateBtn) {
                regenerateBtn.click();
            }
        }
    }

    /**
     * 生成图像
     */
    async generateImages(params) {
        if (this.isGenerating) {
            Utils.showNotification('正在生成中，请稍候', 'warning');
            return;
        }
        
        this.isGenerating = true;
        this.updateGenerateButtonState(true);
        this.showResultsPanel();
        
        try {
            // 更新进度
            this.updateProgress(0, '准备生成...');
            
            // 调用API生成图像
            const images = await imageGenerationAPI.generateImages(params);
            
            if (images && images.length > 0) {
                this.currentImages = images;
                this.displayResults(images);
                this.updateProgress(100, '生成完成');
                
                // 保存到历史记录
                this.saveToHistory(images, params);
                
                // 更新用户统计
                if (authManager.isLoggedIn()) {
                    const currentUser = authManager.getCurrentUser();
                    const newStats = {
                        totalGenerations: currentUser.stats.totalGenerations + images.length
                    };
                    authManager.updateUserStats(newStats);
                }
                
                Utils.showNotification(`成功生成 ${images.length} 张图像`, 'success');
            } else {
                throw new Error('生成失败，未返回图像');
            }
        } catch (error) {
            console.error('图像生成失败:', error);
            Utils.showNotification('图像生成失败: ' + error.message, 'error');
            this.updateProgress(0, '生成失败');
        } finally {
            this.isGenerating = false;
            this.updateGenerateButtonState(false);
        }
    }

    /**
     * 显示结果面板
     */
    showResultsPanel() {
        const resultsPanel = document.getElementById('resultsPanel');
        if (resultsPanel) {
            resultsPanel.style.display = 'block';
        }
    }

    /**
     * 更新生成按钮状态
     */
    updateGenerateButtonState(isGenerating) {
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.disabled = isGenerating;
            if (isGenerating) {
                generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>生成中...';
            } else {
                generateBtn.innerHTML = '<i class="fas fa-magic me-2"></i>开始生成';
            }
        }
    }

    /**
     * 更新进度
     */
    updateProgress(progress, step) {
        const progressBar = document.getElementById('generationProgress');
        const progressText = document.getElementById('progressText');
        
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
        
        if (progressText) {
            progressText.textContent = step;
        }
    }

    /**
     * 显示结果
     */
    displayResults(images) {
        const resultsGrid = document.getElementById('resultsGrid');
        if (!resultsGrid) return;
        
        resultsGrid.innerHTML = images.map((image, index) => 
            this.createImageCard(image, index)
        ).join('');
    }

    /**
     * 创建图片卡片
     */
    createImageCard(image, index) {
        return `
            <div class="result-item" data-prompt="${image.prompt || ''}">
                <img src="${image.url}" alt="生成的图像 ${index + 1}" class="result-image" loading="lazy">
                <div class="result-info">
                    <p class="result-prompt">${image.prompt || '无描述'}</p>
                    <div class="result-actions">
                        <button class="btn btn-primary btn-sm" onclick="app.downloadImage('${image.url}', ${index + 1})">
                            <i class="fas fa-download me-1"></i>下载
                        </button>
                        <button class="btn btn-info btn-sm" onclick="app.downloadImage('${image.url}', ${index + 1}, true)">
                            <i class="fas fa-vector-square me-1"></i>矢量
                        </button>
                        <button class="btn btn-outline-primary btn-sm" onclick="app.shareImage('${image.url}', '${image.prompt || ''}')">
                            <i class="fas fa-share me-1"></i>分享
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 下载图像
     */
    async downloadImage(imageUrl, index, isVector = false) {
        try {
            if (isVector) {
                // 检查积分是否足够
                if (!creditsManager.hasEnoughCredits(1)) {
                    creditsManager.showInsufficientCreditsModal();
                    return;
                }
                
                // 扣除积分
                creditsManager.deductCredits(1, `矢量下载 - 图像${index}`, 'vector_download');
            }
            
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `generated_image_${index}${isVector ? '_vector' : ''}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            // 更新用户统计
            if (authManager.isLoggedIn()) {
                const currentUser = authManager.getCurrentUser();
                const newStats = {
                    totalDownloads: currentUser.stats.totalDownloads + 1
                };
                authManager.updateUserStats(newStats);
            }
            
            Utils.showNotification(`图像 ${index} 下载成功`, 'success');
        } catch (error) {
            console.error('下载失败:', error);
            Utils.showNotification('下载失败', 'error');
        }
    }

    /**
     * 分享图像
     */
    async shareImage(imageUrl, prompt) {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'AI生成的图像',
                    text: prompt || '使用Recraft AI生成的图像',
                    url: imageUrl
                });
                
                // 获得分享积分
                creditsManager.shareWork();
                
                // 更新用户统计
                if (authManager.isLoggedIn()) {
                    const currentUser = authManager.getCurrentUser();
                    const newStats = {
                        totalShares: currentUser.stats.totalShares + 1
                    };
                    authManager.updateUserStats(newStats);
                }
            } else {
                // 复制链接到剪贴板
                await navigator.clipboard.writeText(imageUrl);
                Utils.showNotification('图像链接已复制到剪贴板', 'success');
                
                // 获得分享积分
                creditsManager.shareWork();
            }
        } catch (error) {
            console.error('分享失败:', error);
            Utils.showNotification('分享失败', 'error');
        }
    }

    /**
     * 显示图片模态框
     */
    showImageModal(imageUrl, prompt) {
        // 这里可以添加图片详情模态框
        console.log('显示图片详情:', imageUrl, prompt);
    }

    /**
     * 加载初始数据
     */
    loadInitialData() {
        this.loadGallery();
        this.loadTemplates();
    }

    /**
     * 加载画廊
     */
    loadGallery() {
        const galleryGrid = document.getElementById('galleryGrid');
        if (!galleryGrid) return;
        
        // 模拟画廊数据
        const galleryData = [
            { url: 'https://via.placeholder.com/300x300/6366f1/ffffff?text=Logo+Design', prompt: '现代科技公司Logo设计', category: 'logo' },
            { url: 'https://via.placeholder.com/300x300/8b5cf6/ffffff?text=Icon+Design', prompt: '简洁图标设计', category: 'icon' },
            { url: 'https://via.placeholder.com/300x300/06b6d4/ffffff?text=3D+Art', prompt: '3D艺术风格', category: '3d' },
            { url: 'https://via.placeholder.com/300x300/10b981/ffffff?text=Vector+Art', prompt: '矢量艺术设计', category: 'vector' },
            { url: 'https://via.placeholder.com/300x300/f59e0b/ffffff?text=Neon+Style', prompt: '霓虹灯效果', category: 'neon' },
            { url: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=Illustration', prompt: '插画设计', category: 'illustration' }
        ];
        
        galleryGrid.innerHTML = galleryData.map((item, index) => `
            <div class="gallery-item" data-category="${item.category}" data-prompt="${item.prompt}">
                <img src="${item.url}" alt="画廊图像 ${index + 1}" class="gallery-image" loading="lazy">
                <div class="gallery-info">
                    <p class="gallery-prompt">${item.prompt}</p>
                </div>
            </div>
        `).join('');
    }

    /**
     * 加载模板
     */
    loadTemplates() {
        const templatesGrid = document.getElementById('templatesGrid');
        if (!templatesGrid) return;
        
        const templates = [
            {
                title: '科技公司Logo',
                description: '现代简约的科技公司标识设计',
                prompt: '一个现代简约的科技公司logo，蓝色渐变，矢量风格，适合科技和互联网公司使用'
            },
            {
                title: '产品包装设计',
                description: '专业的产品包装和标签设计',
                prompt: '一个高端产品的包装设计，白色背景，金色装饰，现代简约风格，适合奢侈品使用'
            },
            {
                title: '社交媒体横幅',
                description: '吸引眼球的社交媒体营销素材',
                prompt: '一个社交媒体横幅设计，渐变背景，现代字体，适合品牌推广和营销活动'
            },
            {
                title: '3D产品渲染',
                description: '逼真的3D产品展示效果',
                prompt: '一个3D产品渲染图，高质量材质，专业灯光，适合电商和产品展示'
            }
        ];
        
        templatesGrid.innerHTML = templates.map(template => 
            this.createTemplateCard(template)
        ).join('');
    }

    /**
     * 创建模板卡片
     */
    createTemplateCard(template) {
        return `
            <div class="template-card" onclick="app.useTemplate('${template.prompt}')">
                <h4 class="template-title">${template.title}</h4>
                <p class="template-description">${template.description}</p>
                <div class="template-prompt">${template.prompt}</div>
            </div>
        `;
    }

    /**
     * 使用模板
     */
    useTemplate(prompt) {
        const promptInput = document.getElementById('promptInput');
        if (promptInput) {
            promptInput.value = prompt;
            promptInput.dispatchEvent(new Event('input'));
        }
        
        // 滚动到画布区域
        const canvasSection = document.getElementById('canvas');
        if (canvasSection) {
            canvasSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    /**
     * 过滤画廊
     */
    filterGallery(filter) {
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        galleryItems.forEach(item => {
            const category = item.dataset.category;
            if (filter === 'all' || category === filter) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    /**
     * 保存到历史记录
     */
    saveToHistory(images, params) {
        try {
            const history = JSON.parse(localStorage.getItem('generationHistory') || '[]');
            const newItems = images.map(image => ({
                ...image,
                timestamp: new Date().toISOString(),
                params
            }));
            
            history.unshift(...newItems);
            
            // 只保留最近100条记录
            if (history.length > 100) {
                history.splice(100);
            }
            
            localStorage.setItem('generationHistory', JSON.stringify(history));
        } catch (error) {
            console.error('保存历史记录失败:', error);
        }
    }

    /**
     * 应用用户设置
     */
    applyUserSettings() {
        const settings = configManager.getUserSettings();
        
        // 应用主题
        document.body.className = settings.theme === 'light' ? 'light-theme' : 'dark-theme';
        
        // 应用网格列数
        const gridColumns = settings.gridColumns || 3;
        document.documentElement.style.setProperty('--grid-columns', gridColumns);
    }
}

// 创建全局应用实例
const app = new AIImageGeneratorApp(); 