import { useState, useEffect } from 'react';
import { subscribeToExpenses } from '../services/expensesService';
import { BACKUP_KEYS, loadLocalBackup } from '../services/offlineDbHelper';

function dedupeExpenses(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((item) => {
    if (!item || !item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function useExpenses() {
  const [expenses, setExpenses] = useState(() => dedupeExpenses(loadLocalBackup(BACKUP_KEYS.EXPENSES, [])));
  const [loading, setLoading] = useState(() => !(Array.isArray(expenses) && expenses.length > 0));

  useEffect(() => {
    const unsub = subscribeToExpenses((list) => {
      setExpenses(dedupeExpenses(list));
      setLoading(false);
    });

    const handleOfflineUpdate = (e) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setExpenses(dedupeExpenses(e.detail));
      } else {
        setExpenses(dedupeExpenses(loadLocalBackup(BACKUP_KEYS.EXPENSES, [])));
      }
      setLoading(false);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('offline_expenses_updated', handleOfflineUpdate);
    }

    return () => {
      unsub && unsub();
      if (typeof window !== 'undefined') {
        window.removeEventListener('offline_expenses_updated', handleOfflineUpdate);
      }
    };
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const currentMonthStr = new Date().toISOString().slice(0, 7);

  const stats = {
    todayTotal: expenses
      .filter(e => (e.date || e.createdAt || '').slice(0, 10) === todayStr)
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    monthTotal: expenses
      .filter(e => (e.date || e.createdAt || '').slice(0, 7) === currentMonthStr)
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    allTotal: expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    count: expenses.length
  };

  return {
    expenses,
    stats,
    loading
  };
}
