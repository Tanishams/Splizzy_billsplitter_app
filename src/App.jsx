import React, { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Plus } from 'lucide-react';
import {
  STORAGE_KEY_HISTORY,
  STORAGE_KEY_DRAFT,
  STORAGE_KEY_THEME,
  createDemoBill,
  createEmptyBill
} from './utils/constants';
import { AmbientBackgroundOrbs, Button, Toast } from './components/GlassUI';
import { SplizzyLogo } from './components/SplizzyLogo';
import { StepProgress } from './components/StepProgress';
import { LandingPage } from './components/LandingPage';
import { StepGroupBuilder } from './steps/StepGroupBuilder';
import { StepItemsBuilder } from './steps/StepItemsBuilder';
import { StepTaxesAndDiscounts } from './steps/StepTaxesAndDiscounts';
import { StepRecordPayments } from './steps/StepRecordPayments';
import { StepResultsDashboard } from './steps/StepResultsDashboard';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved) return saved === 'dark';
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage quota issues
    }
  }, [darkMode]);

  const [view, setView] = useState('landing');
  const [currentStep, setCurrentStep] = useState(1);
  const [maxReachableStep, setMaxReachableStep] = useState(1);

  const [bill, setBill] = useState(() => {
    try {
      const draft = localStorage.getItem(STORAGE_KEY_DRAFT);
      return draft ? JSON.parse(draft) : createEmptyBill();
    } catch {
      return createEmptyBill();
    }
  });

  const [savedBills, setSavedBills] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DRAFT, JSON.stringify(bill));
    } catch {
      // Ignore storage errors
    }
  }, [bill]);

  const saveBillToHistory = (completedBill) => {
    try {
      const record = { ...completedBill, date: new Date().toISOString() };
      const filtered = savedBills.filter((b) => b.id !== record.id);
      const updated = [record, ...filtered].slice(0, 15);
      setSavedBills(updated);
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleStartNewSplit = () => {
    const fresh = createEmptyBill();
    setBill(fresh);
    setCurrentStep(1);
    setMaxReachableStep(1);
    setView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadDemo = () => {
    const demo = createDemoBill();
    setBill(demo);
    setCurrentStep(5);
    setMaxReachableStep(5);
    setView('wizard');
    saveBillToHistory(demo);
    showToast('Loaded sample dinner split!');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSavedBill = (saved) => {
    setBill(saved);
    setCurrentStep(5);
    setMaxReachableStep(5);
    setView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSavedBill = (id) => {
    const updated = savedBills.filter((b) => b.id !== id);
    setSavedBills(updated);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
    showToast('Saved split deleted');
  };

  const handleDuplicateBill = () => {
    const duplicated = {
      ...bill,
      id: 'bill-' + Date.now(),
      groupName: `${bill.groupName || 'Split'} (Copy)`,
      date: new Date().toISOString()
    };
    setBill(duplicated);
    setCurrentStep(2);
    setMaxReachableStep(5);
    showToast('Duplicated split! You can now edit items or amounts.');
  };

  const goToStep = (step) => {
    setCurrentStep(step);
    setMaxReachableStep((prev) => Math.max(prev, step));
    if (step === 5) {
      saveBillToHistory(bill);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden antialiased selection:bg-[#A78BFA]/30 selection:text-white transition-colors ${
        darkMode ? 'glass-canvas-bg text-[#F8FAFC]' : 'glass-canvas-light text-slate-900'
      }`}
    >
      <AmbientBackgroundOrbs />

      <header className="sticky top-0 z-40 bg-white/70 dark:bg-[#090B18]/70 backdrop-blur-2xl border-b border-slate-200/70 dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="text-left group cursor-pointer focus:outline-none transition-transform hover:scale-[1.02]"
          >
            <SplizzyLogo size="md" showWordmark />
          </button>

          <nav className="flex items-center gap-2 sm:gap-4">
            {view === 'landing' ? (
              <>
                <a
                  href="#how-it-works"
                  className="hidden md:inline-block text-sm font-medium text-slate-600 dark:text-[#A1A1B5] hover:text-violet-700 dark:hover:text-[#F8FAFC] transition-colors px-2 py-1"
                >
                  How it works
                </a>
                <a
                  href="#features"
                  className="hidden md:inline-block text-sm font-medium text-slate-600 dark:text-[#A1A1B5] hover:text-violet-700 dark:hover:text-[#F8FAFC] transition-colors px-2 py-1"
                >
                  Features
                </a>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-[#A1A1B5] dark:hover:text-[#F8FAFC] hover:bg-slate-200/60 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                  title="Toggle theme"
                  aria-label="Toggle color theme"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <Button size="sm" onClick={handleStartNewSplit}>
                  Get Started
                </Button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-[#A1A1B5] dark:hover:text-[#F8FAFC] hover:bg-slate-200/60 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                  title="Toggle theme"
                  aria-label="Toggle color theme"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <Button size="sm" variant="ghost" onClick={() => setView('landing')}>
                  Home
                </Button>
                <Button size="sm" variant="outline" onClick={handleStartNewSplit}>
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">New Bill</span>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {view === 'landing' ? (
          <LandingPage
            onStartNew={handleStartNewSplit}
            onLoadDemo={handleLoadDemo}
            savedBills={savedBills}
            onOpenSavedBill={handleOpenSavedBill}
            onDeleteSavedBill={handleDeleteSavedBill}
          />
        ) : (
          <div className="space-y-8">
            <div className="max-w-2xl mx-auto">
              <StepProgress
                currentStep={currentStep}
                maxReachableStep={maxReachableStep}
                onStepClick={(s) => setCurrentStep(s)}
              />
            </div>

            {currentStep === 1 && (
              <StepGroupBuilder
                bill={bill}
                onChange={setBill}
                onNext={() => goToStep(2)}
                showToast={showToast}
              />
            )}

            {currentStep === 2 && (
              <StepItemsBuilder
                bill={bill}
                onChange={setBill}
                onBack={() => setCurrentStep(1)}
                onNext={() => goToStep(3)}
                showToast={showToast}
              />
            )}

            {currentStep === 3 && (
              <StepTaxesAndDiscounts
                bill={bill}
                onChange={setBill}
                onBack={() => setCurrentStep(2)}
                onNext={() => goToStep(4)}
              />
            )}

            {currentStep === 4 && (
              <StepRecordPayments
                bill={bill}
                onChange={setBill}
                onBack={() => setCurrentStep(3)}
                onNext={() => goToStep(5)}
                showToast={showToast}
              />
            )}

            {currentStep === 5 && (
              <StepResultsDashboard
                bill={bill}
                onEditStep={(s) => setCurrentStep(s)}
                onStartNew={handleStartNewSplit}
                onDuplicateBill={handleDuplicateBill}
                showToast={showToast}
              />
            )}
          </div>
        )}
      </main>

      <footer className="relative z-10 border-t border-slate-200/70 dark:border-white/[0.08] mt-20 py-10 text-center text-xs text-slate-500 dark:text-[#A1A1B5]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 font-semibold text-slate-700 dark:text-[#F8FAFC]">
            <SplizzyLogo size="sm" showWordmark={false} />
            <span>SPLIZZY — Good times. Fair bills.</span>
          </div>
          <p>Zero login • 100% browser-local storage • Exact integer paise settlement</p>
        </div>
      </footer>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
