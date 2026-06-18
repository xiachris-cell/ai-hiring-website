// ============================================================
// 数据模型类型定义
// ============================================================

/** 站点配置 */
export interface SiteConfig {
  id: number;
  site_title: string;
  site_subtitle: string;
  contact_email: string;
  feishu_qr_url: string | null;
  wechat_qr_url: string | null;
  created_at: string;
  updated_at: string;
}

/** 公司 */
export interface Company {
  id: string;
  name: string;
  logo_url: string | null;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  jobs?: Job[];
}

/** 岗位 - 与数据库结构匹配 */
export interface Job {
  id: string;
  company_id: string;
  title: string;
  location: string;
  salary: string;
  responsibilities: string[];
  requirements: string[];
  experience: string;
  education: string;
  headcount: string;
  highlights: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  company?: { name: string; logo_url: string | null };
  click_count?: number;
}

/** PV/UV 统计 */
export interface PageStat {
  date: string;
  page_views: number;
  unique_visitors: number;
}

/** 岗位点击统计 */
export interface JobClickStat {
  job_id: string;
  job_title: string;
  company_name: string;
  click_count: number;
}

/** 统计数据 */
export interface StatsSummary {
  total_pv: number;
  total_uv: number;
  total_jobs: number;
  total_companies: number;
}

/** 管理员 */
export interface AdminUser {
  username: string;
}

// ============================================================
// 工作地点选项
// ============================================================
export const LOCATION_OPTIONS = ["北京", "上海", "深圳"] as const;

// ============================================================
// 经验要求选项
// ============================================================
export const EXPERIENCE_OPTIONS = [
  "不限",
  "应届生",
  "1-3年",
  "3-5年",
  "5-10年",
  "10年以上",
] as const;

// ============================================================
// 学历要求选项
// ============================================================
export const EDUCATION_OPTIONS = [
  "不限",
  "大专",
  "本科",
  "硕士",
  "博士",
] as const;
