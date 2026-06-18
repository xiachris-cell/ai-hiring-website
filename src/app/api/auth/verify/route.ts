// ============================================================
// GET /api/auth/verify - 验证管理员登录状态
// ============================================================

import { verifyAdminAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  const user = await verifyAdminAuth();

  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({ authenticated: true, username: user.username });
}
