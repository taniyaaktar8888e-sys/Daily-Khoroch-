
import React, { useState, useCallback } from 'react';
import { Expense } from '../types';
import { analyzeExpenses } from '../services/geminiService';
import { SparklesIcon } from './icons/Icons';
import Markdown from 'react-markdown';

interface AIAssistantProps {
    expenses: Expense[];
    onClose: () => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ expenses, onClose }) => {
    const [analysis, setAnalysis] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleAnalyze = useCallback(async () => {
        if (expenses.length === 0) {
            setError("There are no expenses this month to analyze.");
            return;
        }
        setIsLoading(true);
        setError('');
        setAnalysis('');
        try {
            const result = await analyzeExpenses(expenses);
            setAnalysis(result);
        } catch (err) {
            setError('Failed to get analysis. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [expenses]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <SparklesIcon className="w-6 h-6 text-purple-500" />
                        AI Expense Analyzer
                    </h2>
                    <button onClick={onClose} className="text-slate-500 dark:text-slate-400 text-2xl font-bold hover:text-slate-800 dark:hover:text-slate-200">&times;</button>
                </div>
                
                <div className="flex-grow overflow-y-auto pr-2">
                    {analysis && (
                        <div className="prose prose-slate dark:prose-invert max-w-none">
                            <Markdown>{analysis}</Markdown>
                        </div>
                    )}

                    {!analysis && !isLoading && (
                         <div className="text-center p-8">
                            <p className="text-slate-600 dark:text-slate-300 mb-4">
                                Get personalized insights and savings tips based on your spending this month.
                            </p>
                            <button 
                                onClick={handleAnalyze} 
                                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                            >
                                Analyze My Spending
                            </button>
                        </div>
                    )}
                    
                    {isLoading && (
                        <div className="text-center p-8">
                           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                           <p className="mt-4 text-slate-500 dark:text-slate-400">Analyzing your expenses... This may take a moment.</p>
                        </div>
                    )}

                    {error && (
                        <div className="text-center p-8 text-red-500">
                            <p>{error}</p>
                             <button 
                                onClick={handleAnalyze} 
                                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIAssistant;
