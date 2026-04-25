import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { AppSettings, TraumaProfile, TabId } from '../types';
import { getSettings, updateSettings, getLatestProfile } from '../db/database';

interface AppState {
  settings: AppSettings | null;
  profile: TraumaProfile | null;
  activeTab: TabId;
  loading: boolean;
  sidebarOpen: boolean;
}

type AppAction =
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'SET_PROFILE'; payload: TraumaProfile | null }
  | { type: 'SET_ACTIVE_TAB'; payload: TabId }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR'; payload: boolean };

const initialState: AppState = {
  settings: null,
  profile: null,
  activeTab: 'discover',
  loading: true,
  sidebarOpen: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'SET_PROFILE':
      return { ...state, profile: action.payload };
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload, sidebarOpen: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_SIDEBAR':
      return { ...state, sidebarOpen: action.payload };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  refreshProfile: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  setTab: (tab: TabId) => void;
  isWorkbookTier: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const refreshSettings = useCallback(async () => {
    const settings = await getSettings();
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await getLatestProfile();
    dispatch({ type: 'SET_PROFILE', payload: profile || null });
  }, []);

  const setTab = useCallback((tab: TabId) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  }, []);

  useEffect(() => {
    async function init() {
      await refreshSettings();
      await refreshProfile();
      dispatch({ type: 'SET_LOADING', payload: false });
    }
    init();
  }, [refreshSettings, refreshProfile]);

  useEffect(() => {
    if (state.settings) {
      updateSettings({ lastVisited: new Date().toISOString() });
    }
  }, [state.activeTab, state.settings]);

  const isWorkbookTier = state.settings?.tier === 'workbook';

  return (
    <AppContext.Provider value={{ state, dispatch, refreshProfile, refreshSettings, setTab, isWorkbookTier }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
