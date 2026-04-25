import React, { useState, useEffect } from 'react';
import Accordion from '../common/Accordion';
import { useApp } from '../../contexts/AppContext';
import { updateSettings } from '../../db/database';

const VALID_CODES: Record<string, 'workbook' | 'free'> = {
  FIELDMANUAL2026: 'workbook',
};

const faqItems = [
  {
    title: 'What is trauma?',
    content: (
      <p className="text-warmGray-600 leading-relaxed">
        Trauma is the lasting emotional, psychological, and physiological response to distressing events that overwhelm
        a person's ability to cope. It is not the event itself, but the impact left in the nervous system, body, and
        memory. Trauma can arise from single incidents, prolonged adversity, or even witnessing harm to others.
      </p>
    ),
  },
  {
    title: 'How does healing work?',
    content: (
      <p className="text-warmGray-600 leading-relaxed">
        Healing from trauma is a nonlinear process that involves building safety, processing stored memories and
        emotions, and integrating the experience into your identity without being defined by it. Evidence-based
        approaches include somatic awareness, narrative processing, relationship repair, and cultivating meaning.
        Progress often looks like two steps forward, one step back — that is normal and expected.
      </p>
    ),
  },
  {
    title: 'Is this app a replacement for therapy?',
    content: (
      <p className="text-warmGray-600 leading-relaxed">
        No. This app is a self-guided companion tool based on the book "A Field Manual to Healing Trauma." It is
        designed to support reflection and skill-building, not to diagnose or treat mental health conditions. If you
        are experiencing significant distress, please work with a licensed mental health professional. See the Crisis
        Resources section below if you need immediate support.
      </p>
    ),
  },
  {
    title: 'How is my data stored?',
    content: (
      <p className="text-warmGray-600 leading-relaxed">
        All of your data — including assessment responses, exercise entries, and journal reflections — is stored
        exclusively on your device using your browser's IndexedDB storage. Nothing is transmitted to any server.
        You can export, import, or delete your data at any time from the Your Data tab.
      </p>
    ),
  },
  {
    title: 'What are ACE scores?',
    content: (
      <p className="text-warmGray-600 leading-relaxed">
        ACE stands for Adverse Childhood Experiences. The ACE questionnaire, developed from a landmark CDC-Kaiser
        study, measures ten categories of childhood adversity including abuse, neglect, and household dysfunction.
        Higher ACE scores are associated with increased risk for certain health and mental health outcomes. The score
        is a tool for awareness and context — it does not determine your future or define your capacity to heal.
      </p>
    ),
  },
];

export default function AboutPage() {
  const { state, refreshSettings } = useApp();
  const [accessCode, setAccessCode] = useState('');
  const [codeStatus, setCodeStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [codeMessage, setCodeMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const currentTier = state.settings?.tier ?? 'free';
  const currentCode = state.settings?.accessCode ?? '';

  useEffect(() => {
    if (currentCode) {
      setAccessCode(currentCode);
    }
  }, [currentCode]);

  const handleApplyCode = async () => {
    const trimmed = accessCode.trim().toUpperCase();
    if (!trimmed) {
      setCodeStatus('error');
      setCodeMessage('Please enter an access code.');
      return;
    }

    const tier = VALID_CODES[trimmed];
    if (tier) {
      setSaving(true);
      try {
        await updateSettings({ accessCode: trimmed, tier });
        await refreshSettings();
        setCodeStatus('success');
        setCodeMessage(`Access code accepted! You now have ${tier === 'workbook' ? 'Workbook' : 'Free'} tier access.`);
      } catch {
        setCodeStatus('error');
        setCodeMessage('Failed to save access code. Please try again.');
      } finally {
        setSaving(false);
      }
    } else {
      setCodeStatus('error');
      setCodeMessage('Invalid access code. Please check your code and try again.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleApplyCode();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-10">

      {/* Book description */}
      <section>
        <h1 className="text-3xl font-semibold text-warmGray-900 mb-3">
          A Field Manual to Healing Trauma
        </h1>
        <p className="text-warmGray-600 leading-relaxed mb-4">
          This app is a companion to the book <em>A Field Manual to Healing Trauma</em> — a practical, compassionate
          guide designed for survivors who want to understand their experiences and move toward a more grounded,
          connected life. The book draws on the latest trauma research and combines psychoeducation with structured
          exercises to help you build safety, process the past, and cultivate genuine resilience.
        </p>
        <p className="text-warmGray-600 leading-relaxed">
          Whether you are just beginning to explore what trauma means for you or are well into your healing journey,
          this manual meets you where you are — without judgment, and at your own pace.
        </p>
      </section>

      {/* Author info */}
      <section>
        <h2 className="text-xl font-semibold text-warmGray-800 mb-3">About the Author</h2>
        <div className="bg-warmGray-50 rounded-calm p-6 border border-warmGray-100">
          <p className="text-warmGray-700 leading-relaxed mb-3">
            The author brings together lived experience, clinical training, and a deep commitment to making trauma
            healing accessible. With a background in trauma-informed care, somatic practices, and narrative therapy,
            the book reflects years of working alongside survivors from all walks of life.
          </p>
          <p className="text-warmGray-600 text-sm">
            For speaking engagements, workshops, or media inquiries, visit the publisher's website via the links below.
          </p>
        </div>
      </section>

      {/* How to use this app */}
      <section>
        <h2 className="text-xl font-semibold text-warmGray-800 mb-3">How to Use This App</h2>
        <ol className="space-y-3 text-warmGray-600 leading-relaxed list-none">
          {[
            { step: '1', text: 'Start with the Discover tab to complete your initial assessment and understand your patterns.' },
            { step: '2', text: 'Move to Exercises and work through the guided practices at a pace that feels safe for you.' },
            { step: '3', text: 'Use the AI Chat companion when you want to reflect between exercises or process difficult material.' },
            { step: '4', text: 'Build your Healing Plan to set monthly intentions and track your milestones.' },
            { step: '5', text: 'Revisit the Your Data tab to export your progress or manage your information at any time.' },
          ].map(({ step, text }) => (
            <li key={step} className="flex gap-4 items-start">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-calm-100 text-calm-700 flex items-center justify-center text-sm font-semibold">
                {step}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-warmGray-500 text-sm">
          There is no right order. Trust your instincts and move through this material in a way that honors your
          capacity on any given day.
        </p>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="text-xl font-semibold text-warmGray-800 mb-4">Frequently Asked Questions</h2>
        <Accordion items={faqItems} allowMultiple />
      </section>

      {/* Privacy */}
      <section id="privacy-section">
        <h2 className="text-xl font-semibold text-warmGray-800 mb-3">Privacy &amp; Your Data</h2>
        <div className="bg-blue-50 border border-blue-200 rounded-calm p-5">
          <div className="flex gap-3 mb-3">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-5a7 7 0 100-14 7 7 0 000 14z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 11V9m0 0V7m0 2h2m-2 0H10" />
            </svg>
            <p className="text-blue-800 font-medium">Your data never leaves your device.</p>
          </div>
          <ul className="text-blue-700 text-sm space-y-1.5 leading-relaxed ml-8 list-disc">
            <li>All assessment responses, journal entries, and exercise completions are stored locally in your browser.</li>
            <li>No account is required. No data is sent to any server — not even anonymized analytics.</li>
            <li>If you clear your browser data or use a different browser or device, your data will not carry over unless you export it first.</li>
            <li>You can export a full backup or permanently delete everything from the Your Data tab at any time.</li>
          </ul>
        </div>
      </section>

      {/* Amazon purchase links */}
      <section>
        <h2 className="text-xl font-semibold text-warmGray-800 mb-3">Get the Book</h2>
        <p className="text-warmGray-600 mb-4">
          The app works best alongside the physical book. Purchase a copy from your preferred retailer:
        </p>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Amazon (Paperback)', url: 'https://amazon.com/placeholder-paperback' },
            { label: 'Amazon (Kindle)', url: 'https://amazon.com/placeholder-kindle' },
            { label: 'Barnes &amp; Noble', url: 'https://barnesandnoble.com/placeholder' },
            { label: 'IndieBound', url: 'https://indiebound.org/placeholder' },
          ].map(({ label, url }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-warmGray-200 rounded-calm text-warmGray-700 text-sm font-medium hover:border-calm-400 hover:text-calm-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              <span dangerouslySetInnerHTML={{ __html: label }} />
            </a>
          ))}
        </div>
      </section>

      {/* Crisis resources */}
      <section>
        <h2 className="text-xl font-semibold text-warmGray-800 mb-3">Crisis Resources</h2>
        <div className="bg-red-50 border border-red-200 rounded-calm p-5">
          <p className="text-red-800 font-medium mb-3">
            If you are in crisis or need immediate support, please reach out now:
          </p>
          <ul className="space-y-2 text-red-700 text-sm">
            <li className="flex items-start gap-2">
              <span className="font-semibold min-w-[180px]">988 Suicide &amp; Crisis Lifeline:</span>
              <span>Call or text <strong>988</strong> (US)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold min-w-[180px]">Crisis Text Line:</span>
              <span>Text <strong>HOME</strong> to <strong>741741</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold min-w-[180px]">RAINN (Sexual Assault):</span>
              <span>1-800-656-HOPE (4673) or <a href="https://rainn.org" target="_blank" rel="noopener noreferrer" className="underline">rainn.org</a></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold min-w-[180px]">National DV Hotline:</span>
              <span>1-800-799-7233 or text <strong>START</strong> to <strong>88788</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold min-w-[180px]">International:</span>
              <span><a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="underline">findahelpline.com</a></span>
            </li>
          </ul>
        </div>
      </section>

      {/* Access code */}
      <section>
        <h2 className="text-xl font-semibold text-warmGray-800 mb-1">Access Code</h2>
        <p className="text-warmGray-500 text-sm mb-4">
          Enter the access code found inside your book to unlock Workbook tier exercises.
        </p>

        <div className="bg-white border border-warmGray-200 rounded-calm p-5">
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={accessCode}
              onChange={e => { setAccessCode(e.target.value); setCodeStatus('idle'); }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. FIELDMANUAL2026"
              className="flex-1 px-4 py-2.5 border border-warmGray-200 rounded-calm text-warmGray-800 placeholder-warmGray-400 focus:outline-none focus:ring-2 focus:ring-calm-300 text-sm uppercase tracking-wider"
              aria-label="Access code"
            />
            <button
              onClick={handleApplyCode}
              disabled={saving}
              className="btn-primary px-5 py-2.5 text-sm disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Apply'}
            </button>
          </div>

          {codeStatus === 'success' && (
            <p className="text-calm-700 text-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {codeMessage}
            </p>
          )}
          {codeStatus === 'error' && (
            <p className="text-red-600 text-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              {codeMessage}
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-warmGray-100 flex items-center gap-2">
            <span className="text-warmGray-500 text-sm">Current tier:</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              currentTier === 'workbook'
                ? 'bg-calm-100 text-calm-800'
                : 'bg-warmGray-100 text-warmGray-600'
            }`}>
              {currentTier === 'workbook' ? 'Workbook' : 'Free'}
            </span>
          </div>
        </div>
      </section>

    </div>
  );
}
