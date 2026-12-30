import React from 'react';
import { Download, RefreshCcw, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    analyses,
    reports,
    clearDemoData,
    restoreDemoData,
    clearAllLocalData,
    resetQuizProgress,
    importLocalBackup,
    toast,
  } = useApp();

  const handleExportBackup = () => {
    const payload = JSON.stringify({ analyses, reports, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truthtrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Workspace JSON backup exported.', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importLocalBackup(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Configure appearance, language direction, sample demonstration data, and local workspace backups.
        </p>
      </div>

      {/* Appearance & Language */}
      <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5">
        <h2 className="text-sm font-semibold">Appearance & Localization</h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Theme Mode</p>
            <p className="text-xs text-neutral-500">Switch between crisp editorial light and deep charcoal dark mode.</p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-neutral-200/70 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`px-3 py-1 text-xs font-medium rounded ${
                settings.theme === 'light' ? 'bg-white text-neutral-950 shadow-xs' : 'text-neutral-500'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`px-3 py-1 text-xs font-medium rounded ${
                settings.theme === 'dark' ? 'bg-neutral-800 text-white' : 'text-neutral-500'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <div>
            <p className="text-sm font-medium">Interface Language</p>
            <p className="text-xs text-neutral-500">Toggle between English (LTR) and Urdu / اردو (RTL).</p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-neutral-200/70 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => updateSettings({ language: 'en' })}
              className={`px-3 py-1 text-xs font-medium rounded ${
                settings.language === 'en' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white' : 'text-neutral-500'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ language: 'ur' })}
              className={`px-3 py-1 text-xs font-medium rounded ${
                settings.language === 'ur' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white' : 'text-neutral-500'
              }`}
            >
              اردو
            </button>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4">
        <h2 className="text-sm font-semibold">Workspace Data & Backups</h2>
        <p className="text-xs text-neutral-500 leading-relaxed">
          Your analyses, reports, bookmarks, quiz progress, and notification history are stored locally in your browser (`localStorage`). Server-registered user accounts and audit logs are persisted on the application server.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON Backup
          </button>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import Backup
            <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={restoreDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Restore Sample Demo Data
          </button>
          <button
            type="button"
            onClick={clearDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Remove Demo Data Only
          </button>
          <button
            type="button"
            onClick={resetQuizProgress}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Reset Quiz Progress
          </button>
          <button
            type="button"
            onClick={clearAllLocalData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 border border-red-300 dark:border-red-900 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All Local Data
          </button>
        </div>
      </div>

      {/* Keyboard & Accessibility */}
      <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
        <h2 className="text-sm font-semibold text-neutral-950 dark:text-white mb-2">
          Accessibility
        </h2>
        <p>Use <span className="font-mono">Tab</span> / <span className="font-mono">Shift + Tab</span> to navigate controls with visible focus rings.</p>
        <p>Press <span className="font-mono">Escape</span> to dismiss open mobile navigation or notification panels.</p>
        <p>Reduced-motion system preferences are automatically respected across all transitions and charts.</p>
      </div>
    </div>
  );
}
