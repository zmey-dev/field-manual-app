import React from 'react';
import { useApp } from '../../contexts/AppContext';

export default function Footer() {
  const { setTab } = useApp();

  return (
    <footer className="bg-white border-t border-warmGray-100 mt-12">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center space-y-4">
          <p className="text-sm text-warmGray-500">
            This app is a companion to <em className="text-warmGray-600">A Field Manual to Healing Trauma</em>.
            It is not a substitute for professional mental health care.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-warmGray-400">
            <span>&copy; {new Date().getFullYear()} Field Manual</span>
            <span>|</span>
            <button className="hover:text-warmGray-600 underline" onClick={() => {
              const el = document.getElementById('privacy-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}>
              Privacy
            </button>
            <span>|</span>
            <button className="hover:text-warmGray-600" onClick={() => setTab('admin')}>
              Admin
            </button>
          </div>
          <div className="bg-status-info/10 rounded-calm p-3 max-w-md mx-auto">
            <p className="text-xs text-warmGray-600">
              <strong>In crisis?</strong> National Suicide Prevention Lifeline: <strong>988</strong> |
              Crisis Text Line: Text <strong>HOME</strong> to <strong>741741</strong>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
