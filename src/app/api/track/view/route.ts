// ============================================================
// POST /api/track/view - 记录页面访问
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { session_id, page_path } = body;

    if (!session_id || !page_path) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '';
    const userAgent = request.headers.get('user-agent') || '';

    const supabase = createAdminClient();

    await supabase.from('page_views').insert({
      session_id,
      page_path,
      ip_address: ip.split(',')[0].trim(),
      user_agent: userAgent,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Track view error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
