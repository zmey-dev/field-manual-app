import React, { useState, useEffect, useRef } from 'react';
import { exportAllData, importData, resetAllData, db } from '../../db/database';
import ConfirmDialog from '../common/ConfirmDialog';
import jsPDF from 'jspdf';

interface DataCounts {
  profiles: number;
  exerciseEntries: number;
  chatMessages: number;
  planEntries: number;
}

export default function DataPage() {
  const [counts, setCounts] = useState<DataCounts>({
    profiles: 0,
    exerciseEntries: 0,
    chatMessages: 0,
    planEntries: 0,
  });
  const [loadingCounts, setLoadingCounts] = useState(true);

  const [apiKey, setApiKey] = useState('');
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [apiKeySaved, setApiKeySaved] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('openai_api_key');
    if (stored) setApiKey(stored);
  }, []);

  useEffect(() => {
    loadCounts();
  }, []);

  async function loadCounts() {
    setLoadingCounts(true);
    try {
      const [profiles, exerciseEntries, chatMessages, planEntries] = await Promise.all([
        db.traumaProfiles.count(),
        db.exerciseEntries.count(),
        db.chatMessages.count(),
        db.healingPlans.count(),
      ]);
      setCounts({ profiles, exerciseEntries, chatMessages, planEntries });
    } finally {
      setLoadingCounts(false);
    }
  }

  function handleSaveApiKey() {
    const trimmed = apiKey.trim();
    if (trimmed) {
      localStorage.setItem('openai_api_key', trimmed);
    } else {
      localStorage.removeItem('openai_api_key');
    }
    setApiKeySaved(true);
    setTimeout(() => setApiKeySaved(false), 2500);
  }

  function handleClearApiKey() {
    setApiKey('');
    localStorage.removeItem('openai_api_key');
    setApiKeySaved(true);
    setTimeout(() => setApiKeySaved(false), 2500);
  }

  async function handleExportJson() {
    setExporting(true);
    try {
      const json = await exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `field-manual-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    setExportingPdf(true);
    try {
      const [profiles, entries, messages, plans] = await Promise.all([
        db.traumaProfiles.toArray(),
        db.exerciseEntries.toArray(),
        db.chatMessages.toArray(),
        db.healingPlans.toArray(),
      ]);

      const doc = new jsPDF({ unit: 'pt', format: 'letter' });
      const margin = 50;
      const pageWidth = doc.internal.pageSize.getWidth();
      const lineHeight = 18;
      let y = margin;

      const checkPage = (needed = lineHeight) => {
        if (y + needed > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
      };

      const writeLine = (text: string, size = 11, bold = false) => {
        checkPage();
        doc.setFontSize(size);
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        const lines = doc.splitTextToSize(text, pageWidth - margin * 2);
        doc.text(lines, margin, y);
        y += lineHeight * lines.length;
      };

      const writeSection = (title: string) => {
        checkPage(lineHeight * 2);
        y += 8;
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text(title, margin, y);
        y += lineHeight;
        doc.setDrawColor(180, 180, 180);
        doc.line(margin, y - 4, pageWidth - margin, y - 4);
        y += 4;
      };

      // Title
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Field Manual — Data Export', margin, y);
      y += lineHeight * 1.5;
      writeLine(`Exported: ${new Date().toLocaleString()}`, 10);
      y += 12;

      // Summary
      writeSection('Summary');
      writeLine(`Trauma profiles: ${profiles.length}`);
      writeLine(`Exercise entries: ${entries.length}`);
      writeLine(`Chat messages: ${messages.length}`);
      writeLine(`Healing plans: ${plans.length}`);

      // Exercise entries
      if (entries.length > 0) {
        writeSection('Exercise Entries');
        entries.slice(0, 50).forEach((e, i) => {
          writeLine(`Entry ${i + 1} — Exercise #${e.exerciseNumber} (${e.createdAt.slice(0, 10)})`, 11, true);
          if (e.reflections) writeLine(`Reflection: ${e.reflections}`, 10);
          if (e.rating != null) writeLine(`Rating: ${e.rating}/10`, 10);
          y += 4;
        });
        if (entries.length > 50) writeLine(`... and ${entries.length - 50} more entries not shown.`, 10);
      }

      // Healing plan goals
      if (plans.length > 0) {
        const plan = plans[plans.length - 1];
        writeSection('Healing Plan Goals');
        (plan.goals || []).forEach(g => writeLine(`• ${g}`, 10));
        if (plan.notes) {
          y += 4;
          writeLine('Notes:', 10, true);
          writeLine(plan.notes, 10);
        }
      }

      doc.save(`field-manual-summary-${new Date().toISOString().slice(0, 10)}.pdf`);
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportError('');
    setImportSuccess('');
    try {
      const text = await file.text();
      await importData(text);
      await loadCounts();
      setImportSuccess('Data imported successfully. Your information has been restored.');
    } catch (err: any) {
      setImportError(`Import failed: ${err?.message ?? 'Invalid file format.'}`);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleReset() {
    await resetAllData();
    await loadCounts();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  }

  const metricCards = [
    { label: 'Trauma Profiles', value: counts.profiles, icon: '👤' },
    { label: 'Exercise Entries', value: counts.exerciseEntries, icon: '📝' },
    { label: 'Chat Messages', value: counts.chatMessages, icon: '💬' },
    { label: 'Healing Plans', value: counts.planEntries, icon: '🗓️' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-10">
      <h1 className="text-2xl font-semibold text-warmGray-900">Your Data</h1>

      {/* Data overview */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-3">Data Overview</h2>
        {loadingCounts ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-warmGray-100 rounded-calm h-20 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {metricCards.map(({ label, value, icon }) => (
              <div key={label} className="bg-white border border-warmGray-100 rounded-calm p-4 flex items-center gap-3">
                <span className="text-2xl" role="img" aria-label={label}>{icon}</span>
                <div>
                  <div className="text-2xl font-bold text-warmGray-900">{value}</div>
                  <div className="text-xs text-warmGray-500">{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* OpenAI API Key */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-1">OpenAI API Key</h2>
        <p className="text-warmGray-500 text-sm mb-4">
          Required for AI chat features. Stored only in your browser's localStorage — never sent to any server by this
          app.
        </p>
        <div className="bg-white border border-warmGray-200 rounded-calm p-5 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={apiKeyVisible ? 'text' : 'password'}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-4 py-2.5 pr-10 border border-warmGray-200 rounded-calm text-warmGray-800 placeholder-warmGray-400 focus:outline-none focus:ring-2 focus:ring-calm-300 text-sm font-mono"
                aria-label="OpenAI API key"
              />
              <button
                type="button"
                onClick={() => setApiKeyVisible(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-warmGray-400 hover:text-warmGray-600"
                aria-label={apiKeyVisible ? 'Hide key' : 'Show key'}
              >
                {apiKeyVisible ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            <button onClick={handleSaveApiKey} className="btn-primary px-4 py-2.5 text-sm">
              Save
            </button>
            <button onClick={handleClearApiKey} className="btn-secondary px-4 py-2.5 text-sm">
              Clear
            </button>
          </div>
          {apiKeySaved && (
            <p className="text-calm-700 text-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              API key updated.
            </p>
          )}
        </div>
      </section>

      {/* Export */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-1">Export Your Data</h2>
        <p className="text-warmGray-500 text-sm mb-4">
          Download a full backup of your data to keep a copy or transfer to another device.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportJson}
            disabled={exporting}
            className="btn-primary flex items-center gap-2 disabled:opacity-60"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {exporting ? 'Exporting…' : 'Export as JSON'}
          </button>
          <button
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="btn-secondary flex items-center gap-2 disabled:opacity-60"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {exportingPdf ? 'Generating…' : 'Export Summary PDF'}
          </button>
        </div>
      </section>

      {/* Import */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-1">Import Data</h2>
        <p className="text-warmGray-500 text-sm mb-4">
          Restore from a previously exported JSON backup. This will replace all current data.
        </p>
        <div className="bg-white border border-warmGray-200 rounded-calm p-5">
          <label className="block">
            <span className="sr-only">Choose backup file</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              disabled={importing}
              className="block w-full text-sm text-warmGray-600 file:mr-4 file:py-2 file:px-4 file:rounded-calm file:border-0 file:text-sm file:font-medium file:bg-calm-50 file:text-calm-700 hover:file:bg-calm-100 disabled:opacity-60 cursor-pointer"
            />
          </label>
          {importing && <p className="mt-2 text-warmGray-500 text-sm">Importing…</p>}
          {importSuccess && (
            <p className="mt-2 text-calm-700 text-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {importSuccess}
            </p>
          )}
          {importError && (
            <p className="mt-2 text-red-600 text-sm">{importError}</p>
          )}
        </div>
      </section>

      {/* Reset */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-1">Reset All Data</h2>
        <p className="text-warmGray-500 text-sm mb-4">
          Permanently delete all profiles, exercises, chat history, and settings from this device. This cannot be
          undone.
        </p>
        <button
          onClick={() => setResetDialogOpen(true)}
          className="px-5 py-2.5 bg-red-50 text-red-700 border border-red-200 rounded-calm text-sm font-medium hover:bg-red-100 transition-colors"
        >
          Reset All Data
        </button>
        {resetDone && (
          <p className="mt-2 text-warmGray-600 text-sm">All data has been cleared.</p>
        )}
      </section>

      <ConfirmDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleReset}
        title="Reset All Data"
        message="This will permanently delete all your profiles, exercise entries, chat history, healing plans, and settings. This action cannot be undone. Are you sure?"
        confirmText="Yes, delete everything"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
}
