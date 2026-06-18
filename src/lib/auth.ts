// ============================================================
// 认证工具函数 - JWT 验证
// ============================================================

import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { AdminUser } from '@/types';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-jwt-secret-do-not-use-in-production';
const COOKIE_NAME = 'admin_token';

function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(JWT_SECRET);
}

/**
 * 从请求 cookies 中验证 admin_token
 * 返回解析后的用户名，验证失败则返回 null
 */
export async function verifyAdminAuth(): Promise<AdminUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return null;
    }

    const { payload } = await jwtVerify(token, getSecretKey());
    const username = payload.username as string | undefined;

    if (!username) {
      return null;
    }

    return { username };
  } catch {
    return null;
  }
}

/**
 * 在 API route 中要求认证，未认证时返回 401 Response
 * 认证通过则返回 AdminUser
 */
export async function requireAuth(): Promise<AdminUser | Response> {
  const user = await verifyAdminAuth();
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return user;
}
