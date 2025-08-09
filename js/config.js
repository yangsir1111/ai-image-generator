/**
 * 配置管理模块
 * 负责管理应用配置和用户设置
 */

class ConfigManager {
    constructor() {
        this.config = {};
        this.userSettings = {};
        this.init();
    }

    /**
     * 初始化配置管理器
     */
    init() {
        this.loadConfig();
        this.loadUserSettings();
        console.log('配置管理器初始化完成');
    }

    /**
     * 加载应用配置
     */
    loadConfig() {
        try {
            // 从环境变量管理器获取配置
            if (typeof envManager !== 'undefined') {
                this.config = {
                    // API 配置
                    recraft: envManager.getApiConfig('recraft'),
                    midjourney: envManager.getApiConfig('midjourney'),
                    openai: envManager.getApiConfig('openai'),
                    stability: envManager.getApiConfig('stability'),
                    
                    // 应用配置
                    app: {
                        name: envManager.get('APP_NAME'),
                        version: envManager.get('APP_VERSION'),
                        environment: envManager.get('NODE_ENV'),
                        debug: envManager.get('DEBUG')
                    },
                    
                    // 安全配置
                    security: {
                        jwtSecret: envManager.get('JWT_SECRET'),
                        sessionSecret: envManager.get('SESSION_SECRET'),
                        encryptionKey: envManager.get('ENCRYPTION_KEY')
                    },
                    
                    // 存储配置
                    storage: {
                        type: envManager.get('STORAGE_TYPE'),
                        prefix: envManager.get('STORAGE_PREFIX')
                    },
                    
                    // 支付配置
                    payment: {
                        wechat: envManager.getPaymentConfig('wechat'),
                        alipay: envManager.getPaymentConfig('alipay'),
                        domain: envManager.get('PAYMENT_DOMAIN')
                    },
                    
                    // 邮件配置
                    email: envManager.getEmailConfig(),
                    
                    // 功能开关
                    features: {
                        registration: envManager.isFeatureEnabled('registration'),
                        login: envManager.isFeatureEnabled('login'),
                        payment: envManager.isFeatureEnabled('payment'),
                        emailVerification: envManager.isFeatureEnabled('emailVerification'),
                        socialLogin: envManager.isFeatureEnabled('socialLogin'),
                        analytics: envManager.isFeatureEnabled('analytics'),
                        creditsSystem: envManager.isFeatureEnabled('creditsSystem'),
                        monitoring: envManager.isFeatureEnabled('monitoring')
                    },
                    
                    // 积分系统配置
                    credits: envManager.getCreditsConfig(),
                    
                    // 开发配置
                    development: {
                        testMode: envManager.get('TEST_MODE'),
                        mockApiResponses: envManager.get('MOCK_API_RESPONSES')
                    }
                };
            } else {
                // 如果环境变量管理器不可用，使用默认配置
                this.config = this.getDefaultConfig();
            }
        } catch (error) {
            console.error('加载配置失败:', error);
            this.config = this.getDefaultConfig();
        }
    }

    /**
     * 获取默认配置
     */
    getDefaultConfig() {
        return {
            recraft: {
                apiKey: '',
                baseUrl: 'https://api.recraft.ai/v1',
                model: 'v3',
                timeout: 60000
            },
            midjourney: {
                apiKey: '',
                baseUrl: 'https://api.midjourney.com/v1',
                timeout: 60000
            },
            openai: {
                apiKey: '',
                baseUrl: 'https://api.openai.com/v1',
                model: 'dall-e-3',
                timeout: 60000
            },
            stability: {
                apiKey: '',
                baseUrl: 'https://api.stability.ai/v1',
                model: 'stable-diffusion-xl-1024-v1-0',
                timeout: 60000
            },
            app: {
                name: 'Recraft AI Design Platform',
                version: '3.0.0',
                environment: 'development',
                debug: true
            },
            security: {
                jwtSecret: 'recraft_ai_jwt_secret_key',
                sessionSecret: 'recraft_ai_session_secret',
                encryptionKey: 'recraft_ai_encryption_key'
            },
            storage: {
                type: 'localStorage',
                prefix: 'recraft_ai_'
            },
            payment: {
                wechat: {},
                alipay: {},
                domain: ''
            },
            email: {
                host: '',
                port: 587,
                user: '',
                password: '',
                from: 'Recraft AI <noreply@recraft-ai.com>'
            },
            features: {
                registration: true,
                login: true,
                payment: true,
                emailVerification: false,
                socialLogin: false,
                analytics: true,
                creditsSystem: true,
                monitoring: true
            },
            credits: {
                enabled: true,
                freeCreditsOnRegister: 10,
                dailyCheckinCredits: 1,
                shareRewardCredits: 2,
                inviteRewardCredits: 5
            },
            development: {
                testMode: false,
                mockApiResponses: false
            }
        };
    }

    /**
     * 加载用户设置
     */
    loadUserSettings() {
        try {
            const savedSettings = localStorage.getItem('userSettings');
            this.userSettings = savedSettings ? JSON.parse(savedSettings) : this.getDefaultUserSettings();
        } catch (error) {
            console.error('加载用户设置失败:', error);
            this.userSettings = this.getDefaultUserSettings();
        }
    }

    /**
     * 获取默认用户设置
     */
    getDefaultUserSettings() {
        return {
            theme: 'dark',
            language: 'zh-CN',
            gridColumns: 3,
            autoSave: true,
            notifications: true,
            apiKey: '',
            defaultProvider: 'recraft',
            defaultQuality: 'standard',
            defaultCount: 1,
            defaultSize: '1024x1024',
            defaultStyle: ''
        };
    }

    /**
     * 保存用户设置
     */
    saveUserSettings() {
        try {
            localStorage.setItem('userSettings', JSON.stringify(this.userSettings));
        } catch (error) {
            console.error('保存用户设置失败:', error);
        }
    }

    /**
     * 获取配置
     */
    getConfig(path = null) {
        if (!path) {
            return this.config;
        }
        
        const keys = path.split('.');
        let value = this.config;
        
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return null;
            }
        }
        
        return value;
    }

    /**
     * 设置配置
     */
    setConfig(path, value) {
        const keys = path.split('.');
        let current = this.config;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!(key in current) || typeof current[key] !== 'object') {
                current[key] = {};
            }
            current = current[key];
        }
        
        current[keys[keys.length - 1]] = value;
    }

    /**
     * 获取用户设置
     */
    getUserSettings() {
        return { ...this.userSettings };
    }

    /**
     * 更新用户设置
     */
    updateUserSettings(newSettings) {
        this.userSettings = { ...this.userSettings, ...newSettings };
        this.saveUserSettings();
    }

    /**
     * 获取特定用户设置
     */
    getUserSetting(key, defaultValue = null) {
        return this.userSettings[key] !== undefined ? this.userSettings[key] : defaultValue;
    }

    /**
     * 设置用户设置
     */
    setUserSetting(key, value) {
        this.userSettings[key] = value;
        this.saveUserSettings();
    }

    /**
     * 获取API配置
     */
    getApiConfig(provider) {
        return this.config[provider] || {};
    }

    /**
     * 设置API配置
     */
    setApiConfig(provider, config) {
        this.config[provider] = { ...this.config[provider], ...config };
        
        // 同时更新环境变量管理器
        if (typeof envManager !== 'undefined') {
            Object.entries(config).forEach(([key, value]) => {
                const envKey = `${provider.toUpperCase()}_${key.toUpperCase()}`;
                envManager.set(envKey, value);
            });
        }
    }

    /**
     * 获取Recraft API配置
     */
    getRecraftConfig() {
        return this.getApiConfig('recraft');
    }

    /**
     * 设置Recraft API配置
     */
    setRecraftConfig(config) {
        this.setApiConfig('recraft', config);
    }

    /**
     * 获取Midjourney API配置
     */
    getMidjourneyConfig() {
        return this.getApiConfig('midjourney');
    }

    /**
     * 设置Midjourney API配置
     */
    setMidjourneyConfig(config) {
        this.setApiConfig('midjourney', config);
    }

    /**
     * 获取OpenAI API配置
     */
    getOpenAIConfig() {
        return this.getApiConfig('openai');
    }

    /**
     * 设置OpenAI API配置
     */
    setOpenAIConfig(config) {
        this.setApiConfig('openai', config);
    }

    /**
     * 获取Stability API配置
     */
    getStabilityConfig() {
        return this.getApiConfig('stability');
    }

    /**
     * 设置Stability API配置
     */
    setStabilityConfig(config) {
        this.setApiConfig('stability', config);
    }

    /**
     * 检查功能是否启用
     */
    isFeatureEnabled(feature) {
        return this.config.features?.[feature] || false;
    }

    /**
     * 获取积分系统配置
     */
    getCreditsConfig() {
        return this.config.credits || {};
    }

    /**
     * 获取支付配置
     */
    getPaymentConfig(provider) {
        return this.config.payment?.[provider] || {};
    }

    /**
     * 获取邮件配置
     */
    getEmailConfig() {
        return this.config.email || {};
    }

    /**
     * 验证API配置
     */
    validateApiConfig(provider) {
        const config = this.getApiConfig(provider);
        return config.apiKey && config.baseUrl;
    }

    /**
     * 获取所有API配置
     */
    getAllApiConfigs() {
        return {
            recraft: this.getRecraftConfig(),
            midjourney: this.getMidjourneyConfig(),
            openai: this.getOpenAIConfig(),
            stability: this.getStabilityConfig()
        };
    }

    /**
     * 重置配置
     */
    resetConfig() {
        this.config = this.getDefaultConfig();
        this.userSettings = this.getDefaultUserSettings();
        this.saveUserSettings();
    }

    /**
     * 导出配置
     */
    exportConfig() {
        return {
            config: this.config,
            userSettings: this.userSettings,
            exportDate: new Date().toISOString()
        };
    }

    /**
     * 导入配置
     */
    importConfig(data) {
        try {
            if (data.config) {
                this.config = { ...this.config, ...data.config };
            }
            if (data.userSettings) {
                this.userSettings = { ...this.userSettings, ...data.userSettings };
                this.saveUserSettings();
            }
            return true;
        } catch (error) {
            console.error('导入配置失败:', error);
            return false;
        }
    }

    /**
     * 获取环境信息
     */
    getEnvironmentInfo() {
        return {
            app: this.config.app,
            features: this.config.features,
            development: this.config.development,
            userSettings: this.userSettings
        };
    }

    /**
     * 更新环境变量配置
     */
    updateEnvironmentConfig() {
        if (typeof envManager !== 'undefined') {
            this.loadConfig(); // 重新加载配置
        }
    }
}

// 创建全局配置管理器实例
const configManager = new ConfigManager(); 
window.configManager = configManager; 