import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { Heart, Plus, Trash2, Edit2, X } from 'lucide-react';
import { HobbyItem } from '../../../types';
import { IconRenderer } from '../../common/IconRenderer';

export const HobbiesTab: React.FC = () => {
  const { data, addHobby, updateHobby, deleteHobby } = usePortfolio();
  const { hobbies } = data;

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const availableIcons = [
    'Coffee',
    'Camera',
    'Music',
    'BookOpen',
    'Compass',
    'Gamepad2',
    'Code',
    'Dumbbell',
    'Plane',
    'Palette',
    'Cpu',
    'Bike',
    'Sparkles',
  ];

  const availableColors = ['amber', 'indigo', 'emerald', 'cyan', 'rose', 'violet'];

  const initialForm: Omit<HobbyItem, 'id'> = {
    name: '',
    description: '',
    details: '',
    iconName: 'Coffee',
    accentColor: 'amber',
    tags: ['Relaxation', 'Daily'],
  };

  const [form, setForm] = useState<Omit<HobbyItem, 'id'>>(initialForm);
  const [tagsInput, setTagsInput] = useState('');

  const handleStartAdd = () => {
    setForm(initialForm);
    setTagsInput('Relaxation, Focus');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleStartEdit = (item: HobbyItem) => {
    const { id, ...rest } = item;
    setForm(rest);
    setTagsInput(rest.tags?.join(', ') || '');
    setEditingId(id);
    setIsAdding(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.description) return;

    const processedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      ...form,
      tags: processedTags.length > 0 ? processedTags : form.tags,
    };

    if (editingId) {
      updateHobby(editingId, payload);
      setEditingId(null);
    } else {
      addHobby(payload);
      setIsAdding(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-xs focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
            <span>Hobbies &amp; Personal Passions</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Showcase your unique interests, reading habits, travel adventures, and lifestyle passions.
          </p>
        </div>

        {!isAdding && !editingId && (
          <button
            onClick={handleStartAdd}
            id="hobby-add-new-btn"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Passion</span>
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {(isAdding || editingId) && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-cyan-400 dark:border-indigo-500/50 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-cyan-800 dark:text-indigo-300">
              {editingId ? 'Edit Hobby' : 'Add New Hobby or Interest'}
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
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hobby / Passion Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Specialty Coffee Brewing"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Accent Theme Color</label>
              <div className="flex items-center gap-2 pt-1">
                {availableColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, accentColor: color })}
                    className={`w-6 h-6 rounded-full border-2 capitalize transition-all ${
                      form.accentColor === color ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent opacity-70'
                    } ${
                      color === 'amber'
                        ? 'bg-amber-500'
                        : color === 'indigo'
                        ? 'bg-indigo-500'
                        : color === 'emerald'
                        ? 'bg-emerald-500'
                        : color === 'cyan'
                        ? 'bg-cyan-500'
                        : color === 'rose'
                        ? 'bg-rose-500'
                        : 'bg-violet-500'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Icon</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {availableIcons.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setForm({ ...form, iconName: ic })}
                    className={`p-2 rounded-xl border flex items-center gap-1.5 text-xs transition-all ${
                      form.iconName === ic
                        ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                        : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <IconRenderer name={ic} className="w-4 h-4" />
                    <span>{ic}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Short Summary *</label>
              <input
                type="text"
                required
                placeholder="e.g. Exploring single-origin Ethiopian and Colombian beans..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Additional Details / Highlights
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Favorite gear: V60, Fellow Ode grinder, Kalita Wave..."
                value={form.details || ''}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tags (Comma separated)</label>
              <input
                type="text"
                placeholder="Coffee, Morning Ritual, Travel"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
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
        </form>
      )}

      {/* Hobbies list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hobbies.map((h) => (
          <div
            key={h.id}
            className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-slate-700 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-cyan-700 dark:text-indigo-400 flex items-center justify-center">
                  <IconRenderer name={h.iconName} className="w-5 h-5" />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleStartEdit(h)}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-slate-600 dark:text-slate-300"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteHobby(h.id)}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950 border border-slate-200 dark:border-transparent text-rose-500 dark:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h4 className="text-sm font-bold text-slate-900 dark:text-white">{h.name}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{h.description}</p>
            </div>

            {h.tags && (
              <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-200 dark:border-slate-800/80">
                {h.tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-transparent text-[10px] text-slate-600 dark:text-slate-400"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
