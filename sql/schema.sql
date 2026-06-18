-- ============================================================
-- AI 公司招聘展示网站 - 数据库 Schema
-- 在 Supabase SQL Editor 中执行此文件
-- ============================================================

-- 1. 站点配置表
CREATE TABLE IF NOT EXISTS site_config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  site_title TEXT NOT NULL DEFAULT 'AI Startup Company Hiring',
  site_subtitle TEXT NOT NULL DEFAULT '岗位投递联系VX：Chris-BY999',
  contact_email TEXT NOT NULL DEFAULT '15210520292@163.com',
  feishu_qr_url TEXT,
  wechat_qr_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 插入默认配置
INSERT INTO site_config (id, site_title, site_subtitle, contact_email)
VALUES (1, 'AI Startup Company Hiring', '岗位投递联系VX：Chris-BY999', '15210520292@163.com')
ON CONFLICT (id) DO NOTHING;

-- 2. 公司表
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 岗位表
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '北京',
  salary TEXT NOT NULL DEFAULT '面议',
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  requirements TEXT[] NOT NULL DEFAULT '{}',
  experience TEXT NOT NULL DEFAULT '不限',
  education TEXT NOT NULL DEFAULT '本科',
  headcount TEXT NOT NULL DEFAULT '',
  highlights TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 页面访问统计表
CREATE TABLE IF NOT EXISTS page_views (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  page_path TEXT NOT NULL DEFAULT '/',
  user_agent TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 岗位点击统计表
CREATE TABLE IF NOT EXISTS job_clicks (
  id BIGSERIAL PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  job_title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  session_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 索引
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_companies_sort ON companies(sort_order);
CREATE INDEX IF NOT EXISTS idx_companies_active ON companies(is_active);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_sort ON jobs(sort_order);
CREATE INDEX IF NOT EXISTS idx_jobs_active ON jobs(is_active);
CREATE INDEX IF NOT EXISTS idx_page_views_created ON page_views(created_at);
CREATE INDEX IF NOT EXISTS idx_job_clicks_created ON job_clicks(created_at);
CREATE INDEX IF NOT EXISTS idx_job_clicks_job ON job_clicks(job_id);

-- ============================================================
-- 更新时间的触发器函数
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 为 site_config 添加触发器
DROP TRIGGER IF EXISTS update_site_config_updated_at ON site_config;
CREATE TRIGGER update_site_config_updated_at
  BEFORE UPDATE ON site_config
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 companies 添加触发器
DROP TRIGGER IF EXISTS update_companies_updated_at ON companies;
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 为 jobs 添加触发器
DROP TRIGGER IF EXISTS update_jobs_updated_at ON jobs;
CREATE TRIGGER UPDATE_JOBS_UPDATED_AT
  BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Row Level Security（RLS）配置
-- ============================================================
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_clicks ENABLE ROW LEVEL SECURITY;

-- 公开读取策略（anon key 可读）
CREATE POLICY "Public read site_config" ON site_config FOR SELECT USING (true);
CREATE POLICY "Public read companies" ON companies FOR SELECT USING (is_active = true);
CREATE POLICY "Public read jobs" ON jobs FOR SELECT USING (is_active = true);

-- 插入策略（anon key 可写入统计）
CREATE POLICY "Public insert page_views" ON page_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert job_clicks" ON job_clicks FOR INSERT WITH CHECK (true);

-- ============================================================
-- 示例数据（可选，部署后可通过后台管理）
-- ============================================================

-- 示例公司 1
INSERT INTO companies (id, name, logo_url, description, sort_order) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'DeepSeek', NULL, '中国领先的通用人工智能公司，致力于打造下一代大语言模型。由幻方量化孵化，团队汇聚了来自全球顶尖科技公司的 AI 研究人才。', 1)
ON CONFLICT (id) DO NOTHING;

-- 示例公司 2
INSERT INTO companies (id, name, logo_url, description, sort_order) VALUES
  ('a0000000-0000-0000-0000-000000000002', 'Moonshot AI', NULL, '月之暗面 — 专注通用人工智能研究与产品化，旗下 Kimi Chat 是国内最受欢迎的 AI 助手之一。', 2)
ON CONFLICT (id) DO NOTHING;

-- 示例公司 3
INSERT INTO companies (id, name, logo_url, description, sort_order) VALUES
  ('a0000000-0000-0000-0000-000000000003', 'Zhipu AI', NULL, '智谱AI — 由清华大学技术成果转化，打造 GLM 系列大模型，致力于让机器像人一样思考。', 3)
ON CONFLICT (id) DO NOTHING;

-- 示例公司 1 的岗位
INSERT INTO jobs (company_id, title, location, salary, responsibilities, requirements, experience, education, headcount, highlights, sort_order) VALUES
  (
    'a0000000-0000-0000-0000-000000000001',
    '大模型算法研究员',
    '北京',
    '60-120K · 16薪 + 期权',
    ARRAY['负责大规模语言模型的预训练与微调研究', '探索模型架构创新与训练效率优化', '参与数据构建、评估体系设计与迭代', '撰写技术论文、参与顶级学术会议'],
    ARRAY['计算机、数学、统计等相关专业硕士及以上学历', '精通 PyTorch/TensorFlow，有大规模分布式训练经验', '在 NLP/CV/多模态等方向有顶级论文发表', '具备优秀的工程能力和代码规范意识'],
    '3-5年',
    '硕士',
    '5人',
    '深度参与 DeepSeek 下一代模型研发；提供一流 GPU 算力支持；灵活工作制；年度国际学术会议参会机会',
    1
  ),
  (
    'a0000000-0000-0000-0000-000000000001',
    'AI 基础设施工程师',
    '北京',
    '50-90K · 16薪',
    ARRAY['设计和开发大规模分布式训练系统', '优化 GPU 集群调度和资源利用率', '构建高性能推理服务架构', '开发内部 ML 工具链和平台'],
    ARRAY['计算机相关专业本科及以上学历', '精通 C++/Python，熟悉 CUDA 编程', '有大规模分布式系统开发经验', '熟悉 Kubernetes、Docker 等容器技术'],
    '3-5年',
    '本科',
    '3人',
    '自研万卡集群；参与从 0 到 1 的基础设施建设；顶级技术挑战',
    2
  ),
  (
    'a0000000-0000-0000-0000-000000000001',
    '前端开发工程师',
    '上海',
    '30-60K · 15薪',
    ARRAY['负责公司 AI 产品的前端开发', '构建高性能、可复用的前端组件库', '与设计和后端紧密协作，持续优化用户体验', '参与前端工程化建设'],
    ARRAY['计算机相关专业本科及以上学历', '精通 React/Vue 和 TypeScript', '熟悉前端性能优化和工程化实践', '有良好的审美和用户体验意识'],
    '1-3年',
    '本科',
    '2人',
    '参与千万级用户产品建设；扁平化管理；一线城市办公环境',
    3
  );

-- 示例公司 2 的岗位
INSERT INTO jobs (company_id, title, location, salary, responsibilities, requirements, experience, education, headcount, highlights, sort_order) VALUES
  (
    'a0000000-0000-0000-0000-000000000002',
    'NLP 算法工程师',
    '北京',
    '50-100K · 15薪 + 期权',
    ARRAY['参与 Kimi 大模型的 NLP 能力研发', '负责对话系统、文本生成方向的算法优化', '构建评估体系和数据飞轮', '跟踪前沿技术并推动落地'],
    ARRAY['计算机/AI 相关专业硕士及以上学历', '扎实的 NLP 和深度学习基础', '在对话系统或文本生成方向有实际项目经验', '有 ACL/EMNLP/NAACL 等论文发表优先'],
    '1-3年',
    '硕士',
    '4人',
    '核心产品团队；亿级用户触达；顶级薪酬竞争力；海外交流机会',
    1
  ),
  (
    'a0000000-0000-0000-0000-000000000002',
    '后端开发工程师',
    '上海',
    '35-65K · 15薪',
    ARRAY['负责 AI 产品后端服务的设计与开发', '构建高并发、高可用的服务架构', '参与 API 网关、消息队列等基础设施建设', '保障线上服务稳定性'],
    ARRAY['计算机相关专业本科及以上学历', '精通 Go/Java/Python 至少一种', '熟悉微服务架构和分布式系统设计', '有良好的系统设计和问题排查能力'],
    '3-5年',
    '本科',
    '3人',
    '技术氛围浓厚；大规模分布式系统实战；完善的导师制度',
    2
  );

-- 示例公司 3 的岗位
INSERT INTO jobs (company_id, title, location, salary, responsibilities, requirements, experience, education, headcount, highlights, sort_order) VALUES
  (
    'a0000000-0000-0000-0000-000000000003',
    '强化学习研究员',
    '北京',
    '50-100K · 16薪',
    ARRAY['研究 RLHF、DPO 等对齐技术', '探索基于强化学习的模型优化方法', '设计奖励模型和数据标注策略', '推动对齐技术的工程化落地'],
    ARRAY['计算机/数学/统计等相关专业博士优先', '精通强化学习理论基础', '有大模型对齐（Alignment）研究经验', '在 ICML/NeurIPS/ICLR 等顶会发表论文优先'],
    '不限',
    '博士',
    '2人',
    '清华系创业团队；学术氛围浓厚；充足的算力资源；产学研结合',
    1
  ),
  (
    'a0000000-0000-0000-0000-000000000003',
    '产品经理（AI 方向）',
    '深圳',
    '35-60K · 15薪',
    ARRAY['负责 AI 产品的需求分析和产品规划', '深入理解用户场景，定义产品功能和体验', '协调算法和工程团队推动产品落地', '跟踪行业动态和竞品分析'],
    ARRAY['本科及以上学历，3年以上产品经验', '对 AI/大模型有深入理解和热情', '优秀的数据分析能力和用户洞察力', '具备技术背景或与算法团队协作经验'],
    '3-5年',
    '本科',
    '2人',
    '参与定义下一代 AI 产品；核心决策权；快速成长空间；期权激励',
    2
  );
