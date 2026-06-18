'use client';

// ============================================================
// 管理员仪表板页
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Settings,
  Building2,
  Briefcase,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import StatsPanel from '@/components/admin/StatsPanel';
import SiteConfigPanel from '@/components/admin/SiteConfigPanel';
import CompaniesPanel from '@/components/admin/CompaniesPanel';
import JobsPanel from '@/components/admin/JobsPanel';

type TabKey = 'stats' | 'site-config' | 'companies' | 'jobs';

interface Tab {
  key: TabKey;
  label: string;
  icon: React.ReactNode;
}

const tabs: Tab[] = [
  { key: 'stats', label: '数据概览', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'site-config', label: '站点配置', icon: <Settings className="w-5 h-5" /> },
  { key: 'companies', label: '公司管理', icon: <Building2 className="w-5 h-5" /> },
  { key: 'jobs', label: '岗位管理', icon: <Briefcase className="w-5 h-5" /> },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('stats');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/verify');
      if (res.ok) {
        setAuthenticated(true);
      } else {
        router.push('/admin/login');
      }
    } catch {
      router.push('/admin/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-white/40 text-sm">验证身份中...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return null; // Will redirect in useEffect
  }

  const renderPanel = () => {
    switch (activeTab) {
      case 'stats':
        return <StatsPanel />;
      case 'site-config':
        return <SiteConfigPanel />;
      case 'companies':
        return <CompaniesPanel />;
      case 'jobs':
        return <JobsPanel />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex">
      {/* 移动端遮罩 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 侧边栏 */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64
          bg-[#0D0D0D] border-r border-white/5
          flex flex-col
          transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* 侧边栏头部 */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4 text-blue-400" />
            </div>
            <span className="font-semibold text-white text-sm">管理后台</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/40 hover:text-white/80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 p-3 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setSidebarOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                ${
                  activeTab === tab.key
                    ? 'bg-blue-600/15 text-blue-400 ring-1 ring-blue-500/20'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/[0.03]'
                }
              `}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        {/* 底部操作 */}
        <div className="p-3 border-t border-white/5">
          {/* 用户信息 */}
          <div className="px-4 py-3 mb-2 rounded-xl bg-white/[0.02]">
            <p className="text-xs text-white/30">当前用户</p>
            <p className="text-sm text-white/70 font-medium">管理员</p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut className="w-5 h-5" />
            退出登录
          </button>
        </div>
      </aside>

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶栏（移动端菜单按钮） */}
        <header className="lg:hidden h-16 flex items-center px-4 border-b border-white/5 bg-[#0A0A0A]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/60 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="ml-4 font-semibold text-white text-sm">
            {tabs.find((t) => t.key === activeTab)?.label || '管理后台'}
          </span>
        </header>

        {/* 内容面板 */}
        <main className="flex-1 p-6 overflow-auto">
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
