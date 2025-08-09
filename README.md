# Recraft AI 设计平台

专业的AI图像生成和编辑工具，为设计师提供品牌设计、产品设计和营销素材创作。

## 🌟 功能特色

### AI图像生成
- **品牌设计**: Logo、图标、插画、图案设计
- **产品设计**: 产品包装、标签、Mockup生成
- **营销素材**: 广告、横幅、社交媒体素材
- **艺术创作**: 3D、霓虹、矢量、多彩风格

### 图像编辑工具
- **背景移除**: 自动移除图像背景
- **图像放大**: 高质量图像放大
- **Mockup生成**: 将设计应用到产品模型
- **矢量导出**: 支持SVG、PDF等矢量格式

### 专业设计功能
- **风格选择**: 8种专业设计风格
- **尺寸支持**: 多种预设尺寸
- **质量控制**: 标准和高质量选项
- **批量生成**: 支持1-4张同时生成

### 积分系统
- **积分余额**: 实时显示用户积分
- **扣点规则**: 不同功能消耗不同积分
- **充值套餐**: 多种充值选项
- **消费记录**: 详细的积分使用历史
- **免费积分**: 新用户赠送积分

### 用户认证系统
- **用户注册**: 完整的注册流程
- **用户登录**: 安全的登录验证
- **个人资料**: 用户信息管理
- **使用统计**: 生成、下载、分享统计
- **用户设置**: 主题、语言等个性化设置

### 画布界面
- **工具栏**: AI生成、编辑、矢量工具
- **风格选择**: 快速风格切换
- **侧边栏**: 图层和属性面板
- **响应式设计**: 适配各种设备
- **现代化UI**: 参考Recraft设计风格

## 🚀 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd rui/ai-image-generator
```

### 2. 配置环境变量
1. 复制环境变量示例文件：
   ```bash
   cp env.example .env
   ```

2. 编辑 `.env` 文件，填入您的API密钥和配置：
   ```env
   # Recraft AI API 配置
   RECRAFT_API_KEY=your_recraft_api_key_here
   RECRAFT_BASE_URL=https://api.recraft.ai/v1
   RECRAFT_MODEL=v3
   RECRAFT_TIMEOUT=60000

   # 其他API配置...
   ```

3. 或者使用配置界面：
   - 打开 `env-config.html` 进行可视化配置
   - 支持导入/导出配置文件
   - 实时验证配置有效性

### 3. 运行项目
直接在浏览器中打开 `index.html` 即可使用

## 📋 使用说明

### 用户注册和登录
1. 点击右上角的"注册"按钮
2. 填写用户名、邮箱、密码等信息
3. 注册成功后自动登录
4. 新用户可获得10积分奖励

### AI图像生成
1. 在画布区域选择"AI生成"工具
2. 输入图像描述
3. 选择设计风格、尺寸、质量等参数
4. 点击"开始生成"
5. 系统会自动扣除相应积分

### 积分充值
1. 点击积分显示区域的"+"按钮
2. 选择充值套餐
3. 选择支付方式
4. 确认支付后积分立即到账

### 图像编辑
1. 选择"编辑"工具
2. 上传或选择已有图像
3. 使用各种编辑功能
4. 保存或导出结果

## 💰 积分规则

### 图像生成扣点
- **标准质量**: 1积分/张
- **高质量**: 2积分/张
- **批量生成**: 按张数累计扣点
- **矢量导出**: 额外1积分/张

### 图像编辑扣点
- **背景移除**: 1积分/张
- **图像放大**: 2积分/张
- **Mockup生成**: 3积分/张

### 充值套餐
- **新手包**: 50积分 = ¥9.9
- **标准包**: 200积分 = ¥29.9
- **专业包**: 500积分 = ¥59.9
- **企业包**: 1000积分 = ¥99.9

### 免费积分
- **新用户注册**: 10积分
- **每日签到**: 1积分
- **分享作品**: 2积分/次
- **邀请好友**: 5积分/人

## 🎨 设计风格

### 品牌设计
- `logo`: Logo设计风格
- `icon`: 图标设计风格
- `illustration`: 插画设计风格
- `pattern`: 图案设计风格

### 产品设计
- `product`: 产品设计风格
- `packaging`: 包装设计风格
- `label`: 标签设计风格
- `mockup`: Mockup生成

### 营销素材
- `ad`: 广告设计风格
- `banner`: 横幅设计风格
- `social`: 社交媒体风格
- `poster`: 海报设计风格

### 艺术创作
- `3d`: 3D渲染风格
- `neon`: 霓虹灯效果
- `vector`: 矢量艺术风格
- `multicolor`: 多彩风格
- `fine-tuned`: 精细调优风格

## 🔧 技术架构

### 前端技术
- **HTML5**: 语义化标记
- **CSS3**: 现代样式和动画
- **JavaScript ES6+**: 模块化开发
- **Bootstrap 5**: 响应式UI框架
- **Font Awesome 6**: 图标库

### 核心模块
- **配置管理**: 用户设置和API配置
- **API集成**: Recraft、Midjourney、OpenAI等
- **积分系统**: 用户积分管理和扣点
- **充值系统**: 支付流程和订单管理
- **用户认证**: 注册、登录、个人资料
- **画布界面**: 专业设计工具界面

### 数据存储
- **Local Storage**: 用户数据本地存储
- **数据安全**: 密码哈希和加密存储
- **数据导出**: 支持用户数据备份

## 📱 响应式设计

平台支持各种设备：
- **桌面端**: 完整的画布界面和工具栏
- **平板端**: 适配的侧边栏和触摸操作
- **移动端**: 简化的界面和手势支持

## 🔒 安全特性

- **用户认证**: 安全的注册和登录系统
- **数据保护**: 本地存储和密码加密
- **API安全**: 密钥管理和请求验证
- **权限控制**: 基于用户状态的功能限制

## 🎯 使用技巧

### 提示词优化
1. 使用具体、详细的描述
2. 指定设计风格和颜色
3. 添加技术要求和规格
4. 参考优秀案例的描述

### 风格选择
1. 根据项目需求选择合适风格
2. 尝试不同风格组合
3. 保存成功的风格设置
4. 关注风格对积分消耗的影响

### 积分管理
1. 合理规划积分使用
2. 利用批量生成折扣
3. 参与免费积分活动
4. 选择合适的充值套餐

## 🛠️ 开发指南

### 项目结构
```
rui/ai-image-generator/
├── index.html              # 主页面
├── css/                    # 样式文件
│   ├── style.css          # 主样式
│   └── canvas.css         # 画布界面样式
├── js/                     # JavaScript文件
│   ├── config.js          # 配置管理
│   ├── utils.js           # 工具函数
│   ├── recraft-api.js     # Recraft API
│   ├── midjourney-api.js  # Midjourney API
│   ├── credits.js         # 积分系统
│   ├── payment.js         # 充值系统
│   ├── auth.js            # 用户认证系统
│   └── app.js             # 主应用逻辑
└── README.md              # 项目说明
```

### 添加新功能
1. 在相应模块中添加功能代码
2. 更新HTML界面元素
3. 添加CSS样式
4. 更新事件监听器
5. 测试功能完整性

### API集成
1. 在 `js/api.js` 中添加API调用
2. 在相应模块中集成API
3. 添加错误处理
4. 更新用户界面反馈

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进项目

## 📞 联系我们

- **邮箱**: support@recraft-ai.com
- **网站**: https://recraft-ai.com
- **文档**: https://docs.recraft-ai.com

## 🎉 更新日志

### v3.0.0 (2024-08-07)
- ✅ 添加用户注册和登录系统
- ✅ 实现个人资料管理
- ✅ 添加用户统计功能
- ✅ 重新设计画布界面
- ✅ 优化用户体验和响应式设计
- ✅ 集成用户认证到所有功能

### v2.1.0 (2024-08-07)
- ✅ 完成积分系统开发
- ✅ 添加充值功能
- ✅ 实现扣点机制
- ✅ 添加订单管理

### v2.0.0 (2024-08-07)
- ✅ 完成Recraft API集成
- ✅ 添加专业设计功能
- ✅ 实现图像编辑工具
- ✅ 优化用户界面

### v1.0.0 (2024-08-07)
- ✅ 基础AI图像生成功能
- ✅ 响应式设计
- ✅ 主题切换
- ✅ 基础配置管理

---

**Recraft AI 设计平台** - 让AI设计更简单、更专业！ 

## 🔧 环境变量配置

### 必需配置
- `RECRAFT_API_KEY`: Recraft AI API密钥
- `JWT_SECRET`: JWT签名密钥
- `SESSION_SECRET`: 会话密钥

### API 配置
```env
# Recraft AI
RECRAFT_API_KEY=your_recraft_api_key_here
RECRAFT_BASE_URL=https://api.recraft.ai/v1
RECRAFT_MODEL=v3
RECRAFT_TIMEOUT=60000

# Midjourney (可选)
MIDJOURNEY_API_KEY=your_midjourney_api_key_here
MIDJOURNEY_BASE_URL=https://api.midjourney.com/v1
MIDJOURNEY_TIMEOUT=60000

# OpenAI (可选)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=dall-e-3
OPENAI_TIMEOUT=60000

# Stability AI (可选)
STABILITY_API_KEY=your_stability_api_key_here
STABILITY_BASE_URL=https://api.stability.ai/v1
STABILITY_MODEL=stable-diffusion-xl-1024-v1-0
STABILITY_TIMEOUT=60000
```

### 应用配置
```env
# 应用信息
APP_NAME=Recraft AI Design Platform
APP_VERSION=3.0.0
NODE_ENV=development
DEBUG=true

# 安全配置
JWT_SECRET=your_jwt_secret_key_here
SESSION_SECRET=your_session_secret_here
ENCRYPTION_KEY=your_encryption_key_here
```

### 功能开关
```env
# 功能开关
ENABLE_REGISTRATION=true
ENABLE_LOGIN=true
ENABLE_PAYMENT=true
ENABLE_EMAIL_VERIFICATION=false
ENABLE_SOCIAL_LOGIN=false
ENABLE_ANALYTICS=true
ENABLE_CREDITS_SYSTEM=true
ENABLE_MONITORING=true
```

### 积分系统配置
```env
# 积分系统
FREE_CREDITS_ON_REGISTER=10
DAILY_CHECKIN_CREDITS=1
SHARE_REWARD_CREDITS=2
INVITE_REWARD_CREDITS=5
```

### 支付配置
```env
# 微信支付
WECHAT_APP_ID=your_wechat_app_id
WECHAT_MCH_ID=your_wechat_mch_id
WECHAT_API_KEY=your_wechat_api_key
WECHAT_NOTIFY_URL=https://your-domain.com/api/payment/wechat/notify

# 支付宝
ALIPAY_APP_ID=your_alipay_app_id
ALIPAY_PRIVATE_KEY=your_alipay_private_key
ALIPAY_PUBLIC_KEY=your_alipay_public_key
ALIPAY_NOTIFY_URL=https://your-domain.com/api/payment/alipay/notify
```

## 🔒 安全注意事项

### 环境变量安全
1. **不要提交敏感信息**: 确保 `.env` 文件已添加到 `.gitignore`
2. **使用强密钥**: 生成强密码和密钥用于生产环境
3. **定期更换**: 定期更换API密钥和密码
4. **权限控制**: 限制API密钥的权限范围
5. **监控使用**: 监控API使用情况，防止滥用

### 生产环境配置
```env
# 生产环境设置
NODE_ENV=production
DEBUG=false
ENABLE_HTTPS=true
ENABLE_COMPRESSION=true
ENABLE_CACHING=true

# 安全头
ENABLE_CSP=true
ENABLE_HSTS=true
ENABLE_XSS_PROTECTION=true
```

### 配置验证
使用配置界面 (`env-config.html`) 可以：
- 实时验证配置有效性
- 检查API密钥格式
- 测试API连接
- 导出安全配置
- 导入现有配置 