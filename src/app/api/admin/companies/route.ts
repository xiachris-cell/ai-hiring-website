// ============================================================
// /api/admin/companies - 公司管理
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

/**
 * GET - 获取所有公司（管理员视图，包含未激活）
 */
export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Fetch companies error:', error);
      return NextResponse.json({ error: 'Failed to fetch companies' }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error('GET companies error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST - 创建新公司
 */
export async function POST(request: Request) {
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
      .insert({
        name,
        logo_url: logo_url || null,
        description: description || '',
        sort_order: sort_order || 0,
        is_active: is_active ?? true,
      })
      .select('*')
      .single();

    if (error) {
      console.error('Create company error:', error);
      return NextResponse.json({ error: 'Failed to create company' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('POST company error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
