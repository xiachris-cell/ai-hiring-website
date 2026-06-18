// ============================================================
// /api/admin/companies/[id] - 单公司 CRUD
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

/**
 * PUT - 更新公司
 */
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth();
  if (auth instanceof Response) return auth;

  try {
    const body = await request.json();
    const { name, logo_url, description, sort_order, is_active } = body;

    if (!name) {
      return NextResponse.json({ error: '公司名称不能为空' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('companies')
      .update({
        name,
        logo_url: logo_url || null,
        description: description || '',
        sort_order: sort_order ?? 0,
        is_active: is_active ?? true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select('*')
      .single();

    if (error) {
      console.error('Update company error:', error);
      return NextResponse.json({ error: 'Failed to update company' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('PUT company error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE - 删除公司（级联删除相关岗位）
 */
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth();
  if (auth instanceof Response) return auth;

  try {
    const supabase = createAdminClient();

    // 先删除关联的岗位
    await supabase.from('jobs').delete().eq('company_id', params.id);

    // 再删除公司
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Delete company error:', error);
      return NextResponse.json({ error: 'Failed to delete company' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE company error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
