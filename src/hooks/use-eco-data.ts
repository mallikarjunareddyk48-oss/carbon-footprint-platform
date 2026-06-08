"use client"

import { useState, useEffect } from 'react';
import { EcoData, CalculationResult, calculateFootprint } from '@/lib/calculator-logic';

const STORAGE_KEY = 'ecoecho_user_data_history';

export function useEcoData() {
  const [history, setHistory] = useState<EcoData[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const saveEntry = (entry: Omit<EcoData, 'date'>) => {
    const newEntry: EcoData = { ...entry, date: new Date().toISOString() };
    const newHistory = [newEntry, ...history].slice(0, 50); // Keep last 50 entries
    setHistory(newHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const getLatestResult = (): CalculationResult | null => {
    if (history.length === 0) return null;
    return calculateFootprint(history[0]);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return {
    history,
    saveEntry,
    getLatestResult,
    clearHistory,
    isLoaded
  };
}
