# Recraft API 配置指南

## 概述

Recraft是一个专业的AI图像生成和编辑平台，专为设计师打造。本指南将介绍如何配置和使用Recraft API。

## 获取Recraft API密钥

### 1. 注册Recraft账户
1. 访问 [Recraft官网](https://www.recraft.ai/)
2. 点击"Get started"注册账户
3. 完成邮箱验证

### 2. 获取API密钥
1. 登录Recraft账户
2. 进入"API"页面
3. 点击"Generate API Key"生成新的API密钥
4. 复制并保存API密钥（注意：密钥只显示一次）

## 配置项目

### 1. 更新配置文件
在 `config/config.json` 中配置Recraft设置：

```json
{
  "api": {
    "recraft": {
      "enabled": true,
      "baseUrl": "https://api.recraft.ai/v1",
      "apiKey": "your-api-key-here",
      "timeout": 60000,
      "model": "v3"
    }
  }
}
```

### 2. 在设置中配置API密钥
1. 打开网站设置
2. 在"Recraft API设置"中输入您的API密钥
3. 点击"保存设置"

## API功能特性

### 1. 图像生成
- **品牌设计**: Logo、图标、插画、图案
- **产品设计**: 产品包装、标签、Mockup
- **营销素材**: 广告、横幅、社交媒体素材
- **艺术创作**: 3D、霓虹、矢量、多彩风格

### 2. 图像编辑
- **背景移除**: 自动移除图像背景
- **图像放大**: 高质量图像放大
- **Mockup生成**: 将设计应用到产品模型
- **矢量导出**: 支持SVG、PDF等矢量格式

### 3. 风格选项
- `logo`: Logo设计风格
- `icon`: 图标设计风格
- `3d`: 3D渲染风格
- `neon`: 霓虹灯效果
- `vector`: 矢量艺术风格
- `multicolor`: 多彩风格
- `fine-tuned`: 精细调优风格
- `mockup`: Mockup生成

## 使用示例

### 基本图像生成
```javascript
// 生成Logo设计
const params = {
    prompt: "一个现代简约的科技公司logo，蓝色渐变，矢量风格",
    size: "1024x1024",
    quality: "standard",
    count: 1,
    style: "logo"
};

recraftAPI.generateImages(params).then(images => {
    console.log('生成的图像:', images);
}).catch(error => {
    console.error('生成失败:', error);
});
```

### 生成3D风格图像
```javascript
// 生成3D产品图像
const params = {
    prompt: "一个现代简约的智能手机，3D渲染，白色背景",
    size: "1024x1024",
    quality: "hd",
    count: 2,
    style: "3d"
};

recraftAPI.generateImages(params).then(images => {
    console.log('生成的3D图像:', images);
});
```

### 背景移除
```javascript
// 移除图像背景
recraftAPI.removeBackground('image-url').then(result => {
    console.log('背景移除结果:', result);
});
```

### 图像放大
```javascript
// 放大图像
recraftAPI.upscaleImage('image-url', 2).then(result => {
    console.log('放大结果:', result);
});
```

### 生成Mockup
```javascript
// 生成产品Mockup
recraftAPI.generateMockup('image-url', 'bottle').then(result => {
    console.log('Mockup结果:', result);
});
```

## 配置验证

### 1. 测试连接
在浏览器控制台中运行：

```javascript
// 测试Recraft API连接
recraftAPI.testAPIConnection().then(result => {
    console.log('连接测试结果:', result);
});
```

### 2. 检查配置
```javascript
// 检查API状态
console.log('Recraft API状态:', recraftAPI.getAPIStatus());
```

## 费用说明

### 1. 定价模式
- **按使用量计费**: 根据生成的图像数量收费
- **免费额度**: 新用户通常有免费试用额度
- **付费计划**: 提供不同的付费套餐

### 2. 成本控制
- 使用标准质量进行测试
- 合理设置生成数量
- 监控API使用情况

## 最佳实践

### 1. 提示词优化
- 使用具体、详细的描述
- 指定设计风格和要求
- 包含颜色、材质等细节

### 2. 风格选择
- 根据项目需求选择合适的风格
- 品牌设计推荐使用logo、icon风格
- 产品展示推荐使用3d、mockup风格

### 3. 质量控制
- 重要项目使用高质量设置
- 测试阶段使用标准质量
- 考虑矢量导出需求

## 常见问题

### Q: API密钥无效
A: 检查API密钥是否正确，确保没有多余的空格或字符。

### Q: 生成失败
A: 检查网络连接，确认API密钥有效，查看错误信息。

### Q: 图像质量不佳
A: 尝试使用高质量设置，优化提示词描述。

### Q: 矢量导出失败
A: 确保选择了支持矢量导出的风格（如logo、icon）。

## 安全注意事项

1. **保护API密钥**: 不要将API密钥提交到公共代码仓库
2. **限制访问**: 在生产环境中使用环境变量存储敏感信息
3. **监控使用**: 定期检查API使用情况，避免超出限制
4. **备份配置**: 定期备份配置文件

## 技术支持

如果遇到问题，可以：
1. 查看[Recraft官方文档](https://docs.recraft.ai/)
2. 联系Recraft技术支持
3. 在Discord社区寻求帮助
4. 查看GitHub上的示例代码

## 更新日志

- **v1.0.0**: 初始版本，支持基本图像生成
- **v1.1.0**: 添加图像编辑功能
- **v1.2.0**: 支持矢量导出和Mockup生成
- **v2.0.0**: 升级到V3模型，提升生成质量

---

**注意**: 使用Recraft API需要遵守其服务条款和API使用政策。请在使用前仔细阅读相关协议。 