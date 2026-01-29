# Cream OS

一个基于Vue 3的现代化模拟操作系统界面，支持AI聊天、主题定制等功能。

## ✨ 特性

- 🎨 **主题美化** - 自定义壁纸、字体、颜色
- 💬 **AI聊天** - 支持角色卡导入、多开场白、世界书关联
- 🎭 **人设管理** - 创建和管理多个AI角色
- 📱 **响应式设计** - 移动端友好的界面
- 🔧 **模块化架构** - 清晰的代码组织

## 🚀 快速开始

1. 克隆仓库：
```bash
git clone https://github.com/YOUR_USERNAME/cream-os.git
cd cream-os
```

2. 直接用浏览器打开 `index.html` 即可使用

或者使用本地服务器：
```bash
# 使用Python
python -m http.server 8000

# 使用Node.js
npx serve
```

3. 在浏览器中访问 `http://localhost:8000`

## 📁 项目结构

```
cream-os/
├── index.html          # 主页面
├── css/
│   ├── vars.css       # CSS变量
│   ├── layout.css     # 布局样式
│   └── components.css # 组件样式
├── js/
│   ├── main.js        # 主入口
│   ├── qq.js          # QQ应用模块
│   ├── theme.js       # 主题模块
│   ├── api.js         # API设置模块
│   ├── storage.js     # 本地存储工具
│   └── slider.js      # 滑动功能
└── README.md
```

## 🔧 配置

### API 设置

1. 点击底部 Dock 栏的"API设置"图标
2. 填入你的 API 地址和 API Key
3. 选择模型并保存

### 主题定制

1. 点击"主题"图标
2. 自定义壁纸、字体、颜色等
3. 可以导出/导入主题配置

## 📝 功能说明

### QQ 应用
- 聊天功能（支持AI角色卡）
- 朋友圈
- 人设管理
- 角色创建

### 设置功能
- 角色信息设置
- 功能配置（记忆轮数、翻译等）
- 美化选项（聊天背景、气泡颜色）

## 🌐 部署到 GitHub Pages

项目已配置好部署，推送到GitHub后自动可用。

## 📄 License

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
