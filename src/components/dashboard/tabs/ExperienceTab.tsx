import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { Briefcase, Plus, Trash2, Edit2, X } from 'lucide-react';
import { ExperienceItem } from '../../../types';

export const ExperienceTab: React.FC = () => {
  const { data, addExperience, updateExperience, deleteExperience } = usePortfolio();
  const { experience } = data;

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm: Omit<ExperienceItem, 'id'> = {
    company: '',
    role: '',
    employmentType: 'Full-time',
    startDate: '2024-01',
    endDate: '',
    current: true,
    location: 'Remote',
    description: '',
    highlights: [''],
    technologies: [],
    companyUrl: '',
    progression: [],
  };

  const [form, setForm] = useState<Omit<ExperienceItem, 'id'>>(initialForm);
  const [techInput, setTechInput] = useState('');

  const handleStartAdd = () => {
    setForm(initialForm);
    setTechInput('');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (item: ExperienceItem) => {
    const { id, ...rest } = item;
    setForm({
      ...rest,
      progression: Array.isArray(rest.progression) ? rest.progression : [],
    });
    setTechInput(rest.technologies?.join(', ') || '');
    setEditingId(id);
    setIsAdding(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company || !form.role) return;

    const processedTechs = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const cleanedProgression = (form.progression || [])
      .map((p) => ({
        title: (p.title || '').trim(),
        stage: (p.stage || '').trim(),
        summary: (p.summary || '').trim(),
        current: Boolean(p.current),
      }))
      .filter((p) => p.title.length > 0);

    const payload = {
      ...form,
      technologies: processedTechs.length > 0 ? processedTechs : form.technologies,
      highlights: form.highlights.filter((h) => h.trim().length > 0),
      progression: cleanedProgression,
    };

    if (editingId) {
      updateExperience(editingId, payload);
      setEditingId(null);
    } else {
      addExperience(payload);
      setIsAdding(false);
    }
  };

  const handleHighlightChange = (idx: number, val: string) => {
    const next = [...form.highlights];
    next[idx] = val;
    setForm({ ...form, highlights: next });
  };

  const handleAddHighlight = () => {
    setForm({ ...form, highlights: [...form.highlights, ''] });
  };

  const handleRemoveHighlight = (idx: number) => {
    setForm({ ...form, highlights: form.highlights.filter((_, i) => i !== idx) });
  };

  const handleAddProgressionStep = () => {
    const currentSteps = form.progression || [];
    setForm({
      ...form,
      progression: [
        ...currentSteps,
        {
          title: '',
          stage: currentSteps.length === 0 ? 'First Posting' : 'Promoted',
          summary: '',
          current: false,
        },
      ],
    });
  };

  const handleProgressionChange = (
    idx: number,
    field: 'title' | 'stage' | 'summary' | 'current',
    value: string | boolean
  ) => {
    const next = [...(form.progression || [])];
    next[idx] = { ...next[idx], [field]: value };
    setForm({ ...form, progression: next });
  };

  const handleRemoveProgressionStep = (idx: number) => {
    setForm({
      ...form,
      progression: (form.progression || []).filter((_, i) => i !== idx),
    });
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-xs focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
            <span>Work Experience Manager</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Add, update, or remove job roles, company details, key highlights, and technologies.
          </p>
        </div>

        {!isAdding && !editingId && (
          <button
            onClick={handleStartAdd}
            id="exp-add-new-btn"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Role</span>
          </button>
        )}
      </div>

      {/* Inline Form (Add or Edit) */}
      {(isAdding || editingId) && (
        <div className="bg-slate-50 dark:bg-slate-900 border border-cyan-400 dark:border-indigo-500/50 rounded-2xl p-6 shadow-md dark:shadow-2xl space-y-5 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-cyan-800 dark:text-indigo-300">
              {editingId ? 'Edit Work Experience' : 'Add New Work Experience'}
            </h3>
            <button
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Job Title / Role *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Full Stack Engineer"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google / Tech Startup"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Employment Type</label>
                <select
                  value={form.employmentType}
                  onChange={(e) => setForm({ ...form, employmentType: e.target.value as any })}
                  className={inputClass}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Dhaka, Bangladesh / Remote"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Start Date (YYYY-MM)</label>
                <input
                  type="text"
                  placeholder="2023-01"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  End Date (YYYY-MM or empty if current)
                </label>
                <input
                  type="text"
                  placeholder="2024-06"
                  disabled={form.current}
                  value={form.current ? '' : form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className={`${inputClass} disabled:opacity-40`}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.current}
                  onChange={(e) => setForm({ ...form, current: e.target.checked })}
                  className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 w-4 h-4"
                />
                <span>I currently work in this role</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company Website URL</label>
              <input
                type="text"
                placeholder="https://company.com"
                value={form.companyUrl || ''}
                onChange={(e) => setForm({ ...form, companyUrl: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Role Summary</label>
              <textarea
                rows={3}
                placeholder="Overview of your responsibilities..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Highlights bullet points */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Key Achievements / Highlights
                </label>
                <button
                  type="button"
                  onClick={handleAddHighlight}
                  className="text-xs text-cyan-700 dark:text-indigo-400 hover:text-cyan-600 dark:hover:text-indigo-300 font-semibold"
                >
                  + Add Bullet
                </button>
              </div>

              {form.highlights.map((h, hIdx) => (
                <div key={hIdx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Optimized SQL queries saving 40% latency..."
                    value={h}
                    onChange={(e) => handleHighlightChange(hIdx, e.target.value)}
                    className={`flex-1 ${inputClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(hIdx)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Role Progression Steps (Optional) */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Career Progression / Promotions (Optional)
                </label>
                <button
                  type="button"
                  onClick={handleAddProgressionStep}
                  className="text-xs text-cyan-700 dark:text-indigo-400 hover:text-cyan-600 dark:hover:text-indigo-300 font-semibold"
                >
                  + Add Posting Step
                </button>
              </div>
              {(form.progression || []).length > 0 && (
                <div className="space-y-2">
                  {(form.progression || []).map((step, pIdx) => (
                    <div
                      key={pIdx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800"
                    >
                      <input
                        type="text"
                        placeholder="Stage (e.g. First Posting / Promoted / Current Role)"
                        value={step.stage || ''}
                        onChange={(e) => handleProgressionChange(pIdx, 'stage', e.target.value)}
                        className={`sm:col-span-4 ${inputClass}`}
                      />
                      <input
                        type="text"
                        placeholder="Position title (e.g. Executive)"
                        value={step.title}
                        onChange={(e) => handleProgressionChange(pIdx, 'title', e.target.value)}
                        className={`sm:col-span-5 ${inputClass}`}
                      />
                      <label className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(step.current)}
                          onChange={(e) => handleProgressionChange(pIdx, 'current', e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 w-3.5 h-3.5"
                        />
                        <span>Current</span>
                      </label>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveProgressionStep(pIdx)}
                          className="p-1.5 text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Short focus summary (optional)"
                        value={step.summary || ''}
                        onChange={(e) => handleProgressionChange(pIdx, 'summary', e.target.value)}
                        className={`sm:col-span-12 ${inputClass}`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Technologies Comma-separated */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Technologies (Comma separated)
              </label>
              <input
                type="text"
                placeholder="React, TypeScript, Node.js, PostgreSQL, Docker"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm"
              >
                {editingId ? 'Update Role' : 'Save New Role'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List of existing experiences */}
      <div className="space-y-4">
        {experience.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-slate-700/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.role}</h4>
                <span className="text-xs font-semibold text-cyan-700 dark:text-indigo-400">@ {item.company}</span>
                {item.current && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                    Current
                  </span>
                )}
                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {item.employmentType}
                </span>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  {item.startDate} - {item.current ? 'Present' : item.endDate}
                </span>
                {item.location && <span>&bull; {item.location}</span>}
              </div>

              {item.technologies && item.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.technologies.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono text-cyan-700 dark:text-indigo-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleStartEdit(item)}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                title="Edit Role"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => deleteExperience(item.id)}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950 border border-slate-200 dark:border-transparent text-rose-500 dark:text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 transition-colors"
                title="Delete Role"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
