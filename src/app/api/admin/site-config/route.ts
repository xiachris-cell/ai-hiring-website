// ============================================================
// /api/admin/site-config - 站点配置管理
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

/**
 * GET - 获取站点配置
 */
export async function GET() {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('site_config')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Fetch site config error:', error);
      return NextResponse.json({ error: 'Failed to fetch site config' }, { status: 500 });
    }

    return NextResponse.json(data || null);
  } catch (error) {
    console.error('GET site config error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PUT - 更新站点配置
 */
export async function PUT(request: Request) {
  const auth = await requireAuth();
  if (auth instanceof Response) return auth;

  try {
    const body = await request.json();
    const { site_title, site_subtitle, contact_email, feishu_qr_url, wechat_qr_url } = body;

    const supabase = createAdminClient();

    // 先查询是否存在配置
    const { data: existing } = await supabase
      .from('site_config')
      .select('id')
      .limit(1)
      .single();

    const updateData = {
      site_title,
      site_subtitle,
      contact_email,
      feishu_qr_url: feishu_qr_url || null,
      wechat_qr_url: wechat_qr_url || null,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (existing) {
      result = await supabase
        .from('site_config')
        .update(updateData)
        .eq('id', existing.id)
        .select('*')
        .single();
    } else {
      result = await supabase
        .from('site_config')
        .insert(updateData)
        .select('*')
        .single();
    }

    if (result.error) {
      console.error('Update site config error:', result.error);
      return NextResponse.json({ error: 'Failed to update site config' }, { status: 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('PUT site config error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
