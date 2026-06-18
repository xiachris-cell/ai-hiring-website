"use client";

import type { SiteConfig, Company, Job } from "@/types";
import Header from "./Header";
import ContactSection from "./ContactSection";
import CompanySection from "./CompanySection";
import Footer from "./Footer";
import TrackView from "./TrackView";

interface HomePageClientProps {
  config: SiteConfig;
  companies: Company[];
  companyJobsMap: Record<string, Job[]>;
}

/** 首页客户端组件 — 组装所有子组件 */
export default function HomePageClient({
  config,
  companies,
  companyJobsMap,
}: HomePageClientProps) {
  return (
    <main className="relative min-h-screen">
      {/* 全局顶部光晕 */}
      <div className="fixed top-0 left-0 w-full h-[500px] pointer-events-none z-0 glow-bg" />

      {/* 内容层 */}
      <div className="relative z-10">
        <Header title={config.site_title} subtitle={config.site_subtitle} />

        {/* 公司列表 */}
        {companies
          .filter((c) => c.is_active)
          .map((company) => {
            const jobs = companyJobsMap[company.id] || [];
            if (jobs.length === 0) return null;
            return (
              <CompanySection
                key={company.id}
                company={company}
                jobs={jobs}
              />
            );
          })}

        {/* 联系方式 */}
        <ContactSection
          email={config.contact_email}
          feishuQrUrl={config.feishu_qr_url}
          wechatQrUrl={config.wechat_qr_url}
        />

        <Footer />
      </div>

      {/* 底部光晕 */}
      <div className="fixed bottom-0 left-0 w-full h-[400px] pointer-events-none z-0 glow-bg-bottom" />

      {/* 埋点追踪（不可见） */}
      <TrackView />
    </main>
  );
}
