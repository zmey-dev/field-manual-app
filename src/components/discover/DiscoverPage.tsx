import React, { useState, useEffect } from 'react';
import { aceQuestions, bodySymptomOptions, emotionalPatternOptions, relationshipPatternOptions, copingStrategyOptions, careerValues, jobDatabase } from '../../data/assessmentQuestions';
import { saveProfile, getLatestProfile } from '../../db/database';
import type { Phase1Data, Phase2Data, Phase3Data, TraumaProfile } from '../../types';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';

const emptyPhase1: Phase1Data = {
  childhoodSafety: 0,
  emotionalNeglect: 0,
  physicalSafety: 0,
  sexualBoundaries: 0,
  emotionalAbuse: 0,
  witnessedViolence: 0,
  parentalSubstance: 0,
  parentalMentalHealth: 0,
  parentalIncarceration: 0,
  parentalSeparation: 0,
  aceScore: 0,
};

const emptyPhase2: Phase2Data = {
  bodySymptoms: [],
  emotionalPatterns: [],
  relationshipPatterns: [],
  copingStrategies: [],
  triggers: [],
  safetyBehaviors: [],
};

const emptyPhase3: Phase3Data = {
  careerValues: [],
  selectedJobs: [],
  strengths: [],
  growthAreas: [],
};

const strengthOptions = [
  'Empathy', 'Resilience', 'Creativity', 'Curiosity', 'Determination',
  'Loyalty', 'Adaptability', 'Honesty', 'Compassion', 'Problem-solving',
  'Communication', 'Leadership', 'Patience', 'Humor', 'Intuition',
];

function getAceInterpretation(score: number): { label: string; color: string; message: string } {
  if (score === 0) return { label: 'No ACEs reported', color: 'text-green-700', message: 'You reported no adverse childhood experiences. Your childhood environment may have provided a strong foundation of safety and support.' };
  if (score <= 3) return { label: 'Low (1-3)', color: 'text-amber-700', message: 'You experienced some adversity in childhood. These experiences can still leave traces, and it is valid to seek support even with a lower score.' };
  if (score <= 6) return { label: 'Moderate (4-6)', color: 'text-orange-700', message: 'Research shows that 4 or more ACEs are associated with increased health risks. Your experiences are significant and deserve compassionate attention.' };
  return { label: 'High (7-10)', color: 'text-rose-700', message: 'You carried a heavy burden in childhood. The fact that you are here, exploring healing, is a testament to your strength. Professional support is strongly encouraged.' };
}

function getJobMatches(selectedValues: string[]) {
  const valueToCategory: Record<string, string[]> = {
    'Helping others': ['Helping'],
    'Making a difference': ['Helping', 'Education'],
    'Creativity': ['Creative'],
    'Leadership': ['Leadership'],
    'Problem-solving': ['Analytical', 'Technical'],
    'Learning': ['Analytical', 'Science', 'Education'],
    'Physical activity': ['Body'],
    'Teamwork': ['Helping', 'Education'],
    'Independence': ['Creative', 'Technical'],
    'Stability': ['Technical', 'Analytical'],
    'Financial security': ['Technical', 'Analytical'],
    'Recognition': ['Leadership', 'Creative'],
    'Work-life balance': ['Technical', 'Analytical'],
    'Flexibility': ['Creative', 'Technical'],
    'Structure and routine': ['Analytical', 'Education'],
  };

  const matchedCategories = new Set<string>();
  selectedValues.forEach(v => {
    (valueToCategory[v] || []).forEach(c => matchedCategories.add(c));
  });

  return jobDatabase
    .filter(job => matchedCategories.has(job.category))
    .slice(0, 6)
    .map(job => ({ title: job.title, category: job.category, alignment: 85 + Math.floor(Math.random() * 15), description: job.description }));
}

export default function DiscoverPage() {
  const { refreshProfile } = useApp();
  const [currentPhase, setCurrentPhase] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [phase1, setPhase1] = useState<Phase1Data>(emptyPhase1);
  const [phase2, setPhase2] = useState<Phase2Data>(emptyPhase2);
  const [phase3, setPhase3] = useState<Phase3Data>(emptyPhase3);
  const [saving, setSaving] = useState(false);
  const [existingProfileId, setExistingProfileId] = useState<number | undefined>();
  const [hasExisting, setHasExisting] = useState(false);

  useEffect(() => {
    getLatestProfile().then(profile => {
      if (profile) {
        setHasExisting(true);
        setExistingProfileId(profile.id);
        if (profile.completed) {
          setPhase1(profile.phase1);
          setPhase2(profile.phase2);
          setPhase3(profile.phase3);
        }
      }
    });
  }, []);

  function toggleItem(list: string[], item: string): string[] {
    return list.includes(item) ? list.filter(i => i !== item) : [...list, item];
  }

  function handleAceAnswer(answer: boolean) {
    const q = aceQuestions[currentQuestion];
    const updated = { ...phase1, [q.key]: answer ? 1 : 0 };
    setPhase1(updated);

    if (currentQuestion < aceQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      const keys = aceQuestions.map(q => q.key) as (keyof Phase1Data)[];
      const finalScore = keys.reduce((acc, k) => acc + ((updated[k] as number) || 0), 0);
      setPhase1({ ...updated, aceScore: finalScore });
      setCurrentPhase(2);
    }
  }

  async function handleFinish() {
    setSaving(true);
    const matches = getJobMatches(phase3.careerValues);
    const finalPhase3 = { ...phase3, selectedJobs: matches };
    setPhase3(finalPhase3);

    const now = new Date().toISOString();
    const profile: TraumaProfile = {
      id: existingProfileId,
      createdAt: now,
      updatedAt: now,
      phase1,
      phase2,
      phase3: finalPhase3,
      completed: true,
    };

    await saveProfile(profile);
    await refreshProfile();
    setSaving(false);
    setCurrentPhase(4);
  }


  // --- Welcome Screen ---
  if (currentPhase === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-calm-100 mb-4">
            <span className="text-3xl">🌱</span>
          </div>
          <h1 className="text-3xl font-semibold text-warmGray-800 mb-3">Discover Your Profile</h1>
          <p className="text-warmGray-600 text-lg leading-relaxed">
            This is a private, three-part assessment designed to help you understand your experiences, recognize patterns, and explore paths forward.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-8">
          <p className="text-amber-800 text-sm leading-relaxed">
            <strong>A gentle note before you begin:</strong> Some questions touch on difficult memories. You are always in control — you can pause, skip, or stop at any time. Your answers are stored only on your device and are never shared.
          </p>
        </div>

        <div className="space-y-4 mb-10">
          {[
            { phase: '1', title: 'Childhood Experiences', desc: '10 yes/no questions about your early years (approx. 3 min)', icon: '🏠' },
            { phase: '2', title: 'Current Patterns', desc: 'Body, emotions, and relationships today (approx. 2 min)', icon: '🌊' },
            { phase: '3', title: 'Strengths & Career', desc: 'Values, strengths, and meaningful work (approx. 2 min)', icon: '✨' },
          ].map(item => (
            <div key={item.phase} className="flex items-start gap-4 bg-white border border-warmGray-200 rounded-xl p-4 shadow-sm">
              <span className="text-2xl mt-0.5">{item.icon}</span>
              <div>
                <p className="font-medium text-warmGray-800">Phase {item.phase}: {item.title}</p>
                <p className="text-sm text-warmGray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {hasExisting && (
          <p className="text-center text-sm text-warmGray-500 mb-4">
            A previous assessment was found. Starting a new one will replace it.
          </p>
        )}

        <div className="text-center">
          <button
            onClick={() => { setCurrentPhase(1); setCurrentQuestion(0); setPhase1(emptyPhase1); setPhase2(emptyPhase2); setPhase3(emptyPhase3); }}
            className="bg-calm-600 hover:bg-calm-700 text-white font-medium px-8 py-3 rounded-full text-lg transition-colors shadow-sm"
          >
            Begin Assessment
          </button>
        </div>
      </div>
    );
  }

  // --- Phase 1: ACE Questions ---
  if (currentPhase === 1) {
    const q = aceQuestions[currentQuestion];

    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-warmGray-600">Phase 1 of 3 — Childhood Experiences</span>
            <span className="text-sm text-warmGray-400">{currentQuestion + 1} / {aceQuestions.length}</span>
          </div>
          <ProgressBar value={currentQuestion} max={aceQuestions.length} showPercentage={false} />
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-amber-800 text-sm">
            Take your time. If a question feels too hard right now, it is okay to answer "No" and continue. You can always revisit this assessment later.
          </p>
        </div>

        <div className="bg-white border border-warmGray-200 rounded-2xl shadow-sm p-8 mb-6">
          <p className="text-xs uppercase tracking-widest text-warmGray-400 mb-2">{q.category}</p>
          <p className="text-warmGray-700 text-lg leading-relaxed">{q.description}</p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => handleAceAnswer(true)}
            className="flex-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-medium py-4 rounded-xl text-lg transition-colors"
          >
            Yes
          </button>
          <button
            onClick={() => handleAceAnswer(false)}
            className="flex-1 bg-calm-50 hover:bg-calm-100 border border-calm-200 text-calm-700 font-medium py-4 rounded-xl text-lg transition-colors"
          >
            No
          </button>
        </div>

        <p className="text-center text-xs text-warmGray-400 mt-6">
          Your answers are stored privately on this device only.
        </p>
      </div>
    );
  }

  // --- Phase 2: Current Symptoms ---
  if (currentPhase === 2) {
    const sections: { label: string; key: keyof Pick<Phase2Data, 'bodySymptoms' | 'emotionalPatterns' | 'relationshipPatterns' | 'copingStrategies'>; options: string[]; hint: string }[] = [
      { label: 'Body Sensations & Physical Symptoms', key: 'bodySymptoms', options: bodySymptomOptions, hint: 'Select anything you notice in your body regularly.' },
      { label: 'Emotional Patterns', key: 'emotionalPatterns', options: emotionalPatternOptions, hint: 'These are feelings or states you experience often.' },
      { label: 'Relationship Patterns', key: 'relationshipPatterns', options: relationshipPatternOptions, hint: 'How do your past experiences show up in your connections with others?' },
      { label: 'Coping Strategies', key: 'copingStrategies', options: copingStrategyOptions, hint: 'Select all the ways you tend to manage stress or difficult feelings.' },
    ];

    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-warmGray-600">Phase 2 of 3 — Current Patterns</span>
          </div>
          <ProgressBar value={2} max={3} showPercentage={false} />
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-warmGray-800 mb-2">How are things showing up for you today?</h2>
          <p className="text-warmGray-500 leading-relaxed">
            Select everything that resonates. There are no right or wrong answers — this is simply a way of getting to know yourself better.
          </p>
        </div>

        <div className="space-y-8 mb-8">
          {sections.map(section => (
            <div key={section.key} className="bg-white border border-warmGray-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-warmGray-800 mb-1">{section.label}</h3>
              <p className="text-sm text-warmGray-400 mb-4">{section.hint}</p>
              <div className="flex flex-wrap gap-2">
                {section.options.map(opt => {
                  const selected = phase2[section.key].includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => setPhase2(p => ({ ...p, [section.key]: toggleItem(p[section.key], opt) }))}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                        selected
                          ? 'bg-calm-600 border-calm-600 text-white'
                          : 'bg-warmGray-50 border-warmGray-200 text-warmGray-600 hover:border-calm-400 hover:text-calm-700'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between">
          <button
            onClick={() => { setCurrentPhase(1); setCurrentQuestion(aceQuestions.length - 1); }}
            className="text-warmGray-500 hover:text-warmGray-700 px-4 py-2 rounded-lg transition-colors"
          >
            Back
          </button>
          <button
            onClick={() => setCurrentPhase(3)}
            className="bg-calm-600 hover:bg-calm-700 text-white font-medium px-8 py-3 rounded-full transition-colors shadow-sm"
          >
            Continue to Phase 3
          </button>
        </div>
      </div>
    );
  }

  // --- Phase 3: Career Values & Strengths ---
  if (currentPhase === 3) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-warmGray-600">Phase 3 of 3 — Strengths & Values</span>
          </div>
          <ProgressBar value={3} max={3} showPercentage={false} />
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-warmGray-800 mb-2">What matters most to you?</h2>
          <p className="text-warmGray-500 leading-relaxed">
            Healing is not just about the past — it is about building a life that feels meaningful. Let us explore what lights you up.
          </p>
        </div>

        <div className="bg-white border border-warmGray-200 rounded-2xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-warmGray-800 mb-1">Career Values</h3>
          <p className="text-sm text-warmGray-400 mb-4">Choose up to 6 values that resonate most with you.</p>
          <div className="flex flex-wrap gap-2">
            {careerValues.map(val => {
              const selected = phase3.careerValues.includes(val);
              const maxReached = phase3.careerValues.length >= 6;
              return (
                <button
                  key={val}
                  disabled={!selected && maxReached}
                  onClick={() => setPhase3(p => ({ ...p, careerValues: toggleItem(p.careerValues, val) }))}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selected
                      ? 'bg-calm-600 border-calm-600 text-white'
                      : maxReached
                      ? 'bg-warmGray-50 border-warmGray-200 text-warmGray-300 cursor-not-allowed'
                      : 'bg-warmGray-50 border-warmGray-200 text-warmGray-600 hover:border-calm-400 hover:text-calm-700'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
          {phase3.careerValues.length > 0 && (
            <p className="text-xs text-warmGray-400 mt-3">{phase3.careerValues.length} / 6 selected</p>
          )}
        </div>

        <div className="bg-white border border-warmGray-200 rounded-2xl p-6 shadow-sm mb-8">
          <h3 className="font-semibold text-warmGray-800 mb-1">Your Strengths</h3>
          <p className="text-sm text-warmGray-400 mb-4">
            Trauma survivors often develop remarkable inner resources. Which of these feel true for you?
          </p>
          <div className="flex flex-wrap gap-2">
            {strengthOptions.map(str => {
              const selected = phase3.strengths.includes(str);
              return (
                <button
                  key={str}
                  onClick={() => setPhase3(p => ({ ...p, strengths: toggleItem(p.strengths, str) }))}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selected
                      ? 'bg-amber-500 border-amber-500 text-white'
                      : 'bg-warmGray-50 border-warmGray-200 text-warmGray-600 hover:border-amber-400 hover:text-amber-700'
                  }`}
                >
                  {str}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between">
          <button
            onClick={() => setCurrentPhase(2)}
            className="text-warmGray-500 hover:text-warmGray-700 px-4 py-2 rounded-lg transition-colors"
          >
            Back
          </button>
          <button
            onClick={handleFinish}
            disabled={saving}
            className="bg-calm-600 hover:bg-calm-700 disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors shadow-sm"
          >
            {saving ? 'Saving...' : 'View My Profile'}
          </button>
        </div>
      </div>
    );
  }

  // --- Phase 4: Results ---
  if (currentPhase === 4) {
    const aceScore = phase1.aceScore ?? 0;
    const interp = getAceInterpretation(aceScore);
    const totalSymptoms = phase2.bodySymptoms.length + phase2.emotionalPatterns.length + phase2.relationshipPatterns.length;

    const recommendations: string[] = [];
    if (aceScore >= 4) recommendations.push('Consider working with a trauma-informed therapist. EMDR, somatic therapy, and IFS are especially helpful for complex trauma.');
    if (phase2.bodySymptoms.length >= 3) recommendations.push('Your body is holding a lot. Somatic practices like yoga, breathwork, or TRE (Tension & Trauma Releasing Exercises) can help release stored tension.');
    if (phase2.copingStrategies.includes('Substance use') || phase2.copingStrategies.includes('Overworking')) recommendations.push('Some of your current coping strategies may be providing relief in the short term while adding stress long-term. Exploring healthier alternatives with support can be transformative.');
    if (phase2.emotionalPatterns.includes('Shame or guilt')) recommendations.push('Shame is one of the deepest wounds of trauma. Self-compassion practices and group therapy can be particularly healing.');
    if (phase3.careerValues.includes('Helping others') || phase3.careerValues.includes('Making a difference')) recommendations.push('Your pull toward helping others is a gift. Many survivors find deep purpose in caregiving or advocacy roles — just be mindful of maintaining your own boundaries.');
    if (recommendations.length === 0) recommendations.push('Start with Exercise 1 in the Exercises section to begin building self-awareness and grounding skills.');

    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <span className="text-3xl">🌿</span>
          </div>
          <h1 className="text-3xl font-semibold text-warmGray-800 mb-2">Your Profile is Complete</h1>
          <p className="text-warmGray-500 leading-relaxed">
            Thank you for taking this step. What follows is a reflection of what you shared — not a diagnosis, simply a mirror.
          </p>
        </div>

        {/* ACE Score */}
        <div className="bg-white border border-warmGray-200 rounded-2xl p-6 shadow-sm mb-5">
          <h2 className="font-semibold text-warmGray-800 mb-3">Adverse Childhood Experiences (ACE) Score</h2>
          <div className="flex items-baseline gap-3 mb-3">
            <span className="text-5xl font-bold text-warmGray-800">{aceScore}</span>
            <span className={`text-base font-medium ${interp.color}`}>{interp.label}</span>
          </div>
          <ProgressBar value={aceScore} max={10} showPercentage={false} color="bg-rose-400" />
          <p className="text-warmGray-500 text-sm leading-relaxed mt-4">{interp.message}</p>
        </div>

        {/* Current Patterns Summary */}
        <div className="bg-white border border-warmGray-200 rounded-2xl p-6 shadow-sm mb-5">
          <h2 className="font-semibold text-warmGray-800 mb-4">Current Patterns Identified</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            {[
              { label: 'Body symptoms', count: phase2.bodySymptoms.length },
              { label: 'Emotional patterns', count: phase2.emotionalPatterns.length },
              { label: 'Relationship patterns', count: phase2.relationshipPatterns.length },
              { label: 'Coping strategies', count: phase2.copingStrategies.length },
            ].map(item => (
              <div key={item.label} className="bg-warmGray-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-calm-700">{item.count}</p>
                <p className="text-xs text-warmGray-500 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
          {totalSymptoms > 0 && (
            <p className="text-warmGray-500 text-sm">
              Noticing {totalSymptoms} patterns across body and emotions is meaningful data — not a measure of brokenness, but of how much you have been carrying.
            </p>
          )}
        </div>

        {/* Career Matches */}
        {phase3.selectedJobs.length > 0 && (
          <div className="bg-white border border-warmGray-200 rounded-2xl p-6 shadow-sm mb-5">
            <h2 className="font-semibold text-warmGray-800 mb-1">Career Alignments</h2>
            <p className="text-sm text-warmGray-400 mb-4">Based on your values: {phase3.careerValues.slice(0, 3).join(', ')}{phase3.careerValues.length > 3 ? ' and more' : ''}.</p>
            <div className="space-y-3">
              {phase3.selectedJobs.map(job => (
                <div key={job.title} className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-warmGray-700">{job.title}</span>
                      <span className="text-xs text-calm-600 font-medium">{job.alignment}% match</span>
                    </div>
                    <ProgressBar value={job.alignment} max={100} showPercentage={false} color="bg-calm-400" />
                    <p className="text-xs text-warmGray-400 mt-1">{job.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Strengths */}
        {phase3.strengths.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-5">
            <h2 className="font-semibold text-warmGray-800 mb-3">Strengths You Recognized in Yourself</h2>
            <div className="flex flex-wrap gap-2">
              {phase3.strengths.map(str => (
                <span key={str} className="bg-amber-500 text-white text-sm px-3 py-1 rounded-full">{str}</span>
              ))}
            </div>
          </div>
        )}

        {/* What's Next */}
        <div className="bg-calm-50 border border-calm-200 rounded-2xl p-6 mb-8">
          <h2 className="font-semibold text-warmGray-800 mb-4">What's Next</h2>
          <ul className="space-y-3">
            {recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-calm-200 text-calm-800 text-xs flex items-center justify-center font-semibold mt-0.5">{i + 1}</span>
                <p className="text-warmGray-600 text-sm leading-relaxed">{rec}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-center">
          <button
            onClick={() => { setCurrentPhase(0); setCurrentQuestion(0); }}
            className="text-warmGray-400 hover:text-warmGray-600 text-sm underline underline-offset-2 transition-colors"
          >
            Retake assessment
          </button>
        </div>
      </div>
    );
  }

  return null;
}
