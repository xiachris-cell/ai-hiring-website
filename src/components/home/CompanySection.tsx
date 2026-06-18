"use client";

import { motion } from "framer-motion";
import type { Company, Job } from "@/types";
import JobCard from "./JobCard";

interface CompanySectionProps {
  company: Company;
  jobs: Job[];
}

/** 公司模块 — Logo + 名称 + 描述 + 岗位列表 */
export default function CompanySection({ company, jobs }: CompanySectionProps) {
  const activeJobs = jobs.filter((j) => j.is_active);

  if (activeJobs.length === 0) return null;

  return (
    <motion.section
      className="mx-auto max-w-4xl px-4 py-8"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="glass-card rounded-2xl p-6 sm:p-8 border-border-light">
        {/* 公司头部 */}
        <div className="flex items-center gap-4 mb-6">
          {company.logo_url ? (
            <div className="w-12 h-12 rounded-xl bg-surface-lighter border border-border flex items-center justify-center overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={company.logo_url}
                alt={company.name}
                className="w-8 h-8 object-contain"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center shrink-0">
              <span className="text-accent-blue font-bold text-lg">
                {company.name.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-text-primary">
              {company.name}
            </h3>
            {company.description && (
              <p className="text-text-secondary text-sm mt-1 line-clamp-2">
                {company.description}
              </p>
            )}
          </div>
        </div>

        {/* 岗位列表 */}
        <div className="space-y-3">
          {activeJobs.map((job) => (
            <JobCard key={job.id} job={job} companyName={company.name} />
          ))}
        </div>
      </div>
    </motion.section>
  );
}
