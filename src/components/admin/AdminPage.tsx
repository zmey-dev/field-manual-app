import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../../db/database';
import type { FeedbackEntry, UsageMetric } from '../../types';

const ADMIN_PASSWORD = 'fieldmanual_admin';

interface ExerciseCount {
  exerciseNumber: number;
  count: number;
}

interface AdminData {
  totalProfiles: number;
  exerciseCounts: ExerciseCount[];
  feedback: FeedbackEntry[];
  metrics: UsageMetric[];
}

function BarChart({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 text-xs text-warmGray-600 truncate flex-shrink-0">{label}</span>
      <div className="flex-1 bg-warmGray-100 rounded-full h-4 overflow-hidden">
        <div
          className="h-4 bg-calm-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-xs text-warmGray-700 text-right">{value}</span>
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg
          key={i}
          className={`w-4 h-4 ${i <= rating ? 'text-yellow-400' : 'text-warmGray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(false);

  const [feedbackFilter, setFeedbackFilter] = useState<'all' | '1' | '2' | '3' | '4' | '5'>('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [profiles, allEntries, feedback, metrics] = await Promise.all([
        db.traumaProfiles.count(),
        db.exerciseEntries.toArray(),
        db.feedback.orderBy('timestamp').reverse().toArray(),
        db.usageMetrics.orderBy('timestamp').reverse().limit(500).toArray(),
      ]);

      // Aggregate exercise entries by exercise number
      const countMap = new Map<number, number>();
      allEntries.forEach(e => {
        countMap.set(e.exerciseNumber, (countMap.get(e.exerciseNumber) ?? 0) + 1);
      });
      const exerciseCounts: ExerciseCount[] = Array.from(countMap.entries())
        .map(([exerciseNumber, count]) => ({ exerciseNumber, count }))
        .sort((a, b) => a.exerciseNumber - b.exerciseNumber);

      setData({ totalProfiles: profiles, exerciseCounts, feedback, metrics });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) loadData();
  }, [authenticated, loadData]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('Incorrect password.');
    }
  }

  function handleExportFeedbackCsv() {
    if (!data) return;
    const rows = [
      ['id', 'timestamp', 'page', 'rating', 'comment', 'exerciseNumber'],
      ...data.feedback.map(f => [
        String(f.id ?? ''),
        f.timestamp,
        f.page,
        String(f.rating),
        `"${(f.comment ?? '').replace(/"/g, '""')}"`,
        String(f.exerciseNumber ?? ''),
      ]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feedback-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Login screen ---
  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white border border-warmGray-200 rounded-calm p-8 w-full max-w-sm shadow-sm">
          <h1 className="text-xl font-semibold text-warmGray-900 mb-1">Admin Dashboard</h1>
          <p className="text-warmGray-500 text-sm mb-6">Enter the admin password to continue.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-warmGray-700 mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setPasswordError(''); }}
                className="w-full px-4 py-2.5 border border-warmGray-200 rounded-calm text-warmGray-800 focus:outline-none focus:ring-2 focus:ring-calm-300 text-sm"
                autoFocus
              />
              {passwordError && (
                <p className="mt-1.5 text-red-600 text-sm">{passwordError}</p>
              )}
            </div>
            <button type="submit" className="btn-primary w-full">
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- Loading ---
  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-warmGray-400 text-sm">Loading admin data…</div>
      </div>
    );
  }

  // --- Computed values ---
  const avgRating = data.feedback.length > 0
    ? (data.feedback.reduce((sum, f) => sum + f.rating, 0) / data.feedback.length).toFixed(1)
    : 'N/A';

  const maxExerciseCount = data.exerciseCounts.length > 0
    ? Math.max(...data.exerciseCounts.map(e => e.count))
    : 1;

  // Event frequency for usage metrics
  const eventMap = new Map<string, number>();
  data.metrics.forEach(m => {
    eventMap.set(m.event, (eventMap.get(m.event) ?? 0) + 1);
  });
  const eventCounts = Array.from(eventMap.entries())
    .map(([event, count]) => ({ event, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  const maxEventCount = eventCounts.length > 0 ? Math.max(...eventCounts.map(e => e.count)) : 1;

  const filteredFeedback = feedbackFilter === 'all'
    ? data.feedback
    : data.feedback.filter(f => String(f.rating) === feedbackFilter);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-warmGray-900">Admin Dashboard</h1>
        <button
          onClick={() => { setAuthenticated(false); setPassword(''); }}
          className="text-sm text-warmGray-500 hover:text-warmGray-700 transition-colors"
        >
          Sign out
        </button>
      </div>

      {/* Metric cards */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-3">Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Users', value: data.totalProfiles },
            { label: 'Exercise Entries', value: data.exerciseCounts.reduce((s, e) => s + e.count, 0) },
            { label: 'Feedback Submissions', value: data.feedback.length },
            { label: 'Average Rating', value: avgRating },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white border border-warmGray-100 rounded-calm p-4">
              <div className="text-2xl font-bold text-warmGray-900">{value}</div>
              <div className="text-xs text-warmGray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Exercise completion metrics */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-3">Exercise Completion</h2>
        {data.exerciseCounts.length === 0 ? (
          <p className="text-warmGray-400 text-sm">No exercise entries recorded yet.</p>
        ) : (
          <div className="bg-white border border-warmGray-100 rounded-calm p-5 space-y-3">
            {data.exerciseCounts.map(({ exerciseNumber, count }) => (
              <BarChart
                key={exerciseNumber}
                label={`Exercise #${exerciseNumber}`}
                value={count}
                max={maxExerciseCount}
              />
            ))}
          </div>
        )}
      </section>

      {/* Feedback dashboard */}
      <section>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
          <h2 className="text-lg font-semibold text-warmGray-800">Feedback</h2>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex gap-1">
              {(['all', '5', '4', '3', '2', '1'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFeedbackFilter(f)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    feedbackFilter === f
                      ? 'bg-calm-600 text-white'
                      : 'bg-warmGray-100 text-warmGray-600 hover:bg-warmGray-200'
                  }`}
                >
                  {f === 'all' ? 'All' : `${f}★`}
                </button>
              ))}
            </div>
            <button
              onClick={handleExportFeedbackCsv}
              className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
          </div>
        </div>

        {filteredFeedback.length === 0 ? (
          <p className="text-warmGray-400 text-sm">
            {data.feedback.length === 0 ? 'No feedback submitted yet.' : 'No entries match this filter.'}
          </p>
        ) : (
          <div className="space-y-3">
            {filteredFeedback.map((f, i) => (
              <div key={f.id ?? i} className="bg-white border border-warmGray-100 rounded-calm p-4">
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StarRating rating={f.rating} />
                    <span className="text-xs text-warmGray-500 bg-warmGray-100 px-2 py-0.5 rounded-full">
                      {f.page}
                    </span>
                    {f.exerciseNumber != null && (
                      <span className="text-xs text-calm-600 bg-calm-50 px-2 py-0.5 rounded-full">
                        Exercise #{f.exerciseNumber}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-warmGray-400 flex-shrink-0">
                    {new Date(f.timestamp).toLocaleDateString()}
                  </span>
                </div>
                {f.comment && (
                  <p className="text-warmGray-700 text-sm leading-relaxed">{f.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Usage metrics */}
      <section>
        <h2 className="text-lg font-semibold text-warmGray-800 mb-3">Usage Metrics (Top Events)</h2>
        {eventCounts.length === 0 ? (
          <p className="text-warmGray-400 text-sm">No usage events recorded yet.</p>
        ) : (
          <div className="bg-white border border-warmGray-100 rounded-calm p-5 space-y-3">
            {eventCounts.map(({ event, count }) => (
              <BarChart key={event} label={event} value={count} max={maxEventCount} />
            ))}
          </div>
        )}

        {/* Page breakdown */}
        {data.metrics.length > 0 && (() => {
          const pageMap = new Map<string, number>();
          data.metrics.forEach(m => {
            pageMap.set(m.page, (pageMap.get(m.page) ?? 0) + 1);
          });
          const pageCounts = Array.from(pageMap.entries())
            .sort((a, b) => b[1] - a[1]);
          const maxPage = Math.max(...pageCounts.map(p => p[1]));
          return (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-warmGray-700 mb-3">Page Views</h3>
              <div className="space-y-3">
                {pageCounts.map(([page, count]) => (
                  <BarChart key={page} label={page} value={count} max={maxPage} />
                ))}
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
