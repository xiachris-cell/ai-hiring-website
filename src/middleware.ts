// ============================================================
// Next.js Middleware - 保护后台管理路由
// ============================================================

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 只保护 /admin 路径（登录页除外）
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = request.cookies.get("admin_token")?.value;

    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    // 简单验证 token 是否存在（完整验证在 API route 中做）
    // 这里只做重定向保护，避免未登录用户直接访问 URL
    // 完整验证在客户端进行（dashboard page 中会调用 /api/auth/verify）
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
