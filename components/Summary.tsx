
import React, { useMemo, useState, useEffect } from 'react';
import { Expense, PaymentMethod } from '../types';
import { ArrowDownIcon, ArrowUpIcon, BanknotesIcon, CogIcon, CreditCardIcon } from './icons/Icons';

interface SummaryProps {
  expenses: Expense[];
  income: number;
  setIncome: (income: number) => void;
}

const Summary: React.FC<SummaryProps> = ({ expenses, income, setIncome }) => {
  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [newIncome, setNewIncome] = useState(income.toString());

  useEffect(() => {
    setNewIncome(income.toString());
  }, [income]);

  const { total, lastMonthTotal, change, cashTotal, creditTotal } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const lastMonthDate = new Date(now.setMonth(currentMonth - 1));
    const lastMonth = lastMonthDate.getMonth();
    const lastMonthYear = lastMonthDate.getFullYear();

    const currentMonthExpenses = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      });

    const currentMonthTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    
    const cashTotal = currentMonthExpenses
        .filter(e => (e.paymentMethod === PaymentMethod.Cash || !e.paymentMethod))
        .reduce((sum, e) => sum + e.amount, 0);
        
    const creditTotal = currentMonthExpenses
        .filter(e => e.paymentMethod === PaymentMethod.Credit)
        .reduce((sum, e) => sum + e.amount, 0);

    const lastMonthTotal = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    const change = lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : currentMonthTotal > 0 ? 100 : 0;
    
    return { total: currentMonthTotal, lastMonthTotal, change, cashTotal, creditTotal };
  }, [expenses]);

  const savings = income - total;
  
  const handleIncomeSave = () => {
    const value = parseFloat(newIncome);
    if (!isNaN(value) && value >= 0) {
      setIncome(value);
      setIsEditingIncome(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'BDT', minimumFractionDigits: 2 }).format(amount);
  }

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg h-full flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-600 dark:text-slate-300">Monthly Summary</h2>
            <button onClick={() => setIsEditingIncome(!isEditingIncome)} className="text-slate-400 hover:text-blue-500 transition-colors">
                <CogIcon className="w-5 h-5"/>
            </button>
        </div>
        
        {isEditingIncome && (
            <div className="mb-4 p-4 bg-slate-100 dark:bg-slate-700 rounded-lg">
                <label htmlFor="income" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Set Monthly Income (BDT)</label>
                <div className="flex gap-2">
                    <input
                        type="number"
                        id="income"
                        value={newIncome}
                        onChange={(e) => setNewIncome(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 50000"
                    />
                    <button onClick={handleIncomeSave} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                </div>
            </div>
        )}

        <div className="grid grid-cols-2 gap-4 text-center mb-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/50 rounded-lg">
                <p className="text-sm text-green-600 dark:text-green-400">Income</p>
                <p className="text-xl font-bold text-green-800 dark:text-green-200">{formatCurrency(income)}</p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/50 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">Total Expense</p>
                <p className="text-xl font-bold text-red-800 dark:text-red-200">{formatCurrency(total)}</p>
            </div>
        </div>

        {/* Cash vs Credit Breakdown */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-xs sm:text-sm">
             <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                 <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                     <BanknotesIcon className="w-4 h-4"/> Cash
                 </span>
                 <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(cashTotal)}</span>
             </div>
             <div className="flex items-center justify-between px-3 py-2 bg-orange-50 dark:bg-orange-900/20 rounded-md">
                 <span className="text-orange-600 dark:text-orange-400 flex items-center gap-1">
                     <CreditCardIcon className="w-4 h-4"/> Due (Baki)
                 </span>
                 <span className="font-semibold text-orange-700 dark:text-orange-300">{formatCurrency(creditTotal)}</span>
             </div>
        </div>

        <div className="p-4 bg-blue-50 dark:bg-blue-900/50 rounded-lg text-center">
            <p className="text-sm text-blue-600 dark:text-blue-400">Savings</p>
            <p className={`text-2xl font-bold ${savings >= 0 ? 'text-blue-800 dark:text-blue-200' : 'text-red-800 dark:text-red-200'}`}>{formatCurrency(savings)}</p>
        </div>
      </div>
      
      <div className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
        {change !== 0 && (
          <div className={`flex items-center justify-center gap-1 ${change > 0 ? 'text-red-500' : 'text-green-500'}`}>
            {change > 0 ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />}
            <span>{Math.abs(change).toFixed(1)}%</span>
            <span>{change > 0 ? 'more' : 'less'} than last month</span>
          </div>
        )}
        {change === 0 && lastMonthTotal === 0 && total > 0 && <span>No expenses recorded last month.</span>}
        {change === 0 && lastMonthTotal > 0 && total > 0 && <span>Spending is the same as last month.</span>}
      </div>
    </div>
  );
};

export default Summary;
