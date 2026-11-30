import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import {
  User,
  Plus,
  Trash2,
  Image,
  CheckCircle2,
  Sparkles,
  Upload,
  AlertCircle,
  HelpCircle,
  Crop,
} from 'lucide-react';
import { PersonalInfo, SocialLink, QuickStat, LanguageItem } from '../../../types';
import { extractGoogleDriveFileId } from '../../../utils/imageUtils';
import { SafeImage } from '../../common/SafeImage';
import { PhotoCropModal } from '../../common/PhotoCropModal';

export const PersonalInfoTab: React.FC = () => {
  const { data, updatePersonal } = usePortfolio();
  const [form, setForm] = useState<PersonalInfo>(data.personal);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
  ];

  const handleChange = (field: keyof PersonalInfo, value: any) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    updatePersonal({ [field]: value });
  };

  // Handle local image file upload -> open interactive crop modal
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image size should be under 8MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (base64Url) {
        setCropSource(base64Url);
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const isGoogleDrive = Boolean(extractGoogleDriveFileId(form.avatarUrl || ''));
  const isBase64 = form.avatarUrl?.startsWith('data:image/');

  const handleAddSocial = () => {
    const newSocial: SocialLink = {
      id: 'soc-' + Date.now(),
      platform: 'GitHub',
      url: 'https://github.com',
      iconName: 'Github',
      handle: 'username',
    };
    const updated = [...(form.socials || []), newSocial];
    handleChange('socials', updated);
  };

  const handleUpdateSocial = (id: string, field: keyof SocialLink, val: string) => {
    const updated = form.socials.map((s) => (s.id === id ? { ...s, [field]: val } : s));
    handleChange('socials', updated);
  };

  const handleDeleteSocial = (id: string) => {
    const updated = form.socials.filter((s) => s.id !== id);
    handleChange('socials', updated);
  };

  const handleUpdateStat = (id: string, field: keyof QuickStat, val: string) => {
    const updated = form.quickStats.map((st) => (st.id === id ? { ...st, [field]: val } : st));
    handleChange('quickStats', updated);
  };

  const handleAddStat = () => {
    const newStat: QuickStat = {
      id: 'stat-' + Date.now(),
      label: 'New Metric',
      value: '100+',
      suffix: '',
      description: 'Description of achievement',
    };
    const updated = [...(form.quickStats || []), newStat];
    handleChange('quickStats', updated);
  };

  const handleDeleteStat = (id: string) => {
    const updated = form.quickStats.filter((st) => st.id !== id);
    handleChange('quickStats', updated);
  };

  const handleAddLanguage = () => {
    const newLang: LanguageItem = {
      id: 'lang-' + Date.now(),
      language: 'New Language',
      proficiency: 'Professional',
    };
    const updated = [...(form.languages || []), newLang];
    handleChange('languages', updated);
  };

  const handleUpdateLanguage = (id: string, field: keyof LanguageItem, val: any) => {
    const updated = form.languages.map((l) => (l.id === id ? { ...l, [field]: val } : l));
    handleChange('languages', updated);
  };

  const handleDeleteLanguage = (id: string) => {
    const updated = form.languages.filter((l) => l.id !== id);
    handleChange('languages', updated);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-sm focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500 transition-colors';
  const smallInputClass =
    'w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500';
  const sectionClass =
    'bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
            <span>Personal Information &amp; Bio</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Update your primary details, avatar, contact channels, bio, and social profiles.
          </p>
        </div>
      </div>

      {/* Section 1: Basic Identity */}
      <div className={sectionClass}>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Primary Identity</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-name">
              Full Name
            </label>
            <input
              id="pi-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-title">
              Professional Title / Role
            </label>
            <input
              id="pi-title"
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-tagline">
              Tagline / Pitch (Hero Subtitle)
            </label>
            <input
              id="pi-tagline"
              type="text"
              value={form.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-status">
              Status Badge Text
            </label>
            <input
              id="pi-status"
              type="text"
              value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}
              placeholder="e.g. Open for high-impact roles"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5 flex flex-col justify-end">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
              <input
                type="checkbox"
                checked={form.availableForHire}
                onChange={(e) => handleChange('availableForHire', e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 w-4 h-4"
              />
              <span>Display "Available for Hire" badge</span>
            </label>
          </div>
        </div>
      </div>

      {/* Section 2: Avatar & Photos */}
      <div className="bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-[0.2em] font-mono flex items-center gap-2">
            <Image className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Profile Photo &amp; Image Source</span>
          </h3>
          {isGoogleDrive && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400 text-xs font-mono font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Google Drive Auto-Converted</span>
            </span>
          )}
          {isBase64 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-400 text-xs font-mono font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Direct Device Upload</span>
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative group shrink-0">
            <SafeImage
              src={form.avatarUrl}
              fallbackSrc={sampleAvatars[0]}
              alt="Avatar preview"
              className="w-24 h-24 rounded-2xl object-cover ring-2 ring-cyan-500/40 shadow-md"
              fallbackInitials={form.name?.charAt(0) || 'U'}
            />
            <label
              htmlFor="device-file-upload-input"
              className="absolute inset-0 bg-black/60 backdrop-blur-xs rounded-2xl flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-[10px] font-mono font-bold text-center p-1"
            >
              <Upload className="w-4 h-4 text-cyan-400 mb-1" />
              <span>Change</span>
            </label>
          </div>

          <div className="space-y-3 flex-1 w-full">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 space-y-1.5">
                <label className="text-xs font-medium font-mono text-slate-700 dark:text-zinc-300 flex items-center justify-between" htmlFor="pi-avatar">
                  <span>Photo URL or Google Drive Link</span>
                  {isGoogleDrive && <span className="text-[10px] text-cyan-700 dark:text-cyan-400">Direct CDN Enabled</span>}
                </label>
                <div className="relative">
                  <input
                    id="pi-avatar"
                    type="text"
                    value={form.avatarUrl}
                    onChange={(e) => handleChange('avatarUrl', e.target.value)}
                    placeholder="Paste Google Drive share link (e.g., https://drive.google.com/file/d/...)"
                    className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-black/80 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-zinc-200 text-xs sm:text-sm font-mono placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-cyan-600 dark:focus:border-cyan-400 focus:ring-1 focus:ring-cyan-600 dark:focus:ring-cyan-400 transition-all pr-10"
                  />
                  {form.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => handleChange('avatarUrl', '')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-300 text-xs"
                      title="Clear"
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>

              {/* Direct File Upload & Crop buttons */}
              <div className="sm:self-end flex items-center gap-2">
                <input
                  id="device-file-upload-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="device-file-upload-input"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-300 dark:border-white/10 text-xs font-mono font-semibold text-slate-700 dark:text-zinc-200 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-all hover:border-cyan-500/40 whitespace-nowrap h-[42px]"
                >
                  <Upload className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Upload &amp; Crop</span>
                </label>
                {isBase64 && (
                  <button
                    type="button"
                    onClick={() => setCropSource(form.avatarUrl)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-300 dark:border-white/10 text-xs font-mono font-semibold text-cyan-700 dark:text-cyan-300 cursor-pointer transition-all h-[42px]"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>Crop</span>
                  </button>
                )}
              </div>
            </div>

            {uploadError && (
              <div className="text-xs text-rose-600 dark:text-rose-400 font-mono flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Google Drive Guide Box */}
            <div className="p-3.5 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-500/20 text-xs text-slate-700 dark:text-zinc-300 space-y-1.5">
              <div className="flex items-center gap-1.5 text-cyan-800 dark:text-cyan-300 font-mono font-semibold text-[11px]">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Google Drive Photo Guide (কীভাবে ড্রাইভ ছবি দেখাবেন)</span>
              </div>
              <ul className="text-[11px] text-slate-600 dark:text-zinc-400 space-y-1 pl-4 list-disc font-sans leading-relaxed">
                <li>
                  <strong className="text-slate-900 dark:text-zinc-200">Public Permission:</strong> Google Drive এ ছবির উপর Right Click &gt;{' '}
                  <strong className="text-cyan-700 dark:text-cyan-300">Share</strong> &gt;{' '}
                  <strong className="text-cyan-700 dark:text-cyan-300">Anyone with the link can view (Viewer)</strong> সিলেক্ট করুন।
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-zinc-200">Auto-Conversion:</strong> যে কোনো Google Drive শেয়ার লিঙ্ক পেস্ট করলেই সিস্টেম স্বয়ংক্রিয়ভাবে হাই-স্পিড Direct Image CDN এ কনভার্ট করে নিবে।
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-zinc-200">Quick Upload:</strong> চাইলে সরাসরি{' '}
                  <strong className="text-cyan-700 dark:text-cyan-300">"Upload from Device"</strong> বাটনে ক্লিক করে মোবাইল বা কম্পিউটার থেকে সরাসরি ছবি আপলোড করতে পারেন।
                </li>
              </ul>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">Quick Presets:</span>
              {sampleAvatars.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChange('avatarUrl', url)}
                  className="w-7 h-7 rounded-full overflow-hidden border border-slate-300 dark:border-white/10 hover:border-cyan-500 dark:hover:border-cyan-400 transition-all hover:scale-110"
                >
                  <img src={url} alt="Preset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Contact Channels & Location */}
      <div className={sectionClass}>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Contact Channels</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-email">
              Email Address
            </label>
            <input
              id="pi-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-loc">
              Location / City
            </label>
            <input
              id="pi-loc"
              type="text"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-resume">
              Resume / CV Link
            </label>
            <input
              id="pi-resume"
              type="text"
              value={form.resumeUrl}
              onChange={(e) => handleChange('resumeUrl', e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-meeting">
              Calendar Booking Link (Google Calendar / Calendly)
            </label>
            <input
              id="pi-meeting"
              type="text"
              value={form.meetingUrl || ''}
              onChange={(e) => handleChange('meetingUrl', e.target.value)}
              placeholder="https://calendar.google.com/..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Section 4: Detailed Story & Bio */}
      <div className={sectionClass}>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Bio &amp; Detailed Story</h3>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-bio">
              Short Bio (Hero section)
            </label>
            <textarea
              id="pi-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              className={`${inputClass} resize-none`}
            ></textarea>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="pi-detailed">
              Full About Me Story (About section)
            </label>
            <textarea
              id="pi-detailed"
              rows={6}
              value={form.detailedAbout}
              onChange={(e) => handleChange('detailedAbout', e.target.value)}
              className={inputClass}
            ></textarea>
          </div>
        </div>
      </div>

      {/* Section 5: Social Profiles */}
      <div className={sectionClass}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Social Links</h3>
          <button
            onClick={handleAddSocial}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Social</span>
          </button>
        </div>

        <div className="space-y-3">
          {form.socials?.map((s) => (
            <div
              key={s.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 items-center"
            >
              <div className="sm:col-span-3">
                <input
                  type="text"
                  placeholder="Platform"
                  value={s.platform}
                  onChange={(e) => handleUpdateSocial(s.id, 'platform', e.target.value)}
                  className={smallInputClass}
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="URL (https://...)"
                  value={s.url}
                  onChange={(e) => handleUpdateSocial(s.id, 'url', e.target.value)}
                  className={smallInputClass}
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Icon Name (Github, Linkedin, Twitter, Mail)"
                  value={s.iconName}
                  onChange={(e) => handleUpdateSocial(s.id, 'iconName', e.target.value)}
                  className={smallInputClass}
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  onClick={() => handleDeleteSocial(s.id)}
                  className="p-1.5 text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300"
                  title="Remove Social Link"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 6: Quick Stats Counters */}
      <div className={sectionClass}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Hero Quick Stats</h3>
          <button
            onClick={handleAddStat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Metric</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {form.quickStats?.map((st) => (
            <div
              key={st.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 relative group"
            >
              <button
                onClick={() => handleDeleteStat(st.id)}
                className="absolute top-2 right-2 p-1 text-slate-400 hover:text-rose-500"
                title="Delete stat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400">Value</label>
                  <input
                    type="text"
                    value={st.value}
                    onChange={(e) => handleUpdateStat(st.id, 'value', e.target.value)}
                    className={smallInputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400">Label</label>
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => handleUpdateStat(st.id, 'label', e.target.value)}
                    className={smallInputClass}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400">Description</label>
                <input
                  type="text"
                  value={st.description || ''}
                  onChange={(e) => handleUpdateStat(st.id, 'description', e.target.value)}
                  className={smallInputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 7: Languages */}
      <div className={sectionClass}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Spoken Languages</h3>
          <button
            onClick={handleAddLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Language</span>
          </button>
        </div>

        <div className="space-y-3">
          {form.languages?.map((lang) => (
            <div
              key={lang.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <input
                type="text"
                value={lang.language}
                onChange={(e) => handleUpdateLanguage(lang.id, 'language', e.target.value)}
                placeholder="Language (e.g. English)"
                className={`flex-1 ${smallInputClass}`}
              />
              <select
                value={lang.proficiency}
                onChange={(e) => handleUpdateLanguage(lang.id, 'proficiency', e.target.value as any)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="Native">Native</option>
                <option value="Fluent">Fluent</option>
                <option value="Professional">Professional</option>
                <option value="Conversational">Conversational</option>
                <option value="Basic">Basic</option>
              </select>
              <button
                onClick={() => handleDeleteLanguage(lang.id)}
                className="p-1.5 text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300"
                title="Remove Language"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <PhotoCropModal
        imageSrc={cropSource}
        outputSize={560}
        shape="rounded"
        title="Adjust & Crop Profile Photo"
        onCancel={() => setCropSource(null)}
        onConfirm={(croppedDataUrl) => {
          handleChange('avatarUrl', croppedDataUrl);
          setCropSource(null);
        }}
      />
    </div>
  );
};
