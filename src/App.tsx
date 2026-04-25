import React, { useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import SafetyBanner from './components/layout/SafetyBanner';
import DiscoverPage from './components/discover/DiscoverPage';
import ExercisesPage from './components/exercises/ExercisesPage';
import ChatPage from './components/chat/ChatPage';
import PlanBuilder from './components/exercises/PlanBuilder';
import DataPage from './components/data/DataPage';
import AboutPage from './components/about/AboutPage';
import AdminPage from './components/admin/AdminPage';
import LoadingSpinner from './components/common/LoadingSpinner';
import FeedbackWidget from './components/common/FeedbackWidget';

function AppContent() {
  const { state } = useApp();

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const forms = document.querySelectorAll('textarea, input[type="text"]');
      let hasUnsavedContent = false;
      forms.forEach((el) => {
        const input = el as HTMLInputElement | HTMLTextAreaElement;
        if (input.value && input.value.trim().length > 10) {
          hasUnsavedContent = true;
        }
      });
      if (hasUnsavedContent) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  if (state.loading) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <LoadingSpinner size="lg" message="Preparing your safe space..." />
      </div>
    );
  }

  function renderPage() {
    switch (state.activeTab) {
      case 'discover':
        return <DiscoverPage />;
      case 'exercises':
        return <ExercisesPage />;
      case 'chat':
        return <ChatPage />;
      case 'plan':
        return <PlanBuilder />;
      case 'data':
        return <DataPage />;
      case 'about':
        return <AboutPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <DiscoverPage />;
    }
  }

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col">
      <SafetyBanner />
      <Header />
      <main className="flex-1">
        {renderPage()}
      </main>
      <Footer />
      <FeedbackWidget page={state.activeTab} />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
