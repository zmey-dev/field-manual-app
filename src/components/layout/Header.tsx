import React from 'react';
import { useApp } from '../../contexts/AppContext';
import type { TabId } from '../../types';

const navItems: { id: TabId; label: string; icon: string }[] = [
  { id: 'discover', label: 'Discover', icon: '🔍' },
  { id: 'exercises', label: 'Exercises', icon: '📝' },
  { id: 'chat', label: 'Chat', icon: '💬' },
  { id: 'plan', label: 'Plan', icon: '📋' },
  { id: 'data', label: 'Your Data', icon: '💾' },
  { id: 'about', label: 'About', icon: 'ℹ️' },
];

export default function Header() {
  const { state, setTab, dispatch } = useApp();

  return (
    <header className="bg-white border-b border-warmGray-100 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-calm-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">FM</span>
            </div>
            <div>
              <h1 className="text-lg font-serif text-warmGray-900 leading-tight">Field Manual</h1>
              <p className="text-xs text-warmGray-400">A companion for healing</p>
            </div>
          </div>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
            className="md:hidden p-2 text-warmGray-500 hover:text-warmGray-700 rounded-lg hover:bg-warmGray-100"
            aria-label="Toggle navigation"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {state.sidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-1 -mb-px" role="tablist">
          {navItems.map(item => (
            <button
              key={item.id}
              role="tab"
              aria-selected={state.activeTab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                state.activeTab === item.id
                  ? 'border-calm-500 text-calm-700'
                  : 'border-transparent text-warmGray-500 hover:text-warmGray-700 hover:border-warmGray-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile Navigation */}
      {state.sidebarOpen && (
        <div className="md:hidden border-t border-warmGray-100 bg-white shadow-calm-lg fade-in">
          <nav className="px-4 py-2" role="tablist">
            {navItems.map(item => (
              <button
                key={item.id}
                role="tab"
                aria-selected={state.activeTab === item.id}
                onClick={() => setTab(item.id)}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  state.activeTab === item.id
                    ? 'bg-calm-50 text-calm-700'
                    : 'text-warmGray-600 hover:bg-warmGray-50'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
