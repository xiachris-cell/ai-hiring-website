'use client';

// ============================================================
// 站点配置面板
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import { Upload, Save, ImageIcon } from 'lucide-react';

interface SiteConfig {
  id: number;
  site_title: string;
  site_subtitle: string;
  contact_email: string;
  feishu_qr_url: string | null;
  wechat_qr_url: string | null;
}

export default function SiteConfigPanel() {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [siteTitle, setSiteTitle] = useState('');
  const [siteSubtitle, setSiteSubtitle] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [feishuQrUrl, setFeishuQrUrl] = useState('');
  const [wechatQrUrl, setWechatQrUrl] = useState('');

  const [uploadingFeishu, setUploadingFeishu] = useState(false);
  const [uploadingWechat, setUploadingWechat] = useState(false);

  const feishuInputRef = useRef<HTMLInputElement>(null);
  const wechatInputRef = useRef<HTMLInputElement>(null);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/site-config');
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setConfig(data);
          setSiteTitle(data.site_title || '');
          setSiteSubtitle(data.site_subtitle || '');
          setContactEmail(data.contact_email || '');
          setFeishuQrUrl(data.feishu_qr_url || '');
          setWechatQrUrl(data.wechat_qr_url || '');
        }
      }
    } catch (error) {
      console.error('Failed to fetch config:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleUpload = async (
    file: File,
    type: 'feishu' | 'wechat'
  ) => {
    const setUploading = type === 'feishu' ? setUploadingFeishu : setUploadingWechat;
    const setUrl = type === 'feishu' ? setFeishuQrUrl : setWechatQrUrl;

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
        setUrl(data.url);
      } else {
        const err = await res.json();
        alert(err.error || '上传失败');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/admin/site-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_title: siteTitle,
          site_subtitle: siteSubtitle,
          contact_email: contactEmail,
          feishu_qr_url: feishuQrUrl || null,
          wechat_qr_url: wechatQrUrl || null,
        }),
      });

      if (res.ok) {
        setSuccessMsg('保存成功');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await res.json();
        alert(err.error || '保存失败');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('保存失败');
    } finally {
      setSaving(false);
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
    <div className="max-w-2xl space-y-6">
      <h2 className="text-xl font-bold text-white">站点配置</h2>

      <div className="glass-card rounded-xl p-6 space-y-5">
        {/* 站点标题 */}
        <FormField label="站点标题">
          <input
            type="text"
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            placeholder="例如：AI 招聘"
            className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
          />
        </FormField>

        {/* 站点副标题 */}
        <FormField label="站点副标题">
          <input
            type="text"
            value={siteSubtitle}
            onChange={(e) => setSiteSubtitle(e.target.value)}
            placeholder="简短描述"
            className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
          />
        </FormField>

        {/* 联系邮箱 */}
        <FormField label="联系邮箱">
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="hr@example.com"
            className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
          />
        </FormField>

        {/* 飞书二维码 */}
        <FormField label="飞书二维码">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={feishuQrUrl}
                onChange={(e) => setFeishuQrUrl(e.target.value)}
                placeholder="图片 URL 或上传图片"
                className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none mb-2"
              />
              <input
                ref={feishuInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, 'feishu');
                }}
              />
              <button
                onClick={() => feishuInputRef.current?.click()}
                disabled={uploadingFeishu}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white/70 text-sm hover:bg-white/[0.08] transition-colors disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {uploadingFeishu ? '上传中...' : '上传图片'}
              </button>
            </div>
            {feishuQrUrl && (
              <div className="w-24 h-24 rounded-lg bg-[#1A1A1A] border border-white/10 overflow-hidden flex-shrink-0">
                <img
                  src={feishuQrUrl}
                  alt="飞书二维码"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </FormField>

        {/* 微信二维码 */}
        <FormField label="微信二维码">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={wechatQrUrl}
                onChange={(e) => setWechatQrUrl(e.target.value)}
                placeholder="图片 URL 或上传图片"
                className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-white/10 text-white placeholder-white/20 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none mb-2"
              />
              <input
                ref={wechatInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file, 'wechat');
                }}
              />
              <button
                onClick={() => wechatInputRef.current?.click()}
                disabled={uploadingWechat}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white/70 text-sm hover:bg-white/[0.08] transition-colors disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {uploadingWechat ? '上传中...' : '上传图片'}
              </button>
            </div>
            {wechatQrUrl && (
              <div className="w-24 h-24 rounded-lg bg-[#1A1A1A] border border-white/10 overflow-hidden flex-shrink-0">
                <img
                  src={wechatQrUrl}
                  alt="微信二维码"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </FormField>

        {/* 保存按钮 */}
        <div className="flex items-center gap-4 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? '保存中...' : '保存配置'}
          </button>
          {successMsg && (
            <span className="text-sm text-green-400">{successMsg}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm text-white/60 mb-2">{label}</label>
      {children}
    </div>
  );
}
