// ============================================================
// /api/admin/stats - 管理后台统计数据
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

function getTimeFilter(range: string): { startDate: Date | null } {
  const now = new Date();

  switch (range) {
    case 'today': {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return { startDate: start };
    }
    case '7days': {
      const start = new Date(now);
      start.setDate(start.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      return { startDate: start };
    }
    case 'all':
    default: {
      return { startDate: null };
    }
  }
}

export async function GET(request: Request) {
  const auth = await requireAuth();
  if (auth instanceof Response) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7days';

    const supabase = createAdminClient();
    const { startDate } = getTimeFilter(range);

    // 构建 PV 查询
    let pvQuery = supabase.from('page_views').select('*', { count: 'exact', head: false });
    if (startDate) {
      pvQuery = pvQuery.gte('created_at', startDate.toISOString());
    }

    // 总 PV
    const { count: total_pv, error: pvError } = await supabase
      .from('page_views')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate ? startDate.toISOString() : '1970-01-01');

    if (pvError) {
      console.error('PV count error:', pvError);
    }

    // 总 UV（distinct session_id）
    // 使用 RPC 或子查询方式获取 distinct count
    let uvQuery = supabase.from('page_views').select('session_id');
    if (startDate) {
      uvQuery = uvQuery.gte('created_at', startDate.toISOString());
    }

    const { data: uvData, error: uvError } = await uvQuery;
    let total_uv = 0;
    if (uvData && !uvError) {
      const uniqueSessions = new Set(uvData.map((d) => d.session_id));
      total_uv = uniqueSessions.size;
    }

    // 每日统计（按日期分组）
    let daily_stats: Array<{ date: string; page_views: number; unique_visitors: number }> = [];

    const { data: dailyData, error: dailyError } = await supabase
      .from('page_views')
      .select('created_at, session_id')
      .gte('created_at', startDate ? startDate.toISOString() : '1970-01-01')
      .order('created_at', { ascending: true });

    if (dailyData && !dailyError) {
      const groupedByDate = new Map<string, { pv: number; sessions: Set<string> }>();

      for (const row of dailyData) {
        const date = new Date(row.created_at).toISOString().split('T')[0];
        if (!groupedByDate.has(date)) {
          groupedByDate.set(date, { pv: 0, sessions: new Set() });
        }
        const entry = groupedByDate.get(date)!;
        entry.pv++;
        entry.sessions.add(row.session_id);
      }

      daily_stats = Array.from(groupedByDate.entries())
        .map(([date, stats]) => ({
          date,
          page_views: stats.pv,
          unique_visitors: stats.sessions.size,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }

    // 岗位点击统计
    let clicksQuery = supabase.from('job_clicks').select('job_id, job_title, company_name');
    if (startDate) {
      clicksQuery = clicksQuery.gte('created_at', startDate.toISOString());
    }

    const { data: clicksData, error: clicksError } = await clicksQuery;

    const jobClicks: Array<{
      job_id: string;
      job_title: string;
      company_name: string;
      click_count: number;
    }> = [];

    if (clicksData && !clicksError) {
      const clickMap = new Map<string, { job_title: string; company_name: string; count: number }>();

      for (const row of clicksData) {
        const key = row.job_id;
        if (!clickMap.has(key)) {
          clickMap.set(key, {
            job_title: row.job_title || '',
            company_name: row.company_name || '',
            count: 0,
          });
        }
        clickMap.get(key)!.count++;
      }

      for (const [job_id, info] of clickMap.entries()) {
        jobClicks.push({
          job_id,
          job_title: info.job_title,
          company_name: info.company_name,
          click_count: info.count,
        });
      }

      jobClicks.sort((a, b) => b.click_count - a.click_count);
    }

    // 总岗位数和总活跃公司数
    const { count: totalJobs } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: totalCompanies } = await supabase
      .from('companies')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    return NextResponse.json({
      total_pv: total_pv || 0,
      total_uv,
      total_jobs: totalJobs || 0,
      total_companies: totalCompanies || 0,
      daily_stats,
      job_clicks: jobClicks,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
