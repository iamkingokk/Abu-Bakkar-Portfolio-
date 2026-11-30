import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { Wrench, Plus, Trash2, Edit2, Star, X, FolderPlus } from 'lucide-react';
import { SkillItem } from '../../../types';

export const SkillsTab: React.FC = () => {
  const {
    data,
    addSkillCategory,
    updateSkillCategoryName,
    deleteSkillCategory,
    addSkill,
    updateSkill,
    deleteSkill,
  } = usePortfolio();

  const { skills: skillCategories } = data;

  const [newCatName, setNewCatName] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);

  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillForm, setSkillForm] = useState<Omit<SkillItem, 'id'>>({
    name: '',
    level: 85,
    levelLabel: 'Expert',
    featured: false,
    yearsOfExperience: 3,
  });

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addSkillCategory(newCatName.trim());
    setNewCatName('');
    setShowAddCat(false);
  };

  const handleOpenAddSkill = (catId: string) => {
    setActiveCategoryId(catId);
    setEditingSkillId(null);
    setSkillForm({
      name: '',
      level: 85,
      levelLabel: 'Expert',
      featured: false,
      yearsOfExperience: 3,
    });
  };

  const handleOpenEditSkill = (catId: string, skill: SkillItem) => {
    setActiveCategoryId(catId);
    setEditingSkillId(skill.id);
    setSkillForm({
      name: skill.name,
      level: skill.level,
      levelLabel: skill.levelLabel || 'Advanced',
      featured: Boolean(skill.featured),
      yearsOfExperience: skill.yearsOfExperience || 3,
    });
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCategoryId || !skillForm.name) return;

    if (editingSkillId) {
      updateSkill(activeCategoryId, editingSkillId, skillForm);
    } else {
      addSkill(activeCategoryId, skillForm);
    }
    setActiveCategoryId(null);
    setEditingSkillId(null);
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-xs focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
            <span>Skills &amp; Core Competencies</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Group your skills into clear categories and adjust your proficiency scores.
          </p>
        </div>

        <button
          onClick={() => setShowAddCat(!showAddCat)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm"
        >
          <FolderPlus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Add category form */}
      {showAddCat && (
        <form
          onSubmit={handleCreateCategory}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-cyan-400 dark:border-indigo-500/50 flex items-center gap-3"
        >
          <input
            type="text"
            required
            placeholder="Category Name (e.g. DevOps & Cloud Infrastructure)"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className={`flex-1 ${inputClass}`}
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold">
            Create
          </button>
          <button
            type="button"
            onClick={() => setShowAddCat(false)}
            className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Skill Modal Form */}
      {activeCategoryId && (
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-cyan-400 dark:border-indigo-500/50 shadow-md dark:shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-cyan-800 dark:text-indigo-300">
              {editingSkillId ? 'Edit Skill' : 'Add New Skill'}
            </h3>
            <button
              onClick={() => {
                setActiveCategoryId(null);
                setEditingSkillId(null);
              }}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveSkill} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Skill / Tech Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React 19 / PostgreSQL"
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Proficiency Tier</label>
                <select
                  value={skillForm.levelLabel}
                  onChange={(e) => setSkillForm({ ...skillForm, levelLabel: e.target.value as any })}
                  className={inputClass}
                >
                  <option value="Expert">Expert</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Proficient">Proficient</option>
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Proficiency Level (Percentage)</span>
                  <span className="text-cyan-700 dark:text-indigo-400 font-mono tabular-nums font-bold">
                    {skillForm.level}%
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="1"
                  value={skillForm.level}
                  onChange={(e) => setSkillForm({ ...skillForm, level: parseInt(e.target.value) })}
                  className="w-full accent-cyan-600 dark:accent-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={skillForm.featured}
                  onChange={(e) => setSkillForm({ ...skillForm, featured: e.target.checked })}
                  className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 w-4 h-4"
                />
                <span>Highlight as Core/Featured Skill (shows star badge)</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActiveCategoryId(null);
                  setEditingSkillId(null);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold">
                Save Skill
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category List */}
      <div className="space-y-6">
        {skillCategories?.map((cat) => (
          <div
            key={cat.id}
            className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={cat.category}
                  onChange={(e) => updateSkillCategoryName(cat.id, e.target.value)}
                  className="text-base font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-cyan-600 dark:focus:border-indigo-500 focus:outline-none"
                />
                <span className="text-xs text-slate-500">({cat.skills.length} skills)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenAddSkill(cat.id)}
                  className="flex items-center gap-1 text-xs text-cyan-700 dark:text-indigo-400 hover:text-cyan-600 dark:hover:text-indigo-300 bg-cyan-50 dark:bg-indigo-950/60 border border-cyan-200 dark:border-indigo-800/40 px-2.5 py-1 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Skill</span>
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete category "${cat.category}" and its skills?`)) {
                      deleteSkillCategory(cat.id);
                    }
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-500"
                  title="Delete category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Skills Cards in Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {cat.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-cyan-400 dark:hover:border-slate-700 flex items-center justify-between gap-2"
                >
                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {skill.name}
                      </span>
                      {skill.featured && <Star className="w-3 h-3 text-amber-500 fill-amber-500 dark:text-amber-400 dark:fill-amber-400 shrink-0" />}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                      {skill.level}% &bull; {skill.levelLabel}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenEditSkill(cat.id, skill)}
                      className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      title="Edit"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => deleteSkill(cat.id, skill.id)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
