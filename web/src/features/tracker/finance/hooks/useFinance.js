import { useCallback, useEffect, useState } from 'react';
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from '../services/financeApi';

const EMPTY_SUMMARY = {
  totalIn: 0,
  totalOut: 0,
  netCashflow: 0,
  totalProfitLoss: 0,
};

export function useFinance() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchTransactions();
      setTransactions(res.transactions || []);
      setSummary(res.summary || EMPTY_SUMMARY);
    } catch (err) {
      setError(err.message || 'Failed to load finance transactions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addTransaction = useCallback(async (payload) => {
    const res = await createTransaction(payload);
    setTransactions((prev) => [res.transaction, ...prev]);
    if (res.summary) {
      setSummary(res.summary);
    }
    return res.transaction;
  }, []);

  const editTransaction = useCallback(async (id, updates) => {
    const res = await updateTransaction(id, updates);
    setTransactions((prev) =>
      prev.map((item) => (item.id === id ? res.transaction : item)),
    );
    if (res.summary) {
      setSummary(res.summary);
    }
    return res.transaction;
  }, []);

  const removeTransaction = useCallback(async (id) => {
    const res = await deleteTransaction(id);
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    if (res?.summary) {
      setSummary(res.summary);
    }
  }, []);

  return {
    transactions,
    summary,
    loading,
    error,
    refresh: load,
    addTransaction,
    editTransaction,
    removeTransaction,
  };
}
