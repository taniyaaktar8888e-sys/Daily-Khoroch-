
import { useState, useEffect, useCallback } from 'react';
import { Expense, PaymentMethod } from '../types';

export const useExpenses = (userId: string) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<number>(0);

  // When userId changes, we need to load the new user's data
  useEffect(() => {
    if (!userId) {
        setExpenses([]);
        setIncome(0);
        return;
    }

    const expensesKey = `expenses_${userId}`;
    const incomeKey = `income_${userId}`;

    try {
      const storedExpenses = localStorage.getItem(expensesKey);
      if (storedExpenses) {
        const parsedExpenses = JSON.parse(storedExpenses);
        
        // Check if parsedExpenses is actually an array to prevent crashes
        if (Array.isArray(parsedExpenses)) {
             // Migration logic: Ensure all expenses have a paymentMethod
            const validatedExpenses = parsedExpenses.map((e: any) => ({
                ...e,
                paymentMethod: e.paymentMethod || PaymentMethod.Cash
            }));
            setExpenses(validatedExpenses);
        } else {
            console.warn("Stored expenses is not an array. Resetting.");
            setExpenses([]);
        }
      } else {
        setExpenses([]);
      }

      const storedIncome = localStorage.getItem(incomeKey);
      if(storedIncome) {
        setIncome(JSON.parse(storedIncome));
      } else {
        setIncome(0);
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
      setExpenses([]);
      setIncome(0);
    }
  }, [userId]);

  // Save expenses whenever they change
  useEffect(() => {
    if (!userId) return;
    const expensesKey = `expenses_${userId}`;
    try {
      localStorage.setItem(expensesKey, JSON.stringify(expenses));
    } catch (error) {
      console.error("Failed to save expenses to localStorage", error);
    }
  }, [expenses, userId]);
  
  // Save income whenever it changes
  useEffect(() => {
    if (!userId) return;
    const incomeKey = `income_${userId}`;
    try {
        localStorage.setItem(incomeKey, JSON.stringify(income));
    } catch (error) {
        console.error("Failed to save income to localStorage", error);
    }
  }, [income, userId]);

  const addExpense = useCallback((expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      id: new Date().toISOString() + Math.random(),
      ...expenseData
    };
    setExpenses(prevExpenses => [newExpense, ...prevExpenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prevExpenses => prevExpenses.filter(expense => expense.id !== id));
  }, []);

  return { expenses, addExpense, deleteExpense, income, setIncome };
};
