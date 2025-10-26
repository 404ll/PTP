# PTP(Patent Tokenization Platform)专利资产代币化平台 - 前端

基于 Next.js 14 构建的现代化专利资产代币化平台前端应用。

## 功能特性

- 🚀 **Next.js 14** - 最新的 React 框架，支持 App Router
- 🎨 **现代化 UI** - 基于 Tailwind CSS 的现代化设计系统
- 🌙 **深色模式** - 支持深色/浅色主题切换
- 📱 **响应式设计** - 完美适配各种设备尺寸
- ⚡ **Framer Motion** - 流畅的动画和交互效果
- 🔗 **Web3 集成** - 使用 Wagmi 和 Viem 进行区块链交互
- 📊 **数据可视化** - 使用 Recharts 展示收益和统计数据
- 🎯 **TypeScript** - 完整的类型安全支持

## 技术栈

- **框架**: Next.js 14
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **动画**: Framer Motion
- **图标**: Lucide React
- **图表**: Recharts
- **Web3**: Wagmi + Viem
- **状态管理**: React Hooks

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 环境配置

创建 `.env.local` 文件并配置以下环境变量：

```env
# GuideCoin 合约地址
NEXT_PUBLIC_GUIDECOIN_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# 网络配置
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_RPC_URL=http://localhost:8545

# IPFS 配置
NEXT_PUBLIC_IPFS_GATEWAY=https://ipfs.io/ipfs/
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 项目结构

```
frontend/
├── app/                    # Next.js App Router
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 主页面
│   └── providers.tsx      # 全局提供者
├── components/            # React 组件
│   ├── CompliancePanel.tsx
│   ├── MetadataViewer.tsx
│   ├── PatentAssetViewer.tsx
│   └── RevenueStats.tsx
├── public/               # 静态资源
├── next.config.js        # Next.js 配置
├── tailwind.config.js    # Tailwind CSS 配置
└── tsconfig.json         # TypeScript 配置
```

## 主要功能

### 1. 仪表板概览
- 实时显示 GUIDE 代币余额
- 专利资产数量和总估值
- 合规状态监控
- 收益统计概览

### 2. 专利资产管理
- 专利资产列表展示
- 详细专利信息查看
- 资产支撑比率显示
- IPFS 元数据管理

### 3. 收益分配
- 可领取收益显示
- 收益历史记录
- 收益类型分布图表
- 月度收益趋势分析

### 4. 元数据管理
- IPFS 元数据浏览
- 文件搜索和筛选
- 元数据验证状态
- 文档下载和预览

### 5. 合规管理
- 多维度合规检查
- 合规状态监控
- 文档管理和下载
- 到期提醒功能

## 设计系统

### 颜色主题
- **主色调**: 蓝色渐变 (#3b82f6 → #8b5cf6)
- **成功色**: 绿色 (#10b981)
- **警告色**: 橙色 (#f59e0b)
- **错误色**: 红色 (#ef4444)

### 组件样式
- **现代化卡片**: 圆角、阴影、悬停效果
- **渐变按钮**: 多色渐变背景
- **玻璃态效果**: 半透明背景和模糊效果
- **流畅动画**: 基于 Framer Motion 的过渡动画

## 开发指南

### 添加新组件
1. 在 `components/` 目录下创建组件文件
2. 使用 TypeScript 和现代 React Hooks
3. 遵循现有的设计系统规范
4. 添加适当的动画效果

### 样式规范
- 使用 Tailwind CSS 类名
- 遵循移动优先的响应式设计
- 使用 CSS 变量支持主题切换
- 保持一致的间距和字体大小

### 状态管理
- 使用 React Hooks 进行本地状态管理
- 使用 Wagmi 进行 Web3 状态管理
- 避免不必要的全局状态

## 部署

### Vercel 部署
1. 连接 GitHub 仓库到 Vercel
2. 配置环境变量
3. 自动部署

### 其他平台
1. 运行 `npm run build`
2. 将 `out` 目录部署到静态托管服务

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证

MIT License
