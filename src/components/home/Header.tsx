"use client";

import { motion } from "framer-motion";

interface HeaderProps {
  title: string;
  subtitle: string;
}

/** 首页 Hero 区域 — 渐变标题 + 光晕背景 + 入场动画 */
export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <section className="relative flex flex-col items-center justify-center pt-28 pb-20 px-4 overflow-hidden">
      {/* 背景径向光晕 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[400px] bg-accent-blue-glow rounded-full blur-[120px] animate-glow-pulse" />
      </div>

      {/* 顶部装饰光点 */}
      <motion.div
        className="absolute top-20 left-1/4 w-2 h-2 bg-accent-blue rounded-full opacity-60"
        animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.5, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-32 right-1/4 w-1.5 h-1.5 bg-accent-cyan rounded-full opacity-50"
        animate={{ opacity: [0.2, 0.7, 0.2], scale: [1, 1.8, 1] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      />
      <motion.div
        className="absolute bottom-32 left-1/3 w-1 h-1 bg-accent-indigo rounded-full opacity-40"
        animate={{ opacity: [0.2, 0.6, 0.2], scale: [1, 2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
      />

      {/* 标题 */}
      <motion.h1
        className="relative text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-center leading-tight"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <span className="bg-gradient-to-b from-white via-white to-accent-blue/60 bg-clip-text text-transparent">
          {title}
        </span>
      </motion.h1>

      {/* 副标题 */}
      <motion.p
        className="mt-6 text-lg sm:text-xl text-text-secondary text-center max-w-2xl leading-relaxed"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
      >
        {subtitle}
      </motion.p>

      {/* 底部分隔光晕 */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[1px] bg-gradient-to-r from-transparent via-accent-blue/30 to-transparent" />
    </section>
  );
}
