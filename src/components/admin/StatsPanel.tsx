'use client';

// ============================================================
// 数据概览面板 - 统计数据与图表
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import {
  Eye,
  Users,
  Briefcase,
  Building2,
  MousePointerClick,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface DailyStat {
  date: string;
  page_views: number;
  unique_visitors: number;
}

interface JobClickItem {
  job_id: string;
  job_title: string;
  company_name: string;
  click_count: number;
}

interface StatsData {
  total_pv: number;
  total_uv: number;
  total_jobs: number;
  total_companies: number;
  daily_stats: DailyStat[];
  job_clicks: JobClickItem[];
}

type RangeType = 'today' | '7days' | 'all';

export default function StatsPanel() {
  const [range, setRange] = useState<RangeType>('7days');
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/stats?range=${range}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const ranges: { key: RangeType; label: string }[] = [
    { key: 'today', label: '今日' },
    { key: '7days', label: '近7天' },
    { key: 'all', label: '全部' },
  ];

  const top10Clicks = data?.job_clicks.slice(0, 10) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">数据概览</h2>
        <div className="flex gap-1 bg-[#1A1A1A] rounded-lg p-1 border border-white/5">
          {ranges.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                range === r.key
                  ? 'bg-blue-600 text-white'
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Eye className="w-5 h-5" />}
          label="页面浏览 (PV)"
          value={data?.total_pv ?? 0}
          loading={loading}
          colorClass="bg-blue-500/10 text-blue-400 border-blue-500/20"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          label="独立访客 (UV)"
          value={data?.total_uv ?? 0}
          loading={loading}
          colorClass="bg-green-500/10 text-green-400 border-green-500/20"
        />
        <StatCard
          icon={<Briefcase className="w-5 h-5" />}
          label="活跃岗位"
          value={data?.total_jobs ?? 0}
          loading={loading}
          colorClass="bg-purple-500/10 text-purple-400 border-purple-500/20"
        />
        <StatCard
          icon={<Building2 className="w-5 h-5" />}
          label="活跃公司"
          value={data?.total_companies ?? 0}
          loading={loading}
          colorClass="bg-orange-500/10 text-orange-400 border-orange-500/20"
        />
      </div>

      {/* PV/UV 趋势图 */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-base font-semibold text-white mb-6">浏览趋势</h3>
        {loading ? (
          <div className="h-[300px] flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : data?.daily_stats && data.daily_stats.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.daily_stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="date"
                stroke="rgba(255,255,255,0.3)"
                tick={{ fontSize: 12 }}
                tickFormatter={(val) => {
                  const d = new Date(val);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
              />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1A1A',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#F5F5F7',
                  fontSize: '13px',
                }}
              />
              <Line
                type="monotone"
                dataKey="page_views"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={false}
                name="PV"
              />
              <Line
                type="monotone"
                dataKey="unique_visitors"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
                name="UV"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-white/30 text-sm">
            暂无数据
          </div>
        )}
      </div>

      {/* 岗位点击 Top 10 */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-base font-semibold text-white mb-6 flex items-center gap-2">
          <MousePointerClick className="w-5 h-5 text-blue-400" />
          岗位点击 TOP 10
        </h3>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-white/[0.03] rounded-lg animate-pulse" />
            ))}
          </div>
        ) : top10Clicks.length > 0 ? (
          <div className="space-y-2">
            {top10Clicks.map((item, index) => (
              <div
                key={item.job_id}
                className="flex items-center gap-4 py-3 px-4 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
              >
                <span className="text-sm font-semibold text-white/30 w-6">
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{item.job_title}</p>
                  <p className="text-xs text-white/30">{item.company_name}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 text-blue-400/70" />
                  <span className="text-sm font-medium text-blue-400">
                    {item.click_count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-white/30 text-sm">暂无点击数据</div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  loading,
  colorClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  loading: boolean;
  colorClass: string;
}) {
  return (
    <div className="glass-card rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-white/40 mb-2">{label}</p>
          {loading ? (
            <div className="h-8 w-16 bg-white/[0.05] rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colorClass}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
