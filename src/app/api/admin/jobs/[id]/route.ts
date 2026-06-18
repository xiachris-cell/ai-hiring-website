// ============================================================
// /api/admin/jobs/[id] - 单岗位 CRUD
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

/**
 * PUT - 更新岗位
 */
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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
      .update({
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
        sort_order: sort_order ?? 0,
        is_active: is_active ?? true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select('*, company:companies(name)')
      .single();

    if (error) {
      console.error('Update job error:', error);
      return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('PUT job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE - 删除岗位
 */
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth();
  if (auth instanceof Response) return auth;

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Delete job error:', error);
      return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
