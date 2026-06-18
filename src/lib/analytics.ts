// ============================================================
// Analytics 工具函数 - Session ID 管理
// ============================================================

const SESSION_KEY = "ai_hiring_session_id";

/** 生成一个 UUID v4 风格的随机 ID */
export function generateSessionId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback: 手动生成 UUID v4
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** 从 sessionStorage 获取或创建 Session ID */
export function getSessionId(): string {
  if (typeof window === "undefined") {
    return "";
  }

  const existing = sessionStorage.getItem(SESSION_KEY);
  if (existing) {
    return existing;
  }

  const newId = generateSessionId();
  sessionStorage.setItem(SESSION_KEY, newId);
  return newId;
}
