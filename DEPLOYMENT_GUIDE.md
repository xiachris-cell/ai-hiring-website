# AI 招聘展示网站 — 完整部署指南

> 本指南面向零基础用户，按步骤操作即可完成部署。
> 全程免费（Vercel 免费套餐 + Supabase 免费套餐）

---

## 目录

1. [前置准备](#一前置准备)
2. [Supabase 后端配置](#二supabase-后端配置)
3. [本地开发运行](#三本地开发运行)
4. [部署到 Vercel](#四部署到-vercel)
5. [域名绑定与 HTTPS](#五域名绑定与-https)
6. [免费额度说明](#六免费额度说明)
7. [后台管理使用指南](#七后台管理使用指南)

---

## 一、前置准备

### 需要注册的账号

| 平台 | 用途 | 注册地址 |
|------|------|----------|
| Supabase | 数据库 + 文件存储 | https://supabase.com |
| Vercel | 网站托管部署 | https://vercel.com |
| GitHub | 代码托管（Vercel 需要） | https://github.com |

> 如果你已有这些账号，跳过注册步骤。

### 准备代码

将本项目代码上传到你的 GitHub 仓库：
1. 在 GitHub 新建一个仓库（如 `ai-hiring-website`）
2. 将 `/Users/chris/WorkBuddy/2026-06-13-21-23-52/ai-hiring-website/` 目录下的所有文件推送到 GitHub

```bash
cd /Users/chris/WorkBuddy/2026-06-13-21-23-52/ai-hiring-website
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/你的用户名/ai-hiring-website.git
git push -u origin main
```

---

## 二、Supabase 后端配置

### Step 1：创建 Supabase 项目

1. 登录 https://supabase.com
2. 点击 **"New Project"**
3. 填写：
   - **Name**：`ai-hiring-website`（可随意）
   - **Database Password**：设置一个强密码（**务必记住！**）
   - **Region**：选择 `Northeast Asia (Seoul)` 或 `Singapore`（离中国最近）
4. 点击 **"Create new project"**，等待 2 分钟左右

### Step 2：获取 API 密钥

项目创建完成后：

1. 在左侧边栏点击 **"Project Settings"**（齿轮图标）
2. 点击 **"API"**
3. 复制以下两个值（**不要分享给他人！**）：

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx
```

4. 在同一页面，点击 **"service_role key (secret)"** 旁边的 "Reveal" 按钮
5. 复制 **service_role key**（**这是超级密钥，切勿在前端使用！**）：

```
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx
```

### Step 3：创建数据库表

1. 在左侧边栏点击 **"SQL Editor"**
2. 点击 **"New query"**
3. 打开本项目中的 `sql/schema.sql` 文件（路径：`ai-hiring-website/sql/schema.sql`）
4. 复制全部内容，粘贴到 SQL Editor 中
5. **重要**：如果你想使用示例数据，请确保 `sql/schema.sql` 末尾的示例 `INSERT` 语句没有注释掉
6. 点击 **"Run"** 按钮执行

执行成功后，你应该看到：
- `site_config` 表：1 行（默认站点配置）
- `companies` 表：3 行（示例公司：DeepSeek、Moonshot AI、Zhipu AI）
- `jobs` 表：8 行（示例岗位）
- `page_views` 表：空
- `job_clicks` 表：空

### Step 4：创建存储桶（用于上传二维码/Logo）

1. 在左侧边栏点击 **"Storage"**
2. 点击 **"Create a new bucket"**
3. 填写：
   - **Name**：`public-assets`
   - ✅ 勾选 **"Public bucket"**（重要！否则图片无法显示）
4. 点击 **"Create bucket"**

### Step 5：配置存储桶访问策略

1. 在 Storage 页面，点击刚刚创建的 `public-assets` 桶
2. 点击右上角 **"Policies"** 标签
3. 点击 **"Create a new policy"**
4. 选择 **"For full customization"**，填写：
   - **Policy name**：`Public read access`
   - **Allowed operation**：`SELECT`
   - **Target roles**：留空（匿名用户）
   - **Policy definition**：`true`（允许所有人读取）
   - 点击 **"Use policy"**
5. 再创建一个策略：
   - **Policy name**：`Authenticated insert`
   - **Allowed operation**：`INSERT`
   - **Policy definition**：`true`
   - 点击 **"Use policy"**

> 简化方案：也可以点击 **"Get started quickly"** → 对 `public-assets` 桶选择 **"Enable access for everyone"**（仅演示用，生产环境请限制写入权限）

---

## 三、本地开发运行

### Step 1：配置环境变量

1. 复制 `.env.local.example` 为 `.env.local`：
   ```bash
   cp .env.local.example .env.local
   ```
2. 编辑 `.env.local`，填入你在 Step 2 中获取的值：

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_anon_key
SUPABASE_SERVICE_ROLE_KEY=你的_service_role_key
ADMIN_USERNAME=admin
ADMIN_PASSWORD=你的后台登录密码（请修改为强密码！）
JWT_SECRET=一段随机字符串（如：ai-hiring-secret-2026-xxxxx）
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Step 2：安装依赖并运行

```bash
cd ai-hiring-website
npm install
npm run dev
```

浏览器访问 **http://localhost:3000** 即可看到招聘网站首页。

访问 **http://localhost:3000/admin/login** 进入后台登录页面。

---

## 四、部署到 Vercel

### Step 1：推送代码到 GitHub

确保代码已推送到 GitHub 仓库（参见第一节）。

### Step 2：在 Vercel 中导入项目

1. 登录 https://vercel.com
2. 点击 **"Add New..."** → **"Project"**
3. 选择 **"Import Git Repository"**
4. 找到并选择你的 `ai-hiring-website` 仓库
5. 点击 **"Import"**

### Step 3：配置环境变量

在 Vercel 的 "Configure Project" 页面：

1. 展开 **"Environment Variables"** 部分
2. 逐一添加以下环境变量（值与本地 `.env.local` 中相同）：

| Name | Value | Note |
|------|-------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | 从 Supabase 复制 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbG...` | 从 Supabase 复制 |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbG...` | 从 Supabase 复制（保密！） |
| `ADMIN_USERNAME` | `admin` | 后台登录用户名 |
| `ADMIN_PASSWORD` | `你的密码` | 后台登录密码 |
| `JWT_SECRET` | `随机字符串` | 用于签名登录 Token |
| `NEXT_PUBLIC_SITE_URL` | `https://你的域名.vercel.app` | 部署后再填，或先填 `https://your-app.vercel.app` |

3. 每个变量添加后点击 **"Add"**
4. 对于所有变量，**务必在底部勾选所有环境**（Production、Preview、Development）

### Step 4：部署

1. 滚动到页面底部，点击 **"Deploy"** 按钮
2. Vercel 将开始构建和部署（约 2-3 分钟）
3. 部署成功后，你会看到一个 **"Congratulations!"** 页面
4. 点击 **"Visit"** 按钮即可访问你的网站！

### Step 5：补充配置 `NEXT_PUBLIC_SITE_URL`

部署成功后：
1. 进入 Vercel 项目设置 → **"Settings"** → **"Environment Variables"**
2. 编辑 `NEXT_PUBLIC_SITE_URL`，将其值改为你的 Vercel 域名（如 `https://ai-hiring.vercel.app`）
3. 点击 **"Save"**
4. 回到 **"Deployments"** 页面，点击最新部署右侧的 **"..."** → **"Redeploy"**

---

## 五、域名绑定与 HTTPS

### 使用 Vercel 默认域名（最简单）

Vercel 会自动为你的项目分配一个 `xxx.vercel.app` 域名，并自动配置 HTTPS 证书。**无需任何额外操作。**

### 绑定自定义域名（可选）

如果你有自己的域名（如 `hiring.yourdomain.com`）：

1. 在 Vercel 项目中，进入 **"Settings"** → **"Domains"**
2. 输入你想绑定的域名，点击 **"Add"**
3. Vercel 会显示需要配置的 DNS 记录：

   **方式 A — ANAME/CNAME（推荐）**：
   - 在域名服务商（如阿里云、腾讯云、Cloudflare）的 DNS 设置中
   - 添加一条 CNAME 记录：
     ```
     Type: CNAME
     Name: hiring（或你要的子域名）
     Value: cname.vercel-dns.com
     ```

   **方式 B — A Record（使用根域名时）**：
   - 添加 A 记录：
     ```
     Type: A
     Name: @
     Value: 76.76.21.21
     ```

4. 保存 DNS 记录后，回到 Vercel 页面，等待 DNS 生效（几分钟到 24 小时不等）
5. Vercel 会自动为你的自定义域名配置 **免费 HTTPS 证书**（Let's Encrypt）

---

## 六、免费额度说明

### Supabase 免费套餐（Free Tier）

| 资源 | 免费额度 | 说明 |
|------|----------|------|
| 数据库存储空间 | 500 MB | 对招聘网站足够使用 |
| 文件存储（Storage） | 1 GB | 二维码/Logo 图片用量很小 |
| 月活跃用户（MAU） | 500 | 登录用户数，招聘网站通常远低于此 |
| 带宽 | 5 GB/月 | |
| 实时连接 | 200 | |

### Vercel 免费套餐（Hobby）

| 资源 | 免费额度 | 说明 |
|------|----------|------|
| 部署次数 | 无限 | |
| 带宽 | 100 GB/月 | |
| 构建时长 | 100 小时/月 | |
| Serverless 函数调用 | 100 GB-hours/月 | |
| 自定义域名 | 支持 | 免费 HTTPS |

### 保持在免费额度内的建议

- ✅ 不上传过大的图片（二维码建议 < 500KB）
- ✅ 使用 Supabase CDN 加速图片访问
- ✅ 不需要配置额外的付费服务

---

## 七、后台管理使用指南

### 访问后台

1. 访问 `https://你的域名.vercel.app/admin/login`
2. 输入用户名和密码（在环境变量 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 中配置）
3. 点击登录

### 功能说明

| 模块 | 功能 |
|------|------|
| **数据概览** | 查看 PV/UV 统计、岗位点击排行、近 7 天访问趋势图 |
| **站点配置** | 修改首页标题、副标题、联系邮箱，上传飞书/微信二维码 |
| **公司管理** | 新增/编辑/删除公司，调整排序，上传公司 Logo |
| **岗位管理** | 按公司筛选，新增/编辑/删除岗位，填写所有岗位字段 |

### 修改管理员密码

1. 在 Vercel 项目设置中，修改 `ADMIN_PASSWORD` 环境变量的值
2. 触发重新部署（Redeploy）

---

## 八、常见问题

### Q：构建失败，报错 `fetch failed`？
A：检查 `.env.local` 中的 `NEXT_PUBLIC_SUPABASE_URL` 是否正确。本地构建时需要能连接到 Supabase。也可以设置 `NEXT_PUBLIC_SUPABASE_URL` 为真实地址后再构建。

### Q：图片上传失败？
A：检查 Supabase Storage 的 Policies 是否配置正确，确保 `public-assets` 桶设置了允许 INSERT 的策略。

### Q：后台登录后跳转回登录页？
A：检查 `JWT_SECRET` 环境变量是否设置，且前后端一致。

### Q：如何备份数据？
A：在 Supabase 项目 → "Database" → "Backups"（免费套餐每日自动备份保留 1 天，建议手动导出 SQL）

---

## 项目文件结构

```
ai-hiring-website/
├── src/
│   ├── app/                    # Next.js App Router 页面
│   │   ├── page.tsx           # 前台首页（Server Component）
│   │   ├── layout.tsx         # 全局布局
│   │   ├── globals.css        # 全局样式
│   │   ├── admin/
│   │   │   ├── login/        # 后台登录页
│   │   │   └── dashboard/    # 后台管理主页
│   │   └── api/              # API 路由
│   │       ├── auth/          # 登录/登出/验证
│   │       ├── track/         # PV/UV 统计
│   │       └── admin/         # 后台管理 API
│   ├── components/
│   │   ├── home/             # 前台组件
│   │   └── admin/            # 后台组件
│   ├── lib/                  # 工具库
│   └── types/                # TypeScript 类型定义
├── sql/
│   └── schema.sql            # 数据库建表 SQL
├── public/                   # 静态资源
├── .env.local.example        # 环境变量模板
├── package.json
├── next.config.js
└── tailwind.config.ts
```

---

*部署指南版本：2026-06*
