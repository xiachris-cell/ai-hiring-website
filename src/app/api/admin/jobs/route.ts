// ============================================================
// /api/admin/jobs - 岗位管理
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

/**
 * GET - 获取所有岗位（含公司名称，管理员视图包含未激活）
 */
export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('jobs')
      .select('*, company:companies(name)')
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Fetch jobs error:', error);
      return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error('GET jobs error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST - 创建新岗位
 */
export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth instanceof Response) return auth;

  try {
    const body = await request.json();
    const {
      title,
      company_id,
      location,
      salary,
      responsibilities,
      requirements,
      experience,
      education,
      headcount,
      highlights,
      sort_order,
      is_active,
    } = body;

    if (!title || !company_id) {
      return NextResponse.json({ error: '岗位名称和所属公司不能为空' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('jobs')
      .insert({
        title,
        company_id,
        location: location || '',
        salary: salary || '',
        responsibilities: responsibilities || [],
        requirements: requirements || [],
        experience: experience || '不限',
        education: education || '不限',
        headcount: headcount || '',
        highlights: highlights || '',
        sort_order: sort_order || 0,
        is_active: is_active ?? true,
      })
      .select('*, company:companies(name)')
      .single();

    if (error) {
      console.error('Create job error:', error);
      return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('POST job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
