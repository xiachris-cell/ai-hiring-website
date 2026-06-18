"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MapPin, DollarSign, Award, GraduationCap, Users, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSessionId } from "@/lib/analytics";
import type { Job } from "@/types";

interface JobCardProps {
  job: Job;
  companyName: string;
}

/** 单张岗位卡片 — 桌面悬浮详情 / 移动端手风琴 */
export default function JobCard({ job, companyName }: JobCardProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // 检测移动端
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleClick = useCallback(() => {
    if (isMobile) {
      const newExpanded = !isExpanded;
      setIsExpanded(newExpanded);

      // 展开时发送点击追踪
      if (newExpanded) {
        const sessionId = getSessionId();
        if (sessionId) {
          fetch("/api/track/click", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              job_id: job.id,
              job_title: job.title,
              company_name: companyName,
              session_id: sessionId,
            }),
          }).catch(() => {});
        }
      }
    }
  }, [isMobile, isExpanded, job.id, job.title, companyName]);

  // Desktop: hover 控制弹窗
  const showDetail = isMobile ? isExpanded : isHovered;

  return (
    <div ref={cardRef} className="relative">
      {/* 卡片主体 */}
      <div
        className={cn(
          "glass-card rounded-xl p-5 cursor-pointer transition-all duration-300 select-none",
          "hover:translate-y-[-2px] hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]",
          showDetail && !isMobile && "ring-1 ring-accent-blue/30 shadow-[0_0_30px_rgba(59,130,246,0.15)]",
          isExpanded && isMobile && "ring-1 ring-accent-blue/20"
        )}
        onMouseEnter={() => !isMobile && setIsHovered(true)}
        onMouseLeave={() => !isMobile && setIsHovered(false)}
        onClick={handleClick}
      >
        {/* 标题行 */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h4 className="text-base sm:text-lg font-semibold text-text-primary leading-snug flex-1">
            {job.title}
          </h4>
          {job.highlights && (
            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-blue/10 border border-accent-blue/20 text-accent-blue text-xs whitespace-nowrap">
              <Sparkles className="w-3 h-3" />
              {job.highlights}
            </span>
          )}
        </div>

        {/* 标签行 */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge icon={<MapPin className="w-3 h-3" />} text={job.location} />
          <Badge icon={<DollarSign className="w-3 h-3" />} text={job.salary} />
          {job.experience && job.experience !== "不限" && (
            <Badge icon={<Award className="w-3 h-3" />} text={job.experience} />
          )}
        </div>

        {/* 移动端展开指示 */}
        {isMobile && (
          <div className="mt-2 text-xs text-text-muted">
            {isExpanded ? "点击收起" : "点击查看详情"}
          </div>
        )}
      </div>

      {/* 详情弹窗 — 桌面端悬浮在上方 */}
      {showDetail && !isMobile && (
        <div
          className="absolute bottom-full left-0 right-0 mb-3 z-20"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <DetailPanel job={job} />
        </div>
      )}

      {/* 详情面板 — 移动端手风琴展开 */}
      {showDetail && isMobile && (
        <div className="mt-2">
          <DetailPanel job={job} />
        </div>
      )}
    </div>
  );
}

/** 标签徽章 */
function Badge({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-lighter border border-border text-text-secondary text-xs">
      {icon}
      {text}
    </span>
  );
}

/** 详情面板 — 展示岗位全部信息 */
function DetailPanel({ job }: { job: Job }) {
  return (
    <div className="glass-card rounded-xl p-5 border border-border-light backdrop-blur-xl">
      {/* 薪资 */}
      <div className="flex items-center gap-2 text-text-primary mb-4">
        <DollarSign className="w-4 h-4 text-accent-blue" />
        <span className="font-semibold">{job.salary}</span>
        <span className="text-text-muted">|</span>
        <span className="text-text-secondary text-sm">{job.location}</span>
      </div>

      {/* 职责 */}
      {job.responsibilities && job.responsibilities.length > 0 && (
        <div className="mb-4">
          <h5 className="text-sm font-semibold text-text-primary mb-2">岗位职责</h5>
          <ul className="space-y-1.5">
            {job.responsibilities.map((item, i) => (
              <li key={i} className="text-sm text-text-secondary flex gap-2">
                <span className="text-accent-blue mt-1 shrink-0">&#8226;</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 要求 */}
      {job.requirements && job.requirements.length > 0 && (
        <div className="mb-4">
          <h5 className="text-sm font-semibold text-text-primary mb-2">任职要求</h5>
          <ul className="space-y-1.5">
            {job.requirements.map((item, i) => (
              <li key={i} className="text-sm text-text-secondary flex gap-2">
                <span className="text-accent-blue mt-1 shrink-0">&#8226;</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 其他信息 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-border">
        {job.experience && (
          <InfoItem icon={<Award className="w-3.5 h-3.5" />} label="经验" value={job.experience} />
        )}
        {job.education && (
          <InfoItem icon={<GraduationCap className="w-3.5 h-3.5" />} label="学历" value={job.education} />
        )}
        {job.headcount && (
          <InfoItem icon={<Users className="w-3.5 h-3.5" />} label="招聘人数" value={job.headcount} />
        )}
      </div>

      {job.highlights && (
        <div className="mt-3 pt-3 border-t border-border">
          <span className="inline-flex items-center gap-1.5 text-xs text-accent-blue">
            <Sparkles className="w-3 h-3" />
            {job.highlights}
          </span>
        </div>
      )}
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-text-muted">{icon}</span>
      <span className="text-text-muted">{label}:</span>
      <span className="text-text-secondary">{value}</span>
    </div>
  );
}
