import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Expense, ExpenseCategory } from '../types';
import { ChartPieIcon } from './icons/Icons';

interface ReportChartProps {
  expenses: Expense[];
}

const CATEGORY_COLORS: { [key in ExpenseCategory]: string } = {
    [ExpenseCategory.Food]: '#8884d8',
    [ExpenseCategory.Transport]: '#82ca9d',
    [ExpenseCategory.Bills]: '#ffc658',
    [ExpenseCategory.Entertainment]: '#ff8042',
    [ExpenseCategory.Shopping]: '#0088FE',
    [ExpenseCategory.Health]: '#00C49F',
    [ExpenseCategory.Other]: '#FFBB28',
};

const ReportChart: React.FC<ReportChartProps> = ({ expenses }) => {
  // FIX: Explicitly type `data` to prevent a cascading type inference failure.
  // The complex types within `recharts` components, particularly the Tooltip's `formatter`,
  // can sometimes interfere with TypeScript's ability to correctly infer the type of `data`
  // from the `useMemo` hook, leading to an incorrect type assumption for `value` in the `.sort()` method.
  const data: { name: ExpenseCategory; value: number }[] = useMemo(() => {
    const categoryTotals = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    // Using Object.keys and then mapping ensures that we process each category's total amount,
    // creating an array of objects that the chart can consume.
    return Object.keys(categoryTotals)
      .map((name) => ({ name: name as ExpenseCategory, value: categoryTotals[name] }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg h-full">
        <h2 className="text-lg font-semibold text-slate-600 dark:text-slate-300 mb-4 flex items-center gap-2">
            <ChartPieIcon className="w-5 h-5" />
            Category Breakdown
        </h2>
        {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                    >
                        {data.map((entry) => (
                            <Cell key={`cell-${entry.name}`} fill={CATEGORY_COLORS[entry.name]} />
                        ))}
                    </Pie>
                    <Tooltip
                        // The formatter's `value` type from recharts is not guaranteed to be a number.
                        // A strict annotation like `(value: number)` could cause type inference issues.
                        // This implementation safely handles the value by checking its type before formatting.
                        formatter={(value: any) => typeof value === 'number' ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'BDT' }).format(value) : value}
                        contentStyle={{
                            backgroundColor: 'rgba(30, 41, 59, 0.8)',
                            borderColor: '#475569',
                            borderRadius: '0.5rem',
                            color: '#e2e8f0'
                        }}
                    />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        ) : (
            <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
                <p>No expense data for this month to display chart.</p>
            </div>
        )}
    </div>
  );
};

export default ReportChart;