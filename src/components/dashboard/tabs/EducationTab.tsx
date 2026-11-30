import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { GraduationCap, Award, Plus, Trash2, Edit2, X } from 'lucide-react';
import { EducationItem, CertificationItem } from '../../../types';

export const EducationTab: React.FC = () => {
  const {
    data,
    addEducation,
    updateEducation,
    deleteEducation,
    addCertification,
    updateCertification,
    deleteCertification,
  } = usePortfolio();

  const { education, certifications } = data;

  const [isAddingEdu, setIsAddingEdu] = useState(false);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [eduForm, setEduForm] = useState<Omit<EducationItem, 'id'>>({
    institution: '',
    degree: '',
    field: '',
    startDate: '2020-01',
    endDate: '2024-01',
    current: false,
    grade: '',
    highlights: [''],
    location: '',
  });

  const [isAddingCert, setIsAddingCert] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certForm, setCertForm] = useState<Omit<CertificationItem, 'id'>>({
    name: '',
    issuer: '',
    issueDate: '2023-01',
    expiryDate: '',
    credentialUrl: '',
    credentialId: '',
  });

  const handleSaveEdu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduForm.institution || !eduForm.degree) return;
    const payload = {
      ...eduForm,
      highlights: eduForm.highlights.filter((h) => h.trim().length > 0),
    };
    if (editingEduId) {
      updateEducation(editingEduId, payload);
      setEditingEduId(null);
    } else {
      addEducation(payload);
      setIsAddingEdu(false);
    }
  };

  const handleSaveCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.name || !certForm.issuer) return;
    if (editingCertId) {
      updateCertification(editingCertId, certForm);
      setEditingCertId(null);
    } else {
      addCertification(certForm);
      setIsAddingCert(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-200 text-xs focus:outline-none focus:border-cyan-600 dark:focus:border-indigo-500';

  return (
    <div className="space-y-10 animate-in fade-in duration-200">
      {/* 1. Formal Education Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
              <span>Degrees &amp; Formal Education</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Manage academic qualifications, institutions, and honours.
            </p>
          </div>

          {!isAddingEdu && !editingEduId && (
            <button
              onClick={() => {
                setEduForm({
                  institution: '',
                  degree: '',
                  field: '',
                  startDate: '2020-01',
                  endDate: '2024-01',
                  current: false,
                  grade: '',
                  highlights: [''],
                  location: '',
                });
                setIsAddingEdu(true);
                setEditingEduId(null);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Degree</span>
            </button>
          )}
        </div>

        {/* Education Edit/Add form */}
        {(isAddingEdu || editingEduId) && (
          <form
            onSubmit={handleSaveEdu}
            className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-cyan-400 dark:border-indigo-500/50 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold text-cyan-800 dark:text-indigo-300">
                {editingEduId ? 'Edit Degree' : 'Add Degree / School'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingEdu(false);
                  setEditingEduId(null);
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Degree *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bachelor of Science (B.Sc.)"
                  value={eduForm.degree}
                  onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Field of Study</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science and Engineering"
                  value={eduForm.field}
                  onChange={(e) => setEduForm({ ...eduForm, field: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Institution / University *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. University of Engineering and Technology"
                  value={eduForm.institution}
                  onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Grade / CGPA</label>
                <input
                  type="text"
                  placeholder="e.g. CGPA 3.85 / 4.00"
                  value={eduForm.grade || ''}
                  onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Start Date</label>
                <input
                  type="text"
                  placeholder="2018-01"
                  value={eduForm.startDate}
                  onChange={(e) => setEduForm({ ...eduForm, startDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">End Date</label>
                <input
                  type="text"
                  placeholder="2022-05"
                  value={eduForm.endDate}
                  onChange={(e) => setEduForm({ ...eduForm, endDate: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsAddingEdu(false);
                  setEditingEduId(null);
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

        {/* List of Education entries */}
        <div className="space-y-3">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
            >
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{edu.degree}</h4>
                <div className="text-xs text-cyan-700 dark:text-indigo-400">
                  {edu.field} &bull; <span className="text-slate-600 dark:text-slate-300">{edu.institution}</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {edu.startDate} - {edu.endDate} {edu.grade ? `(${edu.grade})` : ''}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const { id, ...rest } = edu;
                    setEduForm(rest);
                    setEditingEduId(id);
                    setIsAddingEdu(false);
                  }}
                  className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteEducation(edu.id)}
                  className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950 border border-slate-200 dark:border-transparent text-rose-500 dark:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Certifications Section */}
      <div className="space-y-5 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>Verified Certifications</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Add professional certificates, licenses, and credential links.
            </p>
          </div>

          {!isAddingCert && !editingCertId && (
            <button
              onClick={() => {
                setCertForm({
                  name: '',
                  issuer: '',
                  issueDate: '2023-01',
                  expiryDate: '',
                  credentialUrl: '',
                  credentialId: '',
                });
                setIsAddingCert(true);
                setEditingCertId(null);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Certification</span>
            </button>
          )}
        </div>

        {/* Cert Form */}
        {(isAddingCert || editingCertId) && (
          <form
            onSubmit={handleSaveCert}
            className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-amber-400 dark:border-amber-500/50 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {editingCertId ? 'Edit Certification' : 'Add New Certification'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingCert(false);
                  setEditingCertId(null);
                }}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Certification Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Certified Solutions Architect"
                  value={certForm.name}
                  onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Issuing Organization *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amazon Web Services / Google Cloud"
                  value={certForm.issuer}
                  onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Issue Date (YYYY-MM)</label>
                <input
                  type="text"
                  placeholder="2023-08"
                  value={certForm.issueDate}
                  onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Credential ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. CERT-982312"
                  value={certForm.credentialId || ''}
                  onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Verification URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={certForm.credentialUrl || ''}
                  onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsAddingCert(false);
                  setEditingCertId(null);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {/* Cert list */}
        <div className="space-y-3">
          {certifications.map((cert) => (
            <div
              key={cert.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
            >
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{cert.name}</h4>
                <div className="text-xs text-amber-700 dark:text-amber-400">{cert.issuer}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Issued: {cert.issueDate} {cert.credentialId ? `• ID: ${cert.credentialId}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const { id, ...rest } = cert;
                    setCertForm(rest);
                    setEditingCertId(id);
                    setIsAddingCert(false);
                  }}
                  className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteCertification(cert.id)}
                  className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950 border border-slate-200 dark:border-transparent text-rose-500 dark:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
