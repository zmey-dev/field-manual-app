import React, { useState, useEffect } from 'react';
import type { HealingPlan, PlanMonth } from '../../types';
import { getHealingPlan, saveHealingPlan } from '../../db/database';
import LoadingSpinner from '../common/LoadingSpinner';

const emptyMonth: PlanMonth = {
  focus: '',
  exercises: [],
  dailyPractices: [],
  weeklyGoals: [],
  milestones: [],
};

export default function PlanBuilder() {
  const [plan, setPlan] = useState<HealingPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeMonth, setActiveMonth] = useState(1);
  const [goals, setGoals] = useState<string[]>(['', '', '']);
  const [notes, setNotes] = useState('');
  const [months, setMonths] = useState<[PlanMonth, PlanMonth, PlanMonth]>([
    { ...emptyMonth },
    { ...emptyMonth },
    { ...emptyMonth },
  ]);

  useEffect(() => {
    loadPlan();
  }, []);

  async function loadPlan() {
    const existing = await getHealingPlan();
    if (existing) {
      setPlan(existing);
      setGoals(existing.goals.length >= 3 ? existing.goals : [...existing.goals, '', '', ''].slice(0, 3));
      setNotes(existing.notes || '');
      setMonths([existing.month1, existing.month2, existing.month3]);
    }
    setLoading(false);
  }

  function updateMonth(monthIndex: number, field: keyof PlanMonth, value: string) {
    setMonths(prev => {
      const updated = [...prev] as [PlanMonth, PlanMonth, PlanMonth];
      if (field === 'focus') {
        updated[monthIndex] = { ...updated[monthIndex], focus: value };
      } else {
        updated[monthIndex] = {
          ...updated[monthIndex],
          [field]: value.split('\n').filter(line => line.trim()),
        };
      }
      return updated;
    });
  }

  async function handleSave() {
    setSaving(true);
    const healingPlan: HealingPlan = {
      id: plan?.id,
      createdAt: plan?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      month1: months[0],
      month2: months[1],
      month3: months[2],
      goals: goals.filter(g => g.trim()),
      notes,
    };
    const id = await saveHealingPlan(healingPlan);
    setPlan({ ...healingPlan, id });
    setSaving(false);
  }

  function exportCSV() {
    const rows: string[][] = [['Month', 'Focus', 'Daily Practices', 'Weekly Goals', 'Milestones', 'Exercises']];
    months.forEach((m, i) => {
      rows.push([
        `Month ${i + 1}`,
        m.focus,
        m.dailyPractices.join('; '),
        m.weeklyGoals.join('; '),
        m.milestones.join('; '),
        m.exercises.join('; '),
      ]);
    });
    rows.push([]);
    rows.push(['Goals']);
    goals.filter(g => g.trim()).forEach(g => rows.push([g]));
    rows.push([]);
    rows.push(['Notes']);
    rows.push([notes]);

    const csv = rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healing-plan-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <LoadingSpinner message="Loading your plan..." />;

  const currentMonth = months[activeMonth - 1];

  return (
    <div className="safe-container fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">3-Month Healing Plan</h1>
          <p className="page-subtitle">A structured path forward for your healing journey</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-secondary text-sm">Export CSV</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
            {saving ? 'Saving...' : 'Save Plan'}
          </button>
        </div>
      </div>

      {/* Goals Section */}
      <div className="card mb-6">
        <h2 className="text-lg font-serif text-warmGray-900 mb-4">My Healing Goals</h2>
        <div className="space-y-3">
          {goals.map((goal, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-calm-100 text-calm-700 rounded-full flex items-center justify-center text-sm font-medium mt-1">
                {i + 1}
              </span>
              <input
                type="text"
                value={goal}
                onChange={(e) => {
                  const updated = [...goals];
                  updated[i] = e.target.value;
                  setGoals(updated);
                }}
                placeholder={`Goal ${i + 1}...`}
                className="input-field"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Month Tabs */}
      <div className="flex gap-2 mb-6">
        {[1, 2, 3].map(month => (
          <button
            key={month}
            onClick={() => setActiveMonth(month)}
            className={`flex-1 py-3 rounded-calm font-medium transition-colors ${
              activeMonth === month
                ? 'bg-calm-500 text-white'
                : 'bg-white border border-warmGray-200 text-warmGray-600 hover:bg-warmGray-50'
            }`}
          >
            Month {month}
          </button>
        ))}
      </div>

      {/* Month Detail */}
      <div className="space-y-4 slide-up" key={activeMonth}>
        <div className="card">
          <label className="block text-sm font-medium text-warmGray-700 mb-2">Focus for Month {activeMonth}</label>
          <input
            type="text"
            value={currentMonth.focus}
            onChange={(e) => updateMonth(activeMonth - 1, 'focus', e.target.value)}
            placeholder="What is the main focus this month?"
            className="input-field"
          />
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-warmGray-700 mb-2">Daily Practices</label>
          <p className="text-xs text-warmGray-400 mb-2">One practice per line</p>
          <textarea
            value={currentMonth.dailyPractices.join('\n')}
            onChange={(e) => updateMonth(activeMonth - 1, 'dailyPractices', e.target.value)}
            placeholder="Morning meditation&#10;Journaling&#10;Grounding exercise"
            className="textarea-field"
          />
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-warmGray-700 mb-2">Weekly Goals</label>
          <p className="text-xs text-warmGray-400 mb-2">One goal per line</p>
          <textarea
            value={currentMonth.weeklyGoals.join('\n')}
            onChange={(e) => updateMonth(activeMonth - 1, 'weeklyGoals', e.target.value)}
            placeholder="Complete one exercise&#10;Attend therapy session&#10;Practice boundary-setting"
            className="textarea-field"
          />
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-warmGray-700 mb-2">Milestones</label>
          <p className="text-xs text-warmGray-400 mb-2">One milestone per line</p>
          <textarea
            value={currentMonth.milestones.join('\n')}
            onChange={(e) => updateMonth(activeMonth - 1, 'milestones', e.target.value)}
            placeholder="Identify 3 key triggers&#10;Establish morning routine&#10;Share one boundary"
            className="textarea-field"
          />
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-warmGray-700 mb-2">Exercises to Complete</label>
          <p className="text-xs text-warmGray-400 mb-2">One exercise per line</p>
          <textarea
            value={currentMonth.exercises.join('\n')}
            onChange={(e) => updateMonth(activeMonth - 1, 'exercises', e.target.value)}
            placeholder="Exercise 1: Safety Inventory&#10;Exercise 2: Body Mapping"
            className="textarea-field"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="card mt-6">
        <label className="block text-sm font-medium text-warmGray-700 mb-2">Additional Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything else to remember about your plan..."
          className="textarea-field"
        />
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Plan'}
        </button>
      </div>
    </div>
  );
}
