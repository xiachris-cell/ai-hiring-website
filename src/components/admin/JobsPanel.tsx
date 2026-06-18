'use client';

// ============================================================
// 岗位管理面板
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Briefcase,
  X,
  Filter,
} from 'lucide-react';
import { LOCATION_OPTIONS, EXPERIENCE_OPTIONS, EDUCATION_OPTIONS } from '@/types';

interface Company {
  id: string;
  name: string;
}

interface JobItem {
  id: string;
  title: string;
  company_id: string;
  location: string;
  salary: string;
  responsibilities: string[];
  requirements: string[];
  experience: string;
  education: string;
  headcount: string;
  highlights: string;
  sort_order: number;
  is_active: boolean;
  company?: { name: string };
}

export default function JobsPanel() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [companyFilter, setCompanyFilter] = useState('all');

  // Form state
  const [title, setTitle] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [experience, setExperience] = useState('不限');
  const [education, setEducation] = useState('不限');
  const [headcount, setHeadcount] = useState('');
  const [highlights, setHighlights] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [jobsRes, companiesRes] = await Promise.all([
        fetch('/api/admin/jobs'),
        fetch('/api/admin/companies'),
      ]);

      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobs(jobsData);
      }

      if (companiesRes.ok) {
        const companiesData = await companiesRes.json();
        setCompanies(companiesData);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setTitle('');
    setCompanyId('');
    setLocation('');
    setSalary('');
    setResponsibilities('');
    setRequirements('');
    setExperience('不限');
    setEducation('不限');
    setHeadcount('');
    setHighlights('');
    setSortOrder(0);
    setIsActive(true);
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (job: JobItem) => {
    setTitle(job.title);
    setCompanyId(job.company_id);
    setLocation(job.location);
    setSalary(job.salary);
    setResponsibilities(Array.isArray(job.responsibilities) ? job.responsibilities.join('\n') : job.responsibilities || '');
    setRequirements(Array.isArray(job.requirements) ? job.requirements.join('\n') : job.requirements || '');
    setExperience(job.experience);
    setEducation(job.education);
    setHeadcount(job.headcount);
    setHighlights(job.highlights || '');
    setSortOrder(job.sort_order);
    setIsActive(job.is_active);
    setEditingId(job.id);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('岗位名称不能为空');
      return;
    }
    if (!companyId) {
      alert('请选择所属公司');
      return;
    }

    setSaving(true);
    try {
      const body = {
        title: title.trim(),
        company_id: companyId,
        location,
        salary,
        responsibilities: responsibilities
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: requirements
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        experience,
        education,
        headcount,
        highlights,
        sort_order: sortOrder,
        is_active: isActive,
      };

      const url = editingId
        ? `/api/admin/jobs/${editingId}`
        : '/api/admin/jobs';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setShowModal(false);
        resetForm();
        fetchData();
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
    if (!confirm('确定要删除该岗位吗？')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/jobs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        alert('删除失败');
      }
    } catch {
      alert('删除失败');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredJobs = companyFilter === 'all'
    ? jobs
    : jobs.filter((j) => j.company_id === companyFilter);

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
        <h2 className="text-xl font-bold text-white">岗位管理</h2>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加岗位
        </button>
      </div>

      {/* 公司筛选 */}
      <div className="flex items-center gap-3">
        <Filter className="w-4 h-4 text-white/30" />
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="px-4 py-2 rounded-xl bg-[#1A1A1A] border border-white/10 text-white/80 text-sm focus:border-blue-500/50 outline-none transition-all"
        >
          <option value="all">全部公司</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* 岗位列表 */}
      {filteredJobs.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <Briefcase className="w-12 h-12 text-white/10 mx-auto mb-4" />
          <p className="text-white/30 text-sm">暂无岗位数据</p>
        </div>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">岗位</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">公司</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">地点</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">薪资</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">排序</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-white/30 uppercase">状态</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-white/30 uppercase">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job.id} className="border-b border-white/[0.02] hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <span className="text-sm text-white font-medium">{job.title}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white/50">{job.company?.name || '-'}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white/50">{job.location}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white/50">{job.salary}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white/60">{job.sort_order}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          job.is_active
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-white/[0.05] text-white/30'
                        }`}
                      >
                        {job.is_active ? '启用' : '禁用'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(job)}
                          className="p-2 rounded-lg hover:bg-white/[0.05] text-white/40 hover:text-blue-400 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(job.id)}
                          disabled={deletingId === job.id}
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
          <div className="relative w-full max-w-2xl glass-card rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                {editingId ? '编辑岗位' : '添加岗位'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-white/[0.05] text-white/40 hover:text-white/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* 岗位名称 */}
              <ModalField label="岗位名称">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：AI 算法工程师"
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all"
                />
              </ModalField>

              {/* 公司和地点 */}
              <div className="grid grid-cols-2 gap-4">
                <ModalField label="所属公司">
                  <select
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white focus:border-blue-500/50 outline-none transition-all"
                  >
                    <option value="">选择公司</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </ModalField>

                <ModalField label="工作地点">
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white focus:border-blue-500/50 outline-none transition-all"
                  >
                    <option value="">选择地点</option>
                    {LOCATION_OPTIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </ModalField>
              </div>

              {/* 薪资和编制 */}
              <div className="grid grid-cols-2 gap-4">
                <ModalField label="薪资范围">
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="例如：30-50K·16薪"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all"
                  />
                </ModalField>

                <ModalField label="招聘人数">
                  <input
                    type="text"
                    value={headcount}
                    onChange={(e) => setHeadcount(e.target.value)}
                    placeholder="例如：2人"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all"
                  />
                </ModalField>
              </div>

              {/* 经验和学历 */}
              <div className="grid grid-cols-2 gap-4">
                <ModalField label="经验要求">
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white focus:border-blue-500/50 outline-none transition-all"
                  >
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </ModalField>

                <ModalField label="学历要求">
                  <select
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white focus:border-blue-500/50 outline-none transition-all"
                  >
                    {EDUCATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </ModalField>
              </div>

              {/* 岗位职责 */}
              <ModalField label="岗位职责（一行一条）">
                <textarea
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value)}
                  placeholder="负责 AI 模型训练与优化&#10;参与算法方案设计&#10;撰写技术文档"
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all resize-none font-mono text-sm"
                />
              </ModalField>

              {/* 任职要求 */}
              <ModalField label="任职要求（一行一条）">
                <textarea
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="本科及以上学历&#10;3年以上 AI 相关经验&#10;熟练掌握 PyTorch"
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all resize-none font-mono text-sm"
                />
              </ModalField>

              {/* 岗位亮点 */}
              <ModalField label="岗位亮点">
                <textarea
                  value={highlights}
                  onChange={(e) => setHighlights(e.target.value)}
                  placeholder="顶尖技术团队、丰厚期权"
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 outline-none transition-all resize-none"
                />
              </ModalField>

              {/* 排序和状态 */}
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
