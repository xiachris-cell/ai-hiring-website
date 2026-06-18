'use client';

// ============================================================
// 公司管理面板
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Building2,
  X,
} from 'lucide-react';

interface Company {
  id: string;
  name: string;
  logo_url: string | null;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export default function CompaniesPanel() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/companies');
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
      }
    } catch (error) {
      console.error('Failed to fetch companies:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const resetForm = () => {
    setName('');
    setLogoUrl('');
    setDescription('');
    setSortOrder(0);
    setIsActive(true);
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (company: Company) => {
    setName(company.name);
    setLogoUrl(company.logo_url || '');
    setDescription(company.description);
    setSortOrder(company.sort_order);
    setIsActive(company.is_active);
    setEditingId(company.id);
    setShowModal(true);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setLogoUrl(data.url);
      } else {
        alert('上传失败');
      }
    } catch {
      alert('上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('公司名称不能为空');
      return;
    }

    setSaving(true);
    try {
      const body = {
        name: name.trim(),
        logo_url: logoUrl || null,
        description,
        sort_order: sortOrder,
        is_active: isActive,
      };

      const url = editingId
        ? `/api/admin/companies/${editingId}`
        : '/api/admin/companies';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setShowModal(false);
        resetForm();
        fetchCompanies();
      } else {
        const err = await res.json();
        alert(err.error || '保存失败');
      }
    } catch {
      alert('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该公司吗？相关岗位也会被删除。')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/companies/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchCompanies();
      } else {
        alert('删除失败');
      }
    } catch {
      alert('删除失败');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">公司管理</h2>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加公司
        </button>
      </div>

      {/* 公司列表 */}
      {companies.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <Building2 className="w-12 h-12 text-white/10 mx-auto mb-4" />
          <p className="text-white/30 text-sm">暂无公司数据，点击上方按钮添加</p>
        </div>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">Logo</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">名称</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">描述</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">排序</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">状态</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-white/30 uppercase">操作</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr key={company.id} className="border-b border-white/[0.02] hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      {company.logo_url ? (
                        <img
                          src={company.logo_url}
                          alt={company.name}
                          className="w-10 h-10 rounded-lg object-cover bg-[#1A1A1A]"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/[0.05] flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-white/20" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white font-medium">{company.name}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white/40 truncate block max-w-[200px]">
                        {company.description}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white/60">{company.sort_order}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          company.is_active
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-white/[0.05] text-white/30'
                        }`}
                      >
                        {company.is_active ? '启用' : '禁用'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(company)}
                          className="p-2 rounded-lg hover:bg-white/[0.05] text-white/40 hover:text-blue-400 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(company.id)}
                          disabled={deletingId === company.id}
                          className="p-2 rounded-lg hover:bg-white/[0.05] text-white/40 hover:text-red-400 transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 添加/编辑模态框 */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-lg glass-card rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                {editingId ? '编辑公司' : '添加公司'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-white/[0.05] text-white/40 hover:text-white/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <ModalField label="公司名称">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="输入公司名称"
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all"
                />
              </ModalField>

              <ModalField label="Logo">
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="Logo URL 或上传"
                      className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all"
                    />
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUpload(file);
                    }}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white/60 text-sm hover:bg-white/[0.08] transition-colors disabled:opacity-50 flex-shrink-0"
                  >
                    <Upload className="w-4 h-4" />
                    {uploading ? '...' : '上传'}
                  </button>
                </div>
                {logoUrl && (
                  <img src={logoUrl} alt="预览" className="mt-2 w-16 h-16 rounded-lg object-cover border border-white/10" />
                )}
              </ModalField>

              <ModalField label="描述">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="公司描述"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all resize-none"
                />
              </ModalField>

              <div className="grid grid-cols-2 gap-4">
                <ModalField label="排序">
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white focus:border-blue-500/50 outline-none transition-all"
                  />
                </ModalField>

                <ModalField label="状态">
                  <label className="flex items-center gap-3 py-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-5 h-5 rounded bg-[#1A1A1A] border-white/20 text-blue-600 focus:ring-blue-500/30"
                    />
                    <span className="text-sm text-white/70">启用</span>
                  </label>
                </ModalField>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 rounded-xl border border-white/10 text-white/60 text-sm hover:bg-white/[0.05] transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors disabled:opacity-50"
              >
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ModalField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm text-white/50 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
