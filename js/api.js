/**
 * API调用模块
 * 负责与AI图像生成API的交互
 */

class ImageGenerationAPI {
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
        
        this.config = window.configManager.getApiConfig();
        console.log('API模块初始化完成');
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

            // 检查API密钥
            if (!this.config.openai.apiKey) {
                throw new Error('请先设置OpenAI API密钥');
            }

            // 选择API提供商
            if (this.config.openai.enabled) {
                return await this.generateWithOpenAI(params);
            } else if (this.config.stability.enabled) {
                return await this.generateWithStability(params);
            } else {
                throw new Error('没有可用的API提供商');
            }
        } catch (error) {
            console.error('图像生成失败:', error);
            throw error;
        } finally {
            this.isGenerating = false;
        }
    }

    /**
     * 使用OpenAI生成图像
     * @param {Object} params 生成参数
     * @returns {Promise<Array>} 生成的图像数组
     */
    async generateWithOpenAI(params) {
        const { prompt, size, quality, count } = params;
        
        const requestBody = {
            model: this.config.openai.model,
            prompt: prompt,
            n: Math.min(count, this.config.openai.maxTokens),
            size: size,
            quality: quality,
            response_format: "url"
        };

        const response = await fetch(`${this.config.openai.baseUrl}/images/generations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.openai.apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data.data.map(item => ({
            url: item.url,
            prompt: prompt,
            size: size,
            quality: quality,
            model: this.config.openai.model,
            timestamp: new Date().toISOString()
        }));
    }

    /**
     * 使用Stability AI生成图像
     * @param {Object} params 生成参数
     * @returns {Promise<Array>} 生成的图像数组
     */
    async generateWithStability(params) {
        const { prompt, size, quality, count } = params;
        
        // 解析尺寸
        const [width, height] = size.split('x').map(Number);
        
        const requestBody = {
            text_prompts: [
                {
                    text: prompt,
                    weight: 1
                }
            ],
            cfg_scale: 7,
            height: height,
            width: width,
            samples: Math.min(count, 4),
            steps: quality === 'hd' ? 50 : 30,
            style_preset: "photographic"
        };

        const response = await fetch(`${this.config.stability.baseUrl}/generation/${this.config.stability.model}/text-to-image`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.stability.apiKey}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data.artifacts.map(item => ({
            url: `data:image/png;base64,${item.base64}`,
            prompt: prompt,
            size: size,
            quality: quality,
            model: this.config.stability.model,
            timestamp: new Date().toISOString()
        }));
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

        const validSizes = ['256x256', '512x512', '1024x1024', '1792x1024', '1024x1792'];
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
     * 模拟生成过程（用于演示）
     * @param {Object} params 生成参数
     * @param {Function} progressCallback 进度回调
     * @returns {Promise<Array>} 生成的图像数组
     */
    async generateMockImages(params, progressCallback) {
        const { prompt, size, quality, count } = params;
        
        // 模拟生成进度
        const steps = ['分析提示词', '生成草图', '优化细节', '完成渲染'];
        let currentStep = 0;
        
        const progressInterval = setInterval(() => {
            if (currentStep < steps.length) {
                const progress = ((currentStep + 1) / steps.length) * 100;
                progressCallback(progress, steps[currentStep]);
                currentStep++;
            } else {
                clearInterval(progressInterval);
            }
        }, 1000);

        // 模拟生成时间
        await new Promise(resolve => setTimeout(resolve, 4000));

        // 生成模拟图像URL
        const mockImages = [];
        for (let i = 0; i < count; i++) {
            mockImages.push({
                url: `https://picsum.photos/${size.replace('x', '/')}?random=${Date.now() + i}`,
                prompt: prompt,
                size: size,
                quality: quality,
                model: 'mock-model',
                timestamp: new Date().toISOString()
            });
        }

        return mockImages;
    }

    /**
     * 获取生成历史
     * @returns {Array} 历史记录
     */
    getGenerationHistory() {
        try {
            const history = Utils.storage.get('generationHistory', []);
            return history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        } catch (error) {
            console.error('获取历史记录失败:', error);
            return [];
        }
    }

    /**
     * 保存生成记录
     * @param {Array} images 生成的图像
     */
    saveGenerationHistory(images) {
        try {
            const history = this.getGenerationHistory();
            const maxItems = window.configManager.get('maxHistoryItems', 100);
            
            // 添加新记录
            history.unshift(...images);
            
            // 限制历史记录数量
            if (history.length > maxItems) {
                history.splice(maxItems);
            }
            
            Utils.storage.set('generationHistory', history);
        } catch (error) {
            console.error('保存历史记录失败:', error);
        }
    }

    /**
     * 删除历史记录
     * @param {string} imageId 图像ID
     */
    deleteHistoryItem(imageId) {
        try {
            const history = this.getGenerationHistory();
            const filteredHistory = history.filter(item => item.id !== imageId);
            Utils.storage.set('generationHistory', filteredHistory);
        } catch (error) {
            console.error('删除历史记录失败:', error);
        }
    }

    /**
     * 清空历史记录
     */
    clearHistory() {
        try {
            Utils.storage.remove('generationHistory');
        } catch (error) {
            console.error('清空历史记录失败:', error);
        }
    }

    /**
     * 获取提示词模板
     * @returns {Array} 模板列表
     */
    getPromptTemplates() {
        return [
            {
                id: 'landscape',
                name: '风景摄影',
                prompt: '美丽的自然风景，高清摄影，4K分辨率，专业摄影',
                category: 'landscape',
                tags: ['风景', '自然', '摄影']
            },
            {
                id: 'portrait',
                name: '人像摄影',
                prompt: '专业人像摄影，自然光线，高清画质，艺术风格',
                category: 'portrait',
                tags: ['人像', '摄影', '艺术']
            },
            {
                id: 'abstract',
                name: '抽象艺术',
                prompt: '现代抽象艺术，几何图形，鲜艳色彩，创意设计',
                category: 'abstract',
                tags: ['抽象', '艺术', '创意']
            },
            {
                id: 'anime',
                name: '动漫风格',
                prompt: '日式动漫风格，可爱角色，精美插画，高质量',
                category: 'anime',
                tags: ['动漫', '插画', '角色']
            },
            {
                id: 'fantasy',
                name: '奇幻世界',
                prompt: '奇幻世界场景，魔法元素，史诗风格，精美细节',
                category: 'fantasy',
                tags: ['奇幻', '魔法', '史诗']
            },
            {
                id: 'cyberpunk',
                name: '赛博朋克',
                prompt: '未来科技城市，霓虹灯光，赛博朋克风格，夜景',
                category: 'cyberpunk',
                tags: ['科技', '未来', '城市']
            },
            {
                id: 'vintage',
                name: '复古风格',
                prompt: '复古怀旧风格，老照片效果，经典设计，怀旧色彩',
                category: 'vintage',
                tags: ['复古', '怀旧', '经典']
            },
            {
                id: 'minimalist',
                name: '极简主义',
                prompt: '极简主义设计，简洁线条，纯净色彩，现代美学',
                category: 'minimalist',
                tags: ['极简', '现代', '简洁']
            }
        ];
    }

    /**
     * 优化提示词
     * @param {string} prompt 原始提示词
     * @returns {string} 优化后的提示词
     */
    optimizePrompt(prompt) {
        // 添加质量提升词汇
        const qualityEnhancers = [
            'high quality',
            'detailed',
            'professional',
            '4K resolution',
            'sharp focus',
            'beautiful lighting'
        ];

        // 添加艺术风格词汇
        const styleEnhancers = [
            'artistic',
            'creative',
            'masterpiece',
            'award winning'
        ];

        let optimizedPrompt = prompt;

        // 检查是否已包含质量词汇
        const hasQualityWords = qualityEnhancers.some(word => 
            prompt.toLowerCase().includes(word)
        );

        if (!hasQualityWords) {
            optimizedPrompt += ', high quality, detailed';
        }

        // 检查是否已包含风格词汇
        const hasStyleWords = styleEnhancers.some(word => 
            prompt.toLowerCase().includes(word)
        );

        if (!hasStyleWords) {
            optimizedPrompt += ', artistic';
        }

        return optimizedPrompt;
    }

    /**
     * 获取API状态
     * @returns {Object} API状态信息
     */
    getAPIStatus() {
        return {
            isGenerating: this.isGenerating,
            openaiEnabled: this.config.openai.enabled,
            stabilityEnabled: this.config.stability.enabled,
            hasApiKey: !!this.config.openai.apiKey
        };
    }

    /**
     * 测试API连接
     * @returns {Promise<boolean>} 连接是否成功
     */
    async testAPIConnection() {
        try {
            if (!this.config.openai.apiKey) {
                throw new Error('未设置API密钥');
            }

            const response = await fetch(`${this.config.openai.baseUrl}/models`, {
                headers: {
                    'Authorization': `Bearer ${this.config.openai.apiKey}`
                }
            });

            return response.ok;
        } catch (error) {
            console.error('API连接测试失败:', error);
            return false;
        }
    }

    /**
     * 获取API使用统计
     * @returns {Object} 使用统计
     */
    getAPIUsageStats() {
        try {
            const stats = Utils.storage.get('apiUsageStats', {
                totalGenerations: 0,
                totalImages: 0,
                lastUsed: null,
                monthlyUsage: {}
            });

            return stats;
        } catch (error) {
            console.error('获取API使用统计失败:', error);
            return {
                totalGenerations: 0,
                totalImages: 0,
                lastUsed: null,
                monthlyUsage: {}
            };
        }
    }

    /**
     * 更新API使用统计
     * @param {number} imageCount 生成的图像数量
     */
    updateAPIUsageStats(imageCount) {
        try {
            const stats = this.getAPIUsageStats();
            const now = new Date();
            const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

            stats.totalGenerations++;
            stats.totalImages += imageCount;
            stats.lastUsed = now.toISOString();

            if (!stats.monthlyUsage[monthKey]) {
                stats.monthlyUsage[monthKey] = {
                    generations: 0,
                    images: 0
                };
            }

            stats.monthlyUsage[monthKey].generations++;
            stats.monthlyUsage[monthKey].images += imageCount;

            Utils.storage.set('apiUsageStats', stats);
        } catch (error) {
            console.error('更新API使用统计失败:', error);
        }
    }
}

// 创建全局API实例
const imageGenerationAPI = new ImageGenerationAPI();

// 导出API类
window.ImageGenerationAPI = ImageGenerationAPI;
window.imageGenerationAPI = imageGenerationAPI; 