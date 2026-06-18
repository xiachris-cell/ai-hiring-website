// ============================================================
// Supabase 客户端模块
// 提供浏览器端（anon key）和服务端（service role key）两种客户端
// ============================================================

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * 浏览器端使用的 Supabase 客户端（受 RLS 限制）
 * 只能执行公开数据的读取操作
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * 服务端使用的 Supabase 客户端（拥有完整权限，绕过 RLS）
 * 仅在服务端（API Routes / Server Components / Server Actions）中使用
 */
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
