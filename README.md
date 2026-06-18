# AI 公司招聘展示网站

> 暗色科技风 · 支持后台管理 · 部署即用

一个面向 AI 创业公司的招聘信息展示平台，支持多公司、多岗位管理，内置访问统计和后台管理系统。

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Stack](https://img.shields.io/badge/Supabase-PostgreSQL-green) ![Stack](https://img.shields.io/badge/Vercel-Deployed-000) ![Stack](https://img.shields.io/badge/Tailwind-CSS-38B2AC)

---

## ✨ 功能特性

### 前台展示
- 🎨 **暗色科技风设计** — 纯黑背景 + 光晕效果，参考 Apple / Linear / Vercel 风格
- 🏢 **多公司展示** — 按公司分模块，公司 Logo + 简介 + 岗位列表
- 💼 **岗位卡片交互** — PC 端悬停弹出详情，移动端点击手风琴展开
- 📱 **完全响应式** — 兼容 PC / 平板 / 手机
- 📊 **访问统计** — PV / UV 自动追踪，岗位点击统计

### 后台管理
- 🔐 **账号密码登录** — JWT 鉴权，Token 存于 HttpOnly Cookie
- ⚙️ **站点配置** — 修改标题、副标题、联系方式、上传二维码
- 🏢 **公司管理** — 新增 / 编辑 / 删除公司，调整排序
- 💼 **岗位管理** — 完整岗位字段编辑，支持富文本亮点说明
- 📈 **数据统计** — 访问量图表、岗位点击排行、按时间筛选

---

## 🛠 技术栈

| 类型 | 技术 |
|------|------|
| 前端框架 | Next.js 14 (App Router) + React 18 + TypeScript |
| 样式 | Tailwind CSS + Framer Motion 动画 |
| 后端 & 数据库 | Supabase (PostgreSQL + Realtime + Storage) |
| 图表 | Recharts |
| 部署 | Vercel |
| 认证 | JWT (jose) + HttpOnly Cookie |

---

## 🚀 快速开始

### 1. 安装依赖

```bash
cd ai-hiring-website
npm install
```

### 2. 配置环境变量

复制 `.env.local.example` 为 `.env.local`，填入你的 Supabase 凭证：

```bash
cp .env.local.example .env.local
# 编辑 .env.local
```

### 3. 初始化数据库

在 [Supabase SQL Editor](https://supabase.com/dashboard) 中执行 `sql/schema.sql` 文件内容。

### 4. 本地运行

```bash
npm run dev
# 访问 http://localhost:3000
# 后台访问 http://localhost:3000/admin/login
```

---

## 📦 部署到 Vercel

详细步骤请查看 **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)**（内含分步截图级教程）。

一分钟速览：

1. 将代码推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入仓库
3. 配置环境变量（从 Supabase 获取）
4. 点击 Deploy，等待 2 分钟
5. 🎉 网站上线！

---

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # 前台首页
│   ├── layout.tsx         # 全局布局
│   ├── globals.css        # 全局样式
│   ├── middleware.ts       # 后台路由保护
│   ├── admin/
│   │   ├── login/        # 后台登录页
│   │   └── dashboard/    # 后台管理主页
│   └── api/              # API 路由
│       ├── auth/          # 登录/登出/验证
│       ├── track/         # PV/UV 统计
│       └── admin/         # 后台管理 API
├── components/
│   ├── home/             # 前台组件
│   └── admin/            # 后台组件
├── lib/                  # 工具库
└── types/                # TypeScript 类型
```

---

## 🔑 后台默认账号

| 字段 | 值 |
|------|-----|
| 用户名 | 在 `ADMIN_USERNAME` 环境变量中设置 |
| 密码 | 在 `ADMIN_PASSWORD` 环境变量中设置 |

---

## 📋 待扩展功能（欢迎贡献）

- [ ] 岗位搜索 / 筛选
- [ ] 公司 Logo 上传后在列表中预览
- [ ] 拖拽排序公司 / 岗位
- [ ] 邮件提醒（新简历投递）
- [ ] 多语言支持

---

## 📄 协议

MIT License — 可自由使用、修改和分发。

---

*Built with ❤️ using Next.js + Supabase + Vercel*
