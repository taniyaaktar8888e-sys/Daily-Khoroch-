
import React from 'react';
import { AppLogoIcon, ArrowDownTrayIcon, UserCircleIcon, ArrowRightOnRectangleIcon } from './icons/Icons';
import { Expense, User, PaymentMethod } from '../types';

interface HeaderProps {
  expenses: Expense[];
  showInstallButton: boolean;
  onInstallClick: () => void;
  user: User | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ expenses, showInstallButton, onInstallClick, user, onLogout }) => {
  const handleExport = () => {
    if (expenses.length === 0) {
      alert("No expenses to export.");
      return;
    }

    // Updated headers: Amount is now last
    const headers = ['User Name', 'Date', 'Category', 'Payment Method', 'Notes', 'Amount'];
    
    const escapeCsvField = (field: any) => {
      if (field === null || field === undefined) {
        return '';
      }
      const stringField = String(field);
      if (/[",\n\r]/.test(stringField)) {
        return `"${stringField.replace(/"/g, '""')}"`;
      }
      return stringField;
    };

    // Calculate Totals
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const cashTotal = expenses
        .filter(e => e.paymentMethod === PaymentMethod.Cash || !e.paymentMethod)
        .reduce((sum, e) => sum + e.amount, 0);
    const creditTotal = expenses
        .filter(e => e.paymentMethod === PaymentMethod.Credit)
        .reduce((sum, e) => sum + e.amount, 0);

    // Generate Rows
    const expenseRows = expenses.map(e => [
        escapeCsvField(user?.name || 'Unknown'),
        escapeCsvField(e.date),
        escapeCsvField(e.category),
        escapeCsvField(e.paymentMethod || 'Cash'),
        escapeCsvField(e.notes),
        escapeCsvField(e.amount) // Amount moved to last column
      ].join(',')
    );

    // Generate Summary Rows (Aligned with columns: Label in Notes col, Amount in Amount col)
    // Columns: 0:User, 1:Date, 2:Cat, 3:Method, 4:Notes, 5:Amount
    const summaryRows = [
        ['', '', '', '', 'TOTAL', total],
        ['', '', '', '', 'CASH (Nogod)', cashTotal],
        ['', '', '', '', 'CREDIT (Baki)', creditTotal]
    ].map(row => row.map(field => escapeCsvField(field)).join(','));

    const csvContent = [
      headers.join(','),
      ...expenseRows,
      '', // Spacer row
      ...summaryRows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "expenses.csv");
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };
  
  return (
    <header className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-30">
      <div className="container mx-auto px-4 py-2 max-w-4xl flex justify-between items-center">
        <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
                <AppLogoIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white">
                Daily Khoroch <span className="text-sm font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">Expense Tracker</span>
            </h1>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
            {showInstallButton && (
                 <button
                    onClick={onInstallClick}
                    className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-50 transition-colors"
                    aria-label="Install App"
                >
                    <ArrowDownTrayIcon className="w-5 h-5" />
                    <span className="hidden sm:inline text-sm font-medium">Install</span>
                </button>
            )}
            
             <button
                onClick={handleExport}
                className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors"
                aria-label="Export expenses as CSV"
            >
                <ArrowDownTrayIcon className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-medium">Export</span>
            </button>

            <div className="border-l border-slate-200 dark:border-slate-700 pl-4 ml-2 flex items-center gap-3">
                <div className="hidden sm:block text-right">
                    <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.name}</p>
                </div>
                <button
                    onClick={onLogout}
                    className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"
                    title="Logout"
                >
                    <ArrowRightOnRectangleIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
