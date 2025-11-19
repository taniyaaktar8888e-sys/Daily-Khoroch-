
import React, { useState, useMemo, useEffect } from 'react';
import { useExpenses } from './hooks/useExpenses';
import Header from './components/Header';
import Summary from './components/Summary';
import ReportChart from './components/ReportChart';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';
import { PlusIcon } from './components/icons/Icons';
import { Expense } from './types';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthScreen from './components/AuthScreen';
import AdminDashboard from './components/AdminDashboard';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed',
    platform: string
  }>;
  prompt(): Promise<void>;
}

const AppContent: React.FC = () => {
  const { user, logout, isLoading } = useAuth();
  const { expenses, addExpense, deleteExpense, income, setIncome } = useExpenses(user?.username || '');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then(registration => {
            console.log('Service Worker registered: ', registration);
          })
          .catch(registrationError => {
            console.log('Service Worker registration failed: ', registrationError);
          });
      });
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (!installPromptEvent) {
      return;
    }
    installPromptEvent.prompt();
    installPromptEvent.userChoice.then(() => {
      setInstallPromptEvent(null);
    });
  };

  const currentMonthExpenses = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
  }, [expenses]);

  if (isLoading) {
     return <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
     </div>;
  }

  if (!user) {
      return <AuthScreen />;
  }

  if (user.username === 'admin') {
      return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <Header 
        expenses={expenses} 
        onInstallClick={handleInstallClick} 
        showInstallButton={!!installPromptEvent}
        user={user}
        onLogout={logout}
      />
      <main className="container mx-auto p-4 max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Summary expenses={expenses} income={income} setIncome={setIncome} />
          <ReportChart expenses={currentMonthExpenses} />
        </div>

        <ExpenseList expenses={expenses} onDelete={deleteExpense} />
      </main>

      <button
        onClick={() => setIsFormOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-transform transform hover:scale-110"
        aria-label="Add new expense"
      >
        <PlusIcon className="w-8 h-8" />
      </button>

      {isFormOpen && (
        <ExpenseForm 
          onClose={() => setIsFormOpen(false)} 
          onSave={(expense: Omit<Expense, 'id'>) => {
            addExpense(expense);
            setIsFormOpen(false);
          }}
        />
      )}
    </div>
  );
};

const App: React.FC = () => (
    <AuthProvider>
        <AppContent />
    </AuthProvider>
);

export default App;
