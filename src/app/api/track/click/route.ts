// ============================================================
// POST /api/track/click - 记录岗位点击
// ============================================================

import { createAdminClient } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { job_id, job_title, company_name, session_id } = body;

    if (!job_id || !session_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = createAdminClient();

    await supabase.from('job_clicks').insert({
      job_id,
      job_title: job_title || '',
      company_name: company_name || '',
      session_id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Track click error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
