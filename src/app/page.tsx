// ============================================================
// 前台首页 - AI 公司招聘展示
// 使用 Server Component 获取数据 + Client Component 渲染交互
// ============================================================

import { supabase } from "@/lib/supabase";
import type { SiteConfig, Company, Job } from "@/types";
import HomePageClient from "@/components/home/HomePageClient";

// 强制动态渲染，确保数据实时更新
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  // 并行获取站点配置、公司列表和岗位列表
  const [configRes, companiesRes, jobsRes] = await Promise.all([
    supabase.from("site_config").select("*").single(),
    supabase
      .from("companies")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("jobs")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  const config: SiteConfig = configRes.data || {
    id: 1,
    site_title: "AI Startup Company Hiring",
    site_subtitle: "岗位投递联系VX：Chris-BY999",
    contact_email: "15210520292@163.com",
    feishu_qr_url: null,
    wechat_qr_url: null,
    created_at: "",
    updated_at: "",
  };

  const companies: Company[] = (companiesRes.data || []) as Company[];
  const jobs: Job[] = (jobsRes.data || []) as Job[];

  // 将岗位按公司分组
  const companyJobsMap: Record<string, Job[]> = {};
  jobs.forEach((job) => {
    if (!companyJobsMap[job.company_id]) {
      companyJobsMap[job.company_id] = [];
    }
    companyJobsMap[job.company_id].push(job);
  });

  return (
    <HomePageClient
      config={config}
      companies={companies}
      companyJobsMap={companyJobsMap}
    />
  );
}
