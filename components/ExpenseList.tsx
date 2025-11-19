
import React, { useMemo, useState } from 'react';
import { Expense, PaymentMethod } from '../types';
import { TrashIcon, CalendarIcon, XMarkIcon } from './icons/Icons';
import { ExpenseCategory } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

const CategoryBadge: React.FC<{ category: ExpenseCategory }> = ({ category }) => {
    // Colors synchronized with ReportChart.tsx for consistency
    const categoryStyles: { [key in ExpenseCategory]: string } = {
        [ExpenseCategory.Food]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
        [ExpenseCategory.Transport]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        [ExpenseCategory.Bills]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        [ExpenseCategory.Entertainment]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
        [ExpenseCategory.Shopping]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        [ExpenseCategory.Health]: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300',
        [ExpenseCategory.Other]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    };
    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${categoryStyles[category]}`}>
            {category}
        </span>
    );
};

const PaymentMethodBadge: React.FC<{ method: PaymentMethod }> = ({ method }) => {
    const isCredit = method === PaymentMethod.Credit;
    return (
        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded border ml-2 ${
            isCredit 
            ? 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800' 
            : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
        }`}>
            {isCredit ? 'Baki' : 'Cash'}
        </span>
    );
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete }) => {
  const [viewImage, setViewImage] = useState<string | null>(null);

  const groupedExpenses = useMemo(() => {
    return expenses.reduce((acc, expense) => {
      const date = new Date(expense.date).toDateString();
      if (!acc[date]) {
        acc[date] = { expenses: [], total: 0 };
      }
      acc[date].expenses.push(expense);
      acc[date].total += expense.amount;
      return acc;
    }, {} as Record<string, { expenses: Expense[]; total: number }>);
  }, [expenses]);
  
  const sortedDates = Object.keys(groupedExpenses).sort((a,b) => new Date(b).getTime() - new Date(a).getTime());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'BDT', minimumFractionDigits: 2 }).format(amount);
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-slate-500 dark:text-slate-400">No expenses yet. Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 pb-2">Daily Account</h2>
      {sortedDates.map(date => (
        <div key={date} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2 mb-3">
            <h3 className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            <p className="font-bold text-lg text-slate-800 dark:text-slate-200">
                {formatCurrency(groupedExpenses[date].total)}
            </p>
          </div>
          <ul className="space-y-2">
            {groupedExpenses[date].expenses.map(expense => (
              <li key={expense.id} className="p-3 rounded-lg flex items-start gap-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <div className="flex-grow">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                         <CategoryBadge category={expense.category} />
                         <PaymentMethodBadge method={expense.paymentMethod || PaymentMethod.Cash} />
                    </div>
                    <span className={`font-semibold text-lg ${expense.paymentMethod === PaymentMethod.Credit ? 'text-orange-600 dark:text-orange-400' : 'text-slate-700 dark:text-slate-200'}`}>
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'BDT' }).format(expense.amount)}
                    </span>
                  </div>
                  {expense.notes && <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{expense.notes}</p>}
                </div>
                {expense.image && (
                   <button 
                        onClick={() => setViewImage(expense.image!)}
                        className="flex-shrink-0 focus:outline-none"
                        title="View Receipt"
                   >
                        <img 
                            src={expense.image} 
                            alt="Receipt" 
                            className="w-12 h-12 object-cover rounded-md border border-slate-200 dark:border-slate-600 hover:opacity-80 transition-opacity" 
                        />
                   </button>
                )}
                <button onClick={() => onDelete(expense.id)} className="text-slate-400 hover:text-red-500 transition-colors mt-1">
                  <TrashIcon className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* Image Viewer Modal */}
      {viewImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-95 p-4 animate-in fade-in duration-200" onClick={() => setViewImage(null)}>
              <div className="relative max-w-4xl max-h-full">
                  <img src={viewImage} alt="Full Receipt" className="max-w-full max-h-[90vh] object-contain rounded-lg" />
                  <button 
                    onClick={() => setViewImage(null)}
                    className="absolute -top-10 right-0 text-white hover:text-gray-300 p-2"
                  >
                      <XMarkIcon className="w-8 h-8" />
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default ExpenseList;
