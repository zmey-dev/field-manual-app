import React, { useState, useEffect } from 'react';
import { exercises, exerciseCategories } from '../../data/exercises';
import { useApp } from '../../contexts/AppContext';
import { getExerciseEntries } from '../../db/database';
import type { Exercise } from '../../types';
import ExerciseDetail from './ExerciseDetail';

function LockIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  );
}

export default function ExercisesPage() {
  const { isWorkbookTier } = useApp();
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [entryCounts, setEntryCounts] = useState<Record<string, number>>({});
  const [lockedNotice, setLockedNotice] = useState<number | null>(null);

  useEffect(() => {
    async function loadCounts() {
      const counts: Record<string, number> = {};
      await Promise.all(
        exercises.map(async (ex) => {
          const entries = await getExerciseEntries(ex.number);
          counts[ex.id] = entries.length;
        })
      );
      setEntryCounts(counts);
    }
    loadCounts();
  }, []);

  function handleExerciseClick(exercise: Exercise) {
    const isLocked = exercise.tier === 'workbook' && !isWorkbookTier;
    if (isLocked) {
      setLockedNotice(exercise.number);
      setTimeout(() => setLockedNotice(null), 3000);
      return;
    }
    setSelectedExercise(exercise);
  }

  if (selectedExercise) {
    return (
      <ExerciseDetail
        exercise={selectedExercise}
        onBack={() => setSelectedExercise(null)}
      />
    );
  }

  const categoryGroups = (['awareness', 'processing', 'integration', 'growth'] as const).map(cat => ({
    key: cat,
    meta: exerciseCategories[cat],
    items: exercises.filter(ex => ex.category === cat),
  }));

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-warmGray-800 mb-2">Healing Exercises</h1>
        <p className="text-warmGray-500 leading-relaxed">
          Twelve structured exercises to guide your healing journey — from building awareness to envisioning your future self.
        </p>
      </div>

      {/* Tier notice */}
      {!isWorkbookTier && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex items-start gap-3">
          <LockIcon />
          <p className="text-amber-800 text-sm leading-relaxed">
            <strong>Workbook exercises are locked.</strong> Exercises marked with a lock icon require workbook access. The free exercises are fully available to you.
          </p>
        </div>
      )}

      {/* Locked notice toast */}
      {lockedNotice !== null && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-warmGray-800 text-white text-sm px-5 py-3 rounded-full shadow-lg flex items-center gap-2 fade-in">
          <LockIcon />
          Exercise {lockedNotice} requires workbook access.
        </div>
      )}

      {/* Exercise groups */}
      <div className="space-y-10">
        {categoryGroups.map(({ key, meta, items }) => (
          <section key={key}>
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${meta.color}`}>
                {meta.label}
              </span>
              <span className="text-sm text-warmGray-400">{meta.description}</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {items.map((exercise) => {
                const isLocked = exercise.tier === 'workbook' && !isWorkbookTier;
                const count = entryCounts[exercise.id] ?? 0;

                return (
                  <button
                    key={exercise.id}
                    onClick={() => handleExerciseClick(exercise)}
                    className={`text-left bg-white border rounded-xl p-5 shadow-sm transition-all duration-150 group ${
                      isLocked
                        ? 'border-warmGray-200 opacity-70 cursor-pointer hover:opacity-90'
                        : 'border-warmGray-200 hover:border-calm-400 hover:shadow-md'
                    }`}
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-warmGray-100 text-warmGray-600 text-xs font-bold flex items-center justify-center group-hover:bg-calm-100 group-hover:text-calm-700 transition-colors">
                          {exercise.number}
                        </span>
                        <span className="font-semibold text-warmGray-800 text-sm leading-tight truncate">
                          {exercise.title}
                        </span>
                      </div>

                      {/* Tier badge */}
                      {isLocked ? (
                        <span className="flex-shrink-0 flex items-center gap-1 text-xs font-medium text-warmGray-400 bg-warmGray-100 px-2 py-0.5 rounded-full">
                          <LockIcon />
                          Workbook
                        </span>
                      ) : exercise.tier === 'workbook' ? (
                        <span className="flex-shrink-0 text-xs font-medium text-calm-700 bg-calm-50 px-2 py-0.5 rounded-full">
                          Workbook
                        </span>
                      ) : (
                        <span className="flex-shrink-0 text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                          Free
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-warmGray-500 leading-relaxed mb-3 line-clamp-2">
                      {exercise.description}
                    </p>

                    {/* Footer row */}
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${meta.color}`}>
                        {meta.label}
                      </span>
                      {count > 0 && (
                        <span className="flex items-center gap-1 text-xs text-calm-600 font-medium">
                          <CheckIcon />
                          {count} {count === 1 ? 'entry' : 'entries'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
