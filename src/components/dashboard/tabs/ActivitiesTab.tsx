import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { FolderGit2, Plus, Trash2, Edit2, X, Upload } from 'lucide-react';
import { ActivityItem } from '../../../types';
import { SafeImage } from '../../common/SafeImage';

export const ActivitiesTab: React.FC = () => {
  const { data, addActivity, updateActivity, deleteActivity } = usePortfolio();
  const { activities } = data;

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm: Omit<ActivityItem, 'id'> = {
    title: '',
    subtitle: '',
    category: 'Project',
    categoryLabel: '',
    role: 'Lead Developer',
    organization: 'Personal Project',
    period: '2026',
    description: '',
    highlights: [],
    metrics: '',
    image: '',
    gallery: [],
    demoUrl: '',
    githubUrl: '',
    tags: ['React', 'TypeScript', 'Vite'],
    featured: true,
  };

  const [form, setForm] = useState<Omit<ActivityItem, 'id'>>(initialForm);
  const [tagsInput, setTagsInput] = useState('');

  const sampleProjectImages = [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80',
  ];

  const handleStartAdd = () => {
    setForm(initialForm);
    setTagsInput('React, TypeScript, Vite');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (act: ActivityItem) => {
    const { id, ...rest } = act;
    setForm({
      ...initialForm,
      ...rest,
      highlights: Array.isArray(rest.highlights) ? rest.highlights : [],
      gallery: Array.isArray(rest.gallery) ? rest.gallery : [],
    });
    setTagsInput(rest.tags?.join(', ') || '');
    setEditingId(id);
    setIsAdding(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) return;

    const processedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const cleanedHighlights = (form.highlights || [])
      .map((h) => h.trim())
      .filter(Boolean);

    const cleanedGallery = (form.gallery || [])
      .map((shot) => ({
        title: (shot.title || '').trim() || 'Screenshot',
        caption: (shot.caption || '').trim(),
        url: (shot.url || '').trim(),
      }))
      .filter((shot) => shot.url.length > 0);

    const payload = {
      ...form,
      subtitle: (form.subtitle || '').trim() || undefined,
      categoryLabel: (form.categoryLabel || '').trim() || undefined,
      tags: processedTags.length > 0 ? processedTags : form.tags,
      highlights: cleanedHighlights,
      gallery: cleanedGallery,
      image: (form.image || '').trim() || cleanedGallery[0]?.url || '',
    };

    if (editingId) {
      updateActivity(editingId, payload);
      setEditingId(null);
    } else {
      addActivity(payload);
      setIsAdding(false);
    }
  };

  const handleAddHighlight = () => {
    setForm({ ...form, highlights: [...(form.highlights || []), ''] });
  };

  const handleHighlightChange = (idx: number, val: string) => {
    const next = [...(form.highlights || [])];
    next[idx] = val;
    setForm({ ...form, highlights: next });
  };

  const handleRemoveHighlight = (idx: number) => {
    setForm({ ...form, highlights: (form.highlights || []).filter((_, i) => i !== idx) });
  };

  const handleAddGalleryItem = () => {
    setForm({
      ...form,
      gallery: [...(form.gallery || []), { title: '', caption: '', url: '' }],
    });
  };

  const handleGalleryChange = (idx: number, field: 'title' | 'caption' | 'url', val: string) => {
    const next = [...(form.gallery || [])];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, gallery: next });
  };

  const handleRemoveGalleryItem = (idx: number) => {
    setForm({ ...form, gallery: (form.gallery || []).filter((_, i) => i !== idx) });
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-xs focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
            <span>Projects, Hackathons &amp; Activities</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage your project portfolio, leadership roles, hackathon awards, and open source work.
          </p>
        </div>

        {!isAdding && !editingId && (
          <button
            onClick={handleStartAdd}
            id="act-add-new-btn"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Add Showcase Item</span>
          </button>
        )}
      </div>

      {/* Form Drawer / Box */}
      {(isAdding || editingId) && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-cyan-400 dark:border-indigo-500/50 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-cyan-800 dark:text-indigo-300">
              {editingId ? 'Edit Showcase Item' : 'Add Showcase Project / Activity'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Title / Project Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Speed4You Portal"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Subtitle (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Full-Stack ISP Entertainment & OTT Streaming Platform"
                value={form.subtitle || ''}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                className={inputClass}
              >
                <option value="Project">Project</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Leadership">Leadership</option>
                <option value="Open Source">Open Source</option>
                <option value="Volunteering">Volunteering</option>
                <option value="Extracurricular">Extracurricular</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Role</label>
              <input
                type="text"
                placeholder="e.g. Lead Architect / Core Contributor"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Organization / Context</label>
              <input
                type="text"
                placeholder="e.g. Open Source Community / University"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Period / Year</label>
              <input
                type="text"
                placeholder="e.g. 2024"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Impact Metric / Achievement</label>
              <input
                type="text"
                placeholder="e.g. 5,000+ Active Users • 99.9% Uptime"
                value={form.metrics || ''}
                onChange={(e) => setForm({ ...form, metrics: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Display Category Label (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Full-Stack Web App / SaaS UI"
                value={form.categoryLabel || ''}
                onChange={(e) => setForm({ ...form, categoryLabel: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Live Demo URL</label>
              <input
                type="text"
                placeholder="https://your-app.vercel.app"
                value={form.demoUrl || ''}
                onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub Repository URL</label>
              <input
                type="text"
                placeholder="https://github.com/username/repo"
                value={form.githubUrl || ''}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Banner Image URL / Drive Link
                </label>
                <span className="text-[10px] text-cyan-700 dark:text-cyan-400 font-mono">Google Drive Supported</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/... or Google Drive share link"
                  value={form.image || ''}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className={`flex-1 ${inputClass}`}
                />
                <input
                  id="project-banner-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const base64 = ev.target?.result as string;
                      if (base64) setForm({ ...form, image: base64 });
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="hidden"
                />
                <label
                  htmlFor="project-banner-file-input"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-300 dark:border-white/10 text-xs font-mono text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>Upload</span>
                </label>
              </div>

              {form.image && (
                <div className="mt-2 relative w-full h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/10">
                  <SafeImage src={form.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-slate-500 font-mono">Presets:</span>
                {sampleProjectImages.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setForm({ ...form, image: url })}
                    className="w-8 h-5 rounded overflow-hidden border border-slate-300 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyan-400"
                  >
                    <img src={url} alt="preset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tags (Comma separated)</label>
              <input
                type="text"
                placeholder="React, TypeScript, AI, Tailwind CSS"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Project / Activity Description *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Explain the problem solved, architecture choices, and impact..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Key Highlights Editor */}
            <div className="space-y-2 sm:col-span-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Key Highlights (Optional)
                </label>
                <button
                  type="button"
                  onClick={handleAddHighlight}
                  className="text-xs text-cyan-700 dark:text-indigo-400 hover:underline font-semibold"
                >
                  + Add Highlight
                </button>
              </div>
              {(form.highlights || []).map((hl, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Bilingual customer registration & live status manager"
                    value={hl}
                    onChange={(e) => handleHighlightChange(idx, e.target.value)}
                    className={`flex-1 ${inputClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Multi-Image Gallery Screenshots Editor */}
            <div className="space-y-2.5 sm:col-span-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gallery Screenshots (Multi-Image Modal)
                </label>
                <button
                  type="button"
                  onClick={handleAddGalleryItem}
                  className="text-xs text-cyan-700 dark:text-indigo-400 hover:underline font-semibold"
                >
                  + Add Screenshot
                </button>
              </div>
              {(form.gallery || []).map((shot, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Screenshot Title (e.g. Main Cover)"
                      value={shot.title}
                      onChange={(e) => handleGalleryChange(idx, 'title', e.target.value)}
                      className={`flex-1 ${inputClass}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryItem(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Image path or URL (e.g. /images/speednet/overview.png)"
                      value={shot.url}
                      onChange={(e) => handleGalleryChange(idx, 'url', e.target.value)}
                      className={`flex-1 ${inputClass}`}
                    />
                    <input
                      id={`gallery-shot-upload-${idx}`}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const base64 = ev.target?.result as string;
                          if (base64) handleGalleryChange(idx, 'url', base64);
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="hidden"
                    />
                    <label
                      htmlFor={`gallery-shot-upload-${idx}`}
                      className="px-2.5 py-2 rounded-xl bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-300 dark:border-white/10 text-[11px] font-mono text-slate-700 dark:text-zinc-300 cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Upload className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                      <span>Upload</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Optional caption"
                    value={shot.caption || ''}
                    onChange={(e) => handleGalleryChange(idx, 'caption', e.target.value)}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 w-4 h-4"
              />
              <span>Mark as Featured Item</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {/* List of items */}
      <div className="space-y-3">
        {activities.map((act) => (
          <div
            key={act.id}
            className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-50 dark:bg-indigo-950 text-cyan-700 dark:text-indigo-300 border border-cyan-200 dark:border-indigo-800/40">
                  {act.category}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{act.title}</h4>
                {act.featured && (
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/80 border border-amber-200 dark:border-transparent px-1.5 py-0.5 rounded">
                    Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {act.role} &bull; {act.organization} ({act.period})
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{act.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleStartEdit(act)}
                className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => deleteActivity(act.id)}
                className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950 border border-slate-200 dark:border-transparent text-rose-500 dark:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
