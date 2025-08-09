/**
 * 环境变量管理模块
 * 负责读取和管理环境变量配置
 */

class EnvironmentManager {
    constructor() {
        this.env = {};
        this.loadEnvironmentVariables();
    }

    /**
     * 加载环境变量
     */
    loadEnvironmentVariables() {
        // 在浏览器环境中，我们使用 localStorage 来模拟环境变量
        // 在生产环境中，这些应该从服务器端的环境变量中获取
        
        // 从 localStorage 读取配置
        this.loadFromLocalStorage();
        
        // 设置默认值
        this.setDefaults();
        
        console.log('环境变量加载完成');
    }

    /**
     * 从 localStorage 加载配置
     */
    loadFromLocalStorage() {
        try {
            const envData = localStorage.getItem('recraft_env_config');
            if (envData) {
                this.env = JSON.parse(envData);
            }
        } catch (error) {
            console.error('加载环境变量失败:', error);
            this.env = {};
        }
    }

    /**
     * 保存配置到 localStorage
     */
    saveToLocalStorage() {
        try {
            localStorage.setItem('recraft_env_config', JSON.stringify(this.env));
        } catch (error) {
            console.error('保存环境变量失败:', error);
        }
    }

    /**
     * 设置默认值
     */
    setDefaults() {
        const defaults = {
            // API 配置
            RECRAFT_API_KEY: this.env.RECRAFT_API_KEY || '',
            RECRAFT_BASE_URL: this.env.RECRAFT_BASE_URL || 'https://api.recraft.ai/v1',
            RECRAFT_MODEL: this.env.RECRAFT_MODEL || 'v3',
            RECRAFT_TIMEOUT: this.env.RECRAFT_TIMEOUT || 60000,

            MIDJOURNEY_API_KEY: this.env.MIDJOURNEY_API_KEY || '',
            MIDJOURNEY_BASE_URL: this.env.MIDJOURNEY_BASE_URL || 'https://api.midjourney.com/v1',
            MIDJOURNEY_TIMEOUT: this.env.MIDJOURNEY_TIMEOUT || 60000,

            OPENAI_API_KEY: this.env.OPENAI_API_KEY || '',
            OPENAI_BASE_URL: this.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
            OPENAI_MODEL: this.env.OPENAI_MODEL || 'dall-e-3',
            OPENAI_TIMEOUT: this.env.OPENAI_TIMEOUT || 60000,

            STABILITY_API_KEY: this.env.STABILITY_API_KEY || '',
            STABILITY_BASE_URL: this.env.STABILITY_BASE_URL || 'https://api.stability.ai/v1',
            STABILITY_MODEL: this.env.STABILITY_MODEL || 'stable-diffusion-xl-1024-v1-0',
            STABILITY_TIMEOUT: this.env.STABILITY_TIMEOUT || 60000,

            // 应用配置
            NODE_ENV: this.env.NODE_ENV || 'development',
            APP_NAME: this.env.APP_NAME || 'Recraft AI Design Platform',
            APP_VERSION: this.env.APP_VERSION || '3.0.0',

            // 安全配置
            JWT_SECRET: this.env.JWT_SECRET || 'recraft_ai_jwt_secret_key',
            SESSION_SECRET: this.env.SESSION_SECRET || 'recraft_ai_session_secret',
            ENCRYPTION_KEY: this.env.ENCRYPTION_KEY || 'recraft_ai_encryption_key',

            // 存储配置
            STORAGE_TYPE: this.env.STORAGE_TYPE || 'localStorage',
            STORAGE_PREFIX: this.env.STORAGE_PREFIX || 'recraft_ai_',

            // 支付配置
            WECHAT_APP_ID: this.env.WECHAT_APP_ID || '',
            WECHAT_MCH_ID: this.env.WECHAT_MCH_ID || '',
            WECHAT_API_KEY: this.env.WECHAT_API_KEY || '',
            WECHAT_NOTIFY_URL: this.env.WECHAT_NOTIFY_URL || '',

            ALIPAY_APP_ID: this.env.ALIPAY_APP_ID || '',
            ALIPAY_PRIVATE_KEY: this.env.ALIPAY_PRIVATE_KEY || '',
            ALIPAY_PUBLIC_KEY: this.env.ALIPAY_PUBLIC_KEY || '',
            ALIPAY_NOTIFY_URL: this.env.ALIPAY_NOTIFY_URL || '',

            PAYMENT_DOMAIN: this.env.PAYMENT_DOMAIN || '',

            // 邮件配置
            SMTP_HOST: this.env.SMTP_HOST || '',
            SMTP_PORT: this.env.SMTP_PORT || 587,
            SMTP_USER: this.env.SMTP_USER || '',
            SMTP_PASSWORD: this.env.SMTP_PASSWORD || '',
            SMTP_FROM: this.env.SMTP_FROM || 'Recraft AI <noreply@recraft-ai.com>',

            // 功能开关
            ENABLE_REGISTRATION: this.env.ENABLE_REGISTRATION !== 'false',
            ENABLE_LOGIN: this.env.ENABLE_LOGIN !== 'false',
            ENABLE_PAYMENT: this.env.ENABLE_PAYMENT !== 'false',
            ENABLE_EMAIL_VERIFICATION: this.env.ENABLE_EMAIL_VERIFICATION === 'true',
            ENABLE_SOCIAL_LOGIN: this.env.ENABLE_SOCIAL_LOGIN === 'true',
            ENABLE_ANALYTICS: this.env.ENABLE_ANALYTICS !== 'false',

            // 积分系统配置
            ENABLE_CREDITS_SYSTEM: this.env.ENABLE_CREDITS_SYSTEM !== 'false',
            FREE_CREDITS_ON_REGISTER: parseInt(this.env.FREE_CREDITS_ON_REGISTER) || 10,
            DAILY_CHECKIN_CREDITS: parseInt(this.env.DAILY_CHECKIN_CREDITS) || 1,
            SHARE_REWARD_CREDITS: parseInt(this.env.SHARE_REWARD_CREDITS) || 2,
            INVITE_REWARD_CREDITS: parseInt(this.env.INVITE_REWARD_CREDITS) || 5,

            // 开发配置
            DEBUG: this.env.DEBUG === 'true',
            TEST_MODE: this.env.TEST_MODE === 'true',
            MOCK_API_RESPONSES: this.env.MOCK_API_RESPONSES === 'true',

            // 监控配置
            ENABLE_MONITORING: this.env.ENABLE_MONITORING !== 'false',
            MONITORING_API_KEY: this.env.MONITORING_API_KEY || '',

            // 日志配置
            LOG_LEVEL: this.env.LOG_LEVEL || 'info',
            LOG_FILE: this.env.LOG_FILE || 'logs/app.log'
        };

        this.env = { ...this.env, ...defaults };
    }

    /**
     * 获取环境变量
     */
    get(key, defaultValue = null) {
        return this.env[key] !== undefined ? this.env[key] : defaultValue;
    }

    /**
     * 设置环境变量
     */
    set(key, value) {
        this.env[key] = value;
        this.saveToLocalStorage();
    }

    /**
     * 批量设置环境变量
     */
    setMultiple(variables) {
        this.env = { ...this.env, ...variables };
        this.saveToLocalStorage();
    }

    /**
     * 检查环境变量是否存在
     */
    has(key) {
        return this.env[key] !== undefined;
    }

    /**
     * 获取所有环境变量
     */
    getAll() {
        return { ...this.env };
    }

    /**
     * 获取API配置
     */
    getApiConfig(provider) {
        const configs = {
            recraft: {
                apiKey: this.get('RECRAFT_API_KEY'),
                baseUrl: this.get('RECRAFT_BASE_URL'),
                model: this.get('RECRAFT_MODEL'),
                timeout: this.get('RECRAFT_TIMEOUT')
            },
            midjourney: {
                apiKey: this.get('MIDJOURNEY_API_KEY'),
                baseUrl: this.get('MIDJOURNEY_BASE_URL'),
                timeout: this.get('MIDJOURNEY_TIMEOUT')
            },
            openai: {
                apiKey: this.get('OPENAI_API_KEY'),
                baseUrl: this.get('OPENAI_BASE_URL'),
                model: this.get('OPENAI_MODEL'),
                timeout: this.get('OPENAI_TIMEOUT')
            },
            stability: {
                apiKey: this.get('STABILITY_API_KEY'),
                baseUrl: this.get('STABILITY_BASE_URL'),
                model: this.get('STABILITY_MODEL'),
                timeout: this.get('STABILITY_TIMEOUT')
            }
        };

        return configs[provider] || {};
    }

    /**
     * 获取支付配置
     */
    getPaymentConfig(provider) {
        const configs = {
            wechat: {
                appId: this.get('WECHAT_APP_ID'),
                mchId: this.get('WECHAT_MCH_ID'),
                apiKey: this.get('WECHAT_API_KEY'),
                notifyUrl: this.get('WECHAT_NOTIFY_URL')
            },
            alipay: {
                appId: this.get('ALIPAY_APP_ID'),
                privateKey: this.get('ALIPAY_PRIVATE_KEY'),
                publicKey: this.get('ALIPAY_PUBLIC_KEY'),
                notifyUrl: this.get('ALIPAY_NOTIFY_URL')
            }
        };

        return configs[provider] || {};
    }

    /**
     * 获取邮件配置
     */
    getEmailConfig() {
        return {
            host: this.get('SMTP_HOST'),
            port: this.get('SMTP_PORT'),
            user: this.get('SMTP_USER'),
            password: this.get('SMTP_PASSWORD'),
            from: this.get('SMTP_FROM')
        };
    }

    /**
     * 检查功能是否启用
     */
    isFeatureEnabled(feature) {
        const features = {
            registration: this.get('ENABLE_REGISTRATION'),
            login: this.get('ENABLE_LOGIN'),
            payment: this.get('ENABLE_PAYMENT'),
            emailVerification: this.get('ENABLE_EMAIL_VERIFICATION'),
            socialLogin: this.get('ENABLE_SOCIAL_LOGIN'),
            analytics: this.get('ENABLE_ANALYTICS'),
            creditsSystem: this.get('ENABLE_CREDITS_SYSTEM'),
            monitoring: this.get('ENABLE_MONITORING')
        };

        return features[feature] || false;
    }

    /**
     * 获取积分系统配置
     */
    getCreditsConfig() {
        return {
            enabled: this.get('ENABLE_CREDITS_SYSTEM'),
            freeCreditsOnRegister: this.get('FREE_CREDITS_ON_REGISTER'),
            dailyCheckinCredits: this.get('DAILY_CHECKIN_CREDITS'),
            shareRewardCredits: this.get('SHARE_REWARD_CREDITS'),
            inviteRewardCredits: this.get('INVITE_REWARD_CREDITS')
        };
    }

    /**
     * 验证必需的配置
     */
    validateRequiredConfig() {
        const required = [
            'RECRAFT_API_KEY',
            'JWT_SECRET',
            'SESSION_SECRET'
        ];

        const missing = required.filter(key => !this.get(key));
        
        if (missing.length > 0) {
            console.warn('缺少必需的配置:', missing);
            return false;
        }

        return true;
    }

    /**
     * 导出配置（用于调试）
     */
    exportConfig() {
        const exportData = { ...this.env };
        
        // 隐藏敏感信息
        const sensitiveKeys = [
            'RECRAFT_API_KEY',
            'MIDJOURNEY_API_KEY',
            'OPENAI_API_KEY',
            'STABILITY_API_KEY',
            'JWT_SECRET',
            'SESSION_SECRET',
            'ENCRYPTION_KEY',
            'WECHAT_API_KEY',
            'ALIPAY_PRIVATE_KEY',
            'SMTP_PASSWORD',
            'MONITORING_API_KEY'
        ];

        sensitiveKeys.forEach(key => {
            if (exportData[key]) {
                exportData[key] = '***HIDDEN***';
            }
        });

        return exportData;
    }

    /**
     * 重置配置
     */
    reset() {
        this.env = {};
        localStorage.removeItem('recraft_env_config');
        this.setDefaults();
        this.saveToLocalStorage();
    }

    /**
     * 从文件导入配置
     */
    async importFromFile(file) {
        try {
            const text = await file.text();
            const lines = text.split('\n');
            const config = {};

            lines.forEach(line => {
                line = line.trim();
                if (line && !line.startsWith('#')) {
                    const [key, ...valueParts] = line.split('=');
                    if (key && valueParts.length > 0) {
                        const value = valueParts.join('=').trim();
                        if (value !== 'your_' + key.toLowerCase() + '_here') {
                            config[key.trim()] = value;
                        }
                    }
                }
            });

            this.setMultiple(config);
            return true;
        } catch (error) {
            console.error('导入配置文件失败:', error);
            return false;
        }
    }

    /**
     * 导出配置文件
     */
    exportToFile() {
        const config = this.getAll();
        let content = '# Recraft AI 设计平台环境变量配置\n';
        content += '# 生成时间: ' + new Date().toISOString() + '\n\n';

        Object.entries(config).forEach(([key, value]) => {
            if (typeof value === 'string' && value.includes('***HIDDEN***')) {
                content += `${key}=your_${key.toLowerCase()}_here\n`;
            } else {
                content += `${key}=${value}\n`;
            }
        });

        return content;
    }
}

// 创建全局环境管理器实例
const envManager = new EnvironmentManager(); 