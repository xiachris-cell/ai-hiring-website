"use client";

import { useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Copy, Mail, Check, QrCode } from "lucide-react";

interface ContactSectionProps {
  email: string;
  feishuQrUrl: string | null;
  wechatQrUrl: string | null;
}

/** 联系方式区域 — 二维码 + 邮箱复制 */
export default function ContactSection({
  email,
  feishuQrUrl,
  wechatQrUrl,
}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  }, [email]);

  const hasQrCodes = feishuQrUrl || wechatQrUrl;

  return (
    <motion.section
      className="mx-auto max-w-6xl px-4 py-20"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <h2 className="text-2xl sm:text-3xl font-bold text-text-primary text-center mb-12">
        联系方式
      </h2>

      {hasQrCodes && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 max-w-2xl mx-auto">
          {feishuQrUrl && (
            <QrCodeCard
              imageUrl={feishuQrUrl}
              label="飞书"
              delay={0}
            />
          )}
          {wechatQrUrl && (
            <QrCodeCard
              imageUrl={wechatQrUrl}
              label="微信"
              delay={0.1}
            />
          )}
        </div>
      )}

      {!hasQrCodes && (
        <div className="glass-card rounded-2xl p-10 max-w-md mx-auto text-center mb-10">
          <QrCode className="w-10 h-10 text-text-muted mx-auto mb-3" />
          <p className="text-text-muted text-sm">
            暂未上传联系方式二维码
          </p>
        </div>
      )}

      {/* 邮箱 */}
      <div className="flex flex-col items-center gap-4">
        <a
          href={`mailto:${email}`}
          className="group flex items-center gap-3 text-text-secondary hover:text-accent-blue transition-colors"
        >
          <Mail className="w-5 h-5" />
          <span className="text-base">{email}</span>
        </a>

        <button
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-light border border-border hover:border-accent-blue/30 hover:bg-surface-lighter transition-all duration-200 text-text-secondary hover:text-text-primary text-sm"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-400" />
              <span className="text-green-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>复制邮箱</span>
            </>
          )}
        </button>
      </div>
    </motion.section>
  );
}

/** 单个二维码卡片 */
function QrCodeCard({
  imageUrl,
  label,
  delay,
}: {
  imageUrl: string;
  label: string;
  delay: number;
}) {
  return (
    <motion.div
      className="glass-card rounded-2xl p-6 flex flex-col items-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      <p className="text-text-secondary text-sm mb-4">{label}</p>
      <div className="bg-white rounded-xl p-3 w-48 h-48 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={`${label} 二维码`}
          className="w-full h-full object-contain"
          loading="lazy"
        />
      </div>
    </motion.div>
  );
}
