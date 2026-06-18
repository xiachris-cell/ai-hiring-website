"use client";

import { useEffect } from "react";
import { getSessionId } from "@/lib/analytics";

/** 页面浏览追踪 — 挂载时发送 PV 到 /api/track/view */
export default function TrackView() {
  useEffect(() => {
    const sessionId = getSessionId();
    if (!sessionId) return;

    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, page_path: "/" }),
    }).catch(() => {
      // 静默失败，不影响用户体验
    });
  }, []);

  return null;
}
