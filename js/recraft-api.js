/**
 * Recraft API调用模块
 * 专业的AI图像生成和编辑工具
 */

class RecraftAPI {
    constructor() {
        this.config = null;
        this.isGenerating = false;
        this.init();
    }

    /**
     * 初始化API模块
     */
    async init() {
        // 等待配置管理器初始化完成
        await new Promise(resolve => {
            const checkConfig = () => {
                if (window.configManager && window.configManager.config) {
                    resolve();
                } else {
                    setTimeout(checkConfig, 100);
                }
            };
            checkConfig();
        });
        
        this.config = window.configManager.getRecraftConfig();
        console.log('Recraft API模块初始化完成');
    }

    /**
     * 生成图像
     * @param {Object} params 生成参数
     * @returns {Promise<Array>} 生成的图像数组
     */
    async generateImages(params) {
        if (this.isGenerating) {
            throw new Error('正在生成中，请稍候...');
        }

        this.isGenerating = true;

        try {
            // 验证参数
            this.validateParams(params);

            // 检查配置
            if (!this.config.apiKey) {
                throw new Error('请先设置Recraft API密钥');
            }

            // 调用Recraft API
            return await this.callRecraftAPI(params);
        } catch (error) {
            console.error('Recraft图像生成失败:', error);
            throw error;
        } finally {
            this.isGenerating = false;
        }
    }

    /**
     * 调用Recraft API
     * @param {Object} params 生成参数
     * @returns {Promise<Array>} 生成的图像数组
     */
    async callRecraftAPI(params) {
        const { prompt, size, quality, count, style, aspectRatio } = params;
        
        // 构建Recraft提示词
        const recraftPrompt = this.buildRecraftPrompt(prompt, style);
        
        const requestBody = {
            prompt: recraftPrompt,
            aspect_ratio: aspectRatio || this.getAspectRatio(size),
            quality: quality === 'hd' ? 'high' : 'standard',
            count: Math.min(count, 4),
            model: this.config.model || 'v3',
            style: style || 'default'
        };

        const response = await fetch(`${this.config.baseUrl}/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`,
                'X-API-Version': '2024-01-01'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        
        // 处理响应数据
        return this.processRecraftResponse(data, prompt, size, quality, style);
    }

    /**
     * 构建Recraft提示词
     * @param {string} prompt 原始提示词
     * @param {string} style 风格
     * @returns {string} Recraft格式的提示词
     */
    buildRecraftPrompt(prompt, style) {
        let recraftPrompt = prompt;
        
        // 根据风格添加特定参数
        if (style) {
            switch (style) {
                case 'logo':
                    recraftPrompt += ' --style logo --vector';
                    break;
                case 'icon':
                    recraftPrompt += ' --style icon --vector';
                    break;
                case '3d':
                    recraftPrompt += ' --style 3d';
                    break;
                case 'neon':
                    recraftPrompt += ' --style neon';
                    break;
                case 'vector':
                    recraftPrompt += ' --style vector';
                    break;
                case 'multicolor':
                    recraftPrompt += ' --style multicolor';
                    break;
                case 'fine-tuned':
                    recraftPrompt += ' --style fine-tuned';
                    break;
                case 'mockup':
                    recraftPrompt += ' --style mockup';
                    break;
            }
        }
        
        return recraftPrompt;
    }

    /**
     * 获取宽高比
     * @param {string} size 尺寸
     * @returns {string} 宽高比
     */
    getAspectRatio(size) {
        const ratios = {
            '1024x1024': '1:1',
            '1024x1536': '2:3',
            '1536x1024': '3:2',
            '1792x1024': '16:9',
            '1024x1792': '9:16',
            '512x512': '1:1'
        };
        return ratios[size] || '1:1';
    }

    /**
     * 处理Recraft响应
     * @param {Object} data 响应数据
     * @param {string} prompt 提示词
     * @param {string} size 尺寸
     * @param {string} quality 质量
     * @param {string} style 风格
     * @returns {Array} 图像数组
     */
    processRecraftResponse(data, prompt, size, quality, style) {
        const images = [];
        
        if (data.images && Array.isArray(data.images)) {
            data.images.forEach((image, index) => {
                images.push({
                    url: image.url,
                    prompt: prompt,
                    size: size,
                    quality: quality,
                    style: style,
                    model: 'recraft-v3',
                    timestamp: new Date().toISOString(),
                    id: image.id || `recraft_${Date.now()}_${index}`,
                    vectorUrl: image.vector_url,
                    metadata: image.metadata
                });
            });
        }
        
        return images;
    }

    /**
     * 验证生成参数
     * @param {Object} params 参数
     */
    validateParams(params) {
        const { prompt, size, quality, count } = params;

        if (!prompt || prompt.trim().length === 0) {
            throw new Error('提示词不能为空');
        }

        if (prompt.length > 1000) {
            throw new Error('提示词长度不能超过1000字符');
        }

        const validSizes = ['512x512', '1024x1024', '1024x1536', '1536x1024', '1792x1024', '1024x1792'];
        if (!validSizes.includes(size)) {
            throw new Error('无效的图像尺寸');
        }

        const validQualities = ['standard', 'hd'];
        if (!validQualities.includes(quality)) {
            throw new Error('无效的图像质量设置');
        }

        if (count < 1 || count > 4) {
            throw new Error('生成数量必须在1-4之间');
        }
    }

    /**
     * 图像编辑功能
     * @param {string} imageUrl 图像URL
     * @param {Object} edits 编辑参数
     * @returns {Promise<Object>} 编辑结果
     */
    async editImage(imageUrl, edits) {
        try {
            const response = await fetch(`${this.config.baseUrl}/edit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    image_url: imageUrl,
                    edits: edits
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('图像编辑失败:', error);
            throw error;
        }
    }

    /**
     * 背景移除
     * @param {string} imageUrl 图像URL
     * @returns {Promise<Object>} 移除结果
     */
    async removeBackground(imageUrl) {
        try {
            const response = await fetch(`${this.config.baseUrl}/remove-background`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    image_url: imageUrl
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('背景移除失败:', error);
            throw error;
        }
    }

    /**
     * 图像放大
     * @param {string} imageUrl 图像URL
     * @param {number} scale 放大倍数
     * @returns {Promise<Object>} 放大结果
     */
    async upscaleImage(imageUrl, scale = 2) {
        try {
            const response = await fetch(`${this.config.baseUrl}/upscale`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    image_url: imageUrl,
                    scale: scale
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('图像放大失败:', error);
            throw error;
        }
    }

    /**
     * 生成Mockup
     * @param {string} imageUrl 图像URL
     * @param {string} mockupType Mockup类型
     * @returns {Promise<Object>} Mockup结果
     */
    async generateMockup(imageUrl, mockupType) {
        try {
            const response = await fetch(`${this.config.baseUrl}/mockup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    image_url: imageUrl,
                    mockup_type: mockupType
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Mockup生成失败:', error);
            throw error;
        }
    }

    /**
     * 获取可用风格列表
     * @returns {Promise<Array>} 风格列表
     */
    async getAvailableStyles() {
        try {
            const response = await fetch(`${this.config.baseUrl}/styles`, {
                headers: {
                    'Authorization': `Bearer ${this.config.apiKey}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('获取风格列表失败:', error);
            return [];
        }
    }

    /**
     * 获取API状态
     * @returns {Object} API状态信息
     */
    getAPIStatus() {
        return {
            isGenerating: this.isGenerating,
            hasApiKey: !!this.config.apiKey,
            model: this.config.model || 'v3'
        };
    }

    /**
     * 测试API连接
     * @returns {Promise<boolean>} 连接是否成功
     */
    async testAPIConnection() {
        try {
            if (!this.config.apiKey) {
                throw new Error('未设置API密钥');
            }

            const response = await fetch(`${this.config.baseUrl}/health`, {
                headers: {
                    'Authorization': `Bearer ${this.config.apiKey}`
                }
            });

            return response.ok;
        } catch (error) {
            console.error('Recraft API连接测试失败:', error);
            return false;
        }
    }
}

// 创建全局Recraft API实例
const recraftAPI = new RecraftAPI();

// 导出API类
window.RecraftAPI = RecraftAPI;
window.recraftAPI = recraftAPI; 