import React, { useState, useEffect, useCallback } from 'react';
import type { Exercise, ExerciseEntry, TemplateField } from '../../types';
import { getExerciseEntries, saveExerciseEntry, deleteExerciseEntry } from '../../db/database';
import { getExerciseReflection } from '../../services/aiService';
import RatingInput from '../common/RatingInput';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';

interface ExerciseDetailProps {
  exercise: Exercise;
  onBack: () => void;
}

function BackIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function TemplateFieldInput({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: any;
  onChange: (key: string, val: any) => void;
}) {
  const baseTextarea = 'w-full rounded-xl border border-warmGray-200 px-4 py-3 text-sm text-warmGray-700 placeholder-warmGray-300 focus:outline-none focus:ring-2 focus:ring-calm-400 focus:border-transparent resize-none transition';
  const baseInput = 'w-full rounded-xl border border-warmGray-200 px-4 py-2.5 text-sm text-warmGray-700 placeholder-warmGray-300 focus:outline-none focus:ring-2 focus:ring-calm-400 focus:border-transparent transition';
  const baseSelect = 'w-full rounded-xl border border-warmGray-200 px-4 py-2.5 text-sm text-warmGray-700 bg-white focus:outline-none focus:ring-2 focus:ring-calm-400 focus:border-transparent transition';

  return (
    <div>
      <label className="block text-sm font-medium text-warmGray-700 mb-1.5">{field.label}</label>
      {field.type === 'textarea' && (
        <textarea
          rows={4}
          className={baseTextarea}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(field.key, e.target.value)}
        />
      )}
      {field.type === 'text' && (
        <input
          type="text"
          className={baseInput}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(field.key, e.target.value)}
        />
      )}
      {field.type === 'select' && field.options && (
        <select
          className={baseSelect}
          value={value ?? ''}
          onChange={(e) => onChange(field.key, e.target.value)}
        >
          <option value="">Select an option...</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}
      {field.type === 'rating' && (
        <RatingInput
          value={value ?? 0}
          onChange={(val) => onChange(field.key, val)}
          max={10}
        />
      )}
      {field.type === 'checklist' && field.options && (
        <div className="space-y-2">
          {field.options.map((opt) => {
            const checked = Array.isArray(value) ? value.includes(opt) : false;
            return (
              <label key={opt} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const current: string[] = Array.isArray(value) ? value : [];
                    onChange(field.key, checked ? current.filter((v) => v !== opt) : [...current, opt]);
                  }}
                  className="w-4 h-4 rounded border-warmGray-300 text-calm-600 focus:ring-calm-400"
                />
                <span className="text-sm text-warmGray-700 group-hover:text-warmGray-900">{opt}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ExerciseDetail({ exercise, onBack }: ExerciseDetailProps) {
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [reflections, setReflections] = useState('');
  const [rating, setRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [aiReflection, setAiReflection] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [entries, setEntries] = useState<ExerciseEntry[]>([]);
  const [entriesLoading, setEntriesLoading] = useState(true);

  const [editingEntry, setEditingEntry] = useState<ExerciseEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const loadEntries = useCallback(async () => {
    setEntriesLoading(true);
    const loaded = await getExerciseEntries(exercise.number);
    loaded.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
    setEntries(loaded);
    setEntriesLoading(false);
  }, [exercise.number]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  function handleFieldChange(key: string, val: any) {
    setResponses((prev) => ({ ...prev, [key]: val }));
  }

  function resetForm() {
    setResponses({});
    setReflections('');
    setRating(0);
    setAiReflection('');
    setEditingEntry(null);
  }

  function populateFormFromEntry(entry: ExerciseEntry) {
    setResponses(entry.responses ?? {});
    setReflections(entry.reflections ?? '');
    setRating(entry.rating ?? 0);
    setAiReflection(entry.aiReflection ?? '');
    setEditingEntry(entry);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSave() {
    setSaving(true);
    const now = new Date().toISOString();
    const entry: ExerciseEntry = {
      ...(editingEntry ?? {}),
      exerciseId: exercise.id,
      exerciseNumber: exercise.number,
      createdAt: editingEntry?.createdAt ?? now,
      updatedAt: now,
      responses,
      reflections,
      rating: rating > 0 ? rating : undefined,
      aiReflection: aiReflection || undefined,
      completed: true,
    };
    await saveExerciseEntry(entry);
    await loadEntries();
    setSaving(false);
    setSaveSuccess(true);
    resetForm();
    setTimeout(() => setSaveSuccess(false), 2500);
  }

  async function handleGetAiReflection() {
    setAiLoading(true);
    const allResponses: Record<string, any> = { ...responses };
    if (reflections) allResponses['Personal Reflections'] = reflections;
    const result = await getExerciseReflection(exercise.title, allResponses);
    setAiReflection(result);
    setAiLoading(false);
  }

  async function handleDeleteConfirm() {
    if (deleteTarget === null) return;
    await deleteExerciseEntry(deleteTarget);
    setDeleteTarget(null);
    await loadEntries();
  }

  const hasContent = Object.values(responses).some((v) => v !== undefined && v !== '' && v !== 0) || reflections.trim().length > 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-warmGray-500 hover:text-warmGray-800 mb-6 transition-colors group"
      >
        <span className="group-hover:-translate-x-0.5 transition-transform">
          <BackIcon />
        </span>
        All Exercises
      </button>

      {/* Title block */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <span className="w-9 h-9 rounded-xl bg-calm-100 text-calm-700 text-sm font-bold flex items-center justify-center flex-shrink-0">
            {exercise.number}
          </span>
          <h1 className="text-2xl font-semibold text-warmGray-800">{exercise.title}</h1>
        </div>
        <p className="text-warmGray-500 leading-relaxed pl-12">{exercise.description}</p>
      </div>

      {/* Instructions */}
      <div className="bg-calm-50 border border-calm-200 rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-calm-800 uppercase tracking-wide mb-3">Instructions</h2>
        <ol className="space-y-2">
          {exercise.instructions.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-warmGray-700">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-calm-200 text-calm-800 text-xs font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      {/* Reflection prompts */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-8">
        <h2 className="text-sm font-semibold text-amber-800 uppercase tracking-wide mb-3">Reflection Prompts</h2>
        <ul className="space-y-2">
          {exercise.prompts.map((prompt, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-warmGray-700">
              <span className="flex-shrink-0 text-amber-400 mt-0.5">&#8226;</span>
              {prompt}
            </li>
          ))}
        </ul>
      </div>

      {/* Form */}
      <div className="bg-white border border-warmGray-200 rounded-2xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-warmGray-800 mb-1">
          {editingEntry ? 'Edit Entry' : 'New Entry'}
        </h2>
        {editingEntry && (
          <p className="text-xs text-warmGray-400 mb-4">
            Editing entry from {formatDate(editingEntry.createdAt)}
          </p>
        )}

        {/* Template fields */}
        {exercise.templateFields && exercise.templateFields.length > 0 && (
          <div className="space-y-5 mb-6">
            {exercise.templateFields.map((field) => (
              <TemplateFieldInput
                key={field.key}
                field={field}
                value={responses[field.key]}
                onChange={handleFieldChange}
              />
            ))}
          </div>
        )}

        {/* Personal reflections */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-warmGray-700 mb-1.5">
            Personal Reflections
          </label>
          <textarea
            rows={4}
            className="w-full rounded-xl border border-warmGray-200 px-4 py-3 text-sm text-warmGray-700 placeholder-warmGray-300 focus:outline-none focus:ring-2 focus:ring-calm-400 focus:border-transparent resize-none transition"
            placeholder="Any additional thoughts, feelings, or observations from this exercise..."
            value={reflections}
            onChange={(e) => setReflections(e.target.value)}
          />
        </div>

        {/* Overall rating */}
        <div className="mb-6">
          <RatingInput
            value={rating}
            onChange={setRating}
            max={10}
            label="How was this exercise for you? (1-10)"
          />
        </div>

        {/* AI Reflection section */}
        <div className="mb-6">
          <button
            type="button"
            onClick={handleGetAiReflection}
            disabled={aiLoading || !hasContent}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-calm-700 bg-calm-50 hover:bg-calm-100 border border-calm-200 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SparkleIcon />
            {aiLoading ? 'Getting reflection...' : 'Get AI Reflection'}
          </button>
          {!hasContent && (
            <p className="text-xs text-warmGray-400 mt-1.5">Fill in at least one field above to request a reflection.</p>
          )}

          {aiLoading && <LoadingSpinner size="sm" message="Generating a thoughtful reflection..." />}

          {aiReflection && !aiLoading && (
            <div className="mt-4 bg-calm-50 border border-calm-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-calm-700 uppercase tracking-wide mb-2">AI Reflection</p>
              <p className="text-sm text-warmGray-700 leading-relaxed whitespace-pre-wrap">{aiReflection}</p>
            </div>
          )}
        </div>

        {/* Save / Cancel */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !hasContent}
            className="flex-1 sm:flex-none bg-calm-600 hover:bg-calm-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            {saving ? 'Saving...' : editingEntry ? 'Update Entry' : 'Save Entry'}
          </button>
          {editingEntry && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-warmGray-500 hover:text-warmGray-700 px-4 py-2.5 rounded-xl border border-warmGray-200 hover:bg-warmGray-50 transition-colors"
            >
              Cancel Edit
            </button>
          )}
          {saveSuccess && (
            <span className="text-sm text-green-600 font-medium">Saved!</span>
          )}
        </div>
      </div>

      {/* Previous entries */}
      <div>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-4">
          Previous Entries
          {entries.length > 0 && (
            <span className="ml-2 text-sm font-normal text-warmGray-400">({entries.length})</span>
          )}
        </h2>

        {entriesLoading && <LoadingSpinner size="sm" message="Loading entries..." />}

        {!entriesLoading && entries.length === 0 && (
          <p className="text-sm text-warmGray-400 italic">No entries yet. Complete the form above to save your first entry.</p>
        )}

        {!entriesLoading && entries.length > 0 && (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="bg-white border border-warmGray-200 rounded-xl shadow-sm overflow-hidden">
                {/* Entry header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-warmGray-100 bg-warmGray-50">
                  <span className="text-xs text-warmGray-500">{formatDate(entry.createdAt)}</span>
                  <div className="flex items-center gap-2">
                    {entry.rating !== undefined && entry.rating > 0 && (
                      <span className="text-xs font-medium text-calm-600 bg-calm-50 px-2 py-0.5 rounded-full">
                        Rated {entry.rating}/10
                      </span>
                    )}
                    <button
                      onClick={() => populateFormFromEntry(entry)}
                      className="flex items-center gap-1 text-xs text-warmGray-500 hover:text-calm-700 px-2 py-1 rounded-lg hover:bg-calm-50 transition-colors"
                      title="Edit this entry"
                    >
                      <EditIcon />
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(entry.id!)}
                      className="flex items-center gap-1 text-xs text-warmGray-500 hover:text-status-danger px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete this entry"
                    >
                      <TrashIcon />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Entry body */}
                <div className="px-5 py-4 space-y-3">
                  {exercise.templateFields?.map((field) => {
                    const val = entry.responses?.[field.key];
                    if (val === undefined || val === '' || (Array.isArray(val) && val.length === 0) || val === 0) return null;
                    return (
                      <div key={field.key}>
                        <p className="text-xs font-semibold text-warmGray-500 uppercase tracking-wide mb-0.5">{field.label}</p>
                        {field.type === 'checklist' && Array.isArray(val) ? (
                          <div className="flex flex-wrap gap-1.5">
                            {val.map((item: string) => (
                              <span key={item} className="text-xs bg-warmGray-100 text-warmGray-600 px-2 py-0.5 rounded-full">{item}</span>
                            ))}
                          </div>
                        ) : field.type === 'rating' ? (
                          <p className="text-sm text-warmGray-700">{val}/10</p>
                        ) : (
                          <p className="text-sm text-warmGray-700 whitespace-pre-wrap">{String(val)}</p>
                        )}
                      </div>
                    );
                  })}

                  {entry.reflections?.trim() && (
                    <div>
                      <p className="text-xs font-semibold text-warmGray-500 uppercase tracking-wide mb-0.5">Personal Reflections</p>
                      <p className="text-sm text-warmGray-700 whitespace-pre-wrap">{entry.reflections}</p>
                    </div>
                  )}

                  {entry.aiReflection?.trim() && (
                    <div className="bg-calm-50 border border-calm-100 rounded-lg p-3">
                      <p className="text-xs font-semibold text-calm-700 uppercase tracking-wide mb-1">AI Reflection</p>
                      <p className="text-sm text-warmGray-700 whitespace-pre-wrap">{entry.aiReflection}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Entry"
        message="Are you sure you want to delete this entry? This cannot be undone."
        confirmText="Delete"
        cancelText="Keep it"
        variant="danger"
      />
    </div>
  );
}
