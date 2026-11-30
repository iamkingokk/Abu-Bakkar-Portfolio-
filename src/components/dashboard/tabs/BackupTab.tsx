import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { Download, Upload, RotateCcw, Copy, Check, FileJson } from 'lucide-react';
import { PortfolioData } from '../../../types';

export const BackupTab: React.FC = () => {
  const { data, resetToDefault, importData } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object' && parsed.personal) {
          importData(parsed as PortfolioData);
          setImportStatus('Portfolio data successfully imported and synced!');
          setTimeout(() => setImportStatus(null), 4000);
        } else {
          setImportStatus('Invalid JSON file format. Make sure it matches the Portfolio schema.');
        }
      } catch (err) {
        setImportStatus('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    resetToDefault();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileJson className="w-5 h-5 text-cyan-600 dark:text-indigo-400" />
          <span>Backup, Export &amp; Import Studio</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Take full control of your portfolio data: download full JSON backups, import pre-made configurations, or reset state.
        </p>
      </div>

      {importStatus && (
        <div className="p-4 rounded-xl bg-cyan-50 dark:bg-indigo-950/80 border border-cyan-200 dark:border-indigo-800 text-cyan-800 dark:text-indigo-300 text-xs font-semibold">
          {importStatus}
        </div>
      )}

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Export Card */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-indigo-950/80 text-cyan-700 dark:text-indigo-400 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Export Full JSON</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Download your complete portfolio snapshot (experiences, skills, projects, and personal info) as a `.json` file.
            </p>
          </div>

          <button
            onClick={handleExportJSON}
            className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            Download Backup (.json)
          </button>
        </div>

        {/* Import Card */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Import JSON Backup</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Upload a previously exported `.json` file to restore or transfer your complete portfolio data.
            </p>
          </div>

          <label className="w-full py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold text-center cursor-pointer block border border-slate-300 dark:border-slate-700 transition-all">
            <span>Select JSON File</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {/* Reset Card */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reset Default Data</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Restore the portfolio data back to the clean starter template with sample projects and experience.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/80 hover:bg-rose-100 dark:hover:bg-rose-900 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-semibold transition-all"
          >
            Reset to Starter Template
          </button>
        </div>
      </div>

      {/* Raw JSON viewer */}
      <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Live Raw JSON Schema
          </h3>
          <button
            onClick={handleCopyJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300 text-xs font-medium"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Raw JSON'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-400 max-h-72 overflow-y-auto leading-normal">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
};
