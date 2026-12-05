import { Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { FormField } from '../../../../shared/components/FormField';
import { FormModal } from '../../../../shared/components/FormModal';
import { LoadingView } from '../../../../shared/components/LoadingView';
import { useFinance } from '../hooks/useFinance';
import './FinanceTrackerView.scss';

function formatAmount(value) {
  const num = Number(value || 0);
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatSignedAmount(value) {
  const num = Number(value || 0);
  const prefix = num > 0 ? '+' : num < 0 ? '-' : '';
  return `${prefix}${formatAmount(Math.abs(num))}`;
}

export function FinanceTrackerView() {
  const {
    transactions,
    summary,
    loading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
  } = useFinance();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [purpose, setPurpose] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('IN');
  const [profitLossAmount, setProfitLossAmount] = useState('');
  const [profitLossTouched, setProfitLossTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  if (loading && transactions.length === 0) {
    return <LoadingView message="Loading finance tracker..." />;
  }

  function suggestProfitLoss(rawAmount, txType) {
    const parsed = Number(rawAmount);
    if (!rawAmount.trim() || !Number.isFinite(parsed)) {
      return '';
    }
    return String(txType === 'IN' ? parsed : -parsed);
  }

  function openCreateModal() {
    setEditingTx(null);
    setPurpose('');
    setAmount('');
    setType('IN');
    setProfitLossAmount('');
    setProfitLossTouched(false);
    setActionError('');
    setModalVisible(true);
  }

  function openEditModal(tx) {
    setEditingTx(tx);
    setPurpose(tx.purpose);
    setAmount(String(tx.amount));
    setType(tx.type);
    setProfitLossAmount(String(tx.profitLossAmount));
    setProfitLossTouched(true);
    setActionError('');
    setModalVisible(true);
  }

  function handleAmountChange(nextAmount) {
    setAmount(nextAmount);
    if (!profitLossTouched) {
      setProfitLossAmount(suggestProfitLoss(nextAmount, type));
    }
  }

  function handleTypeChange(nextType) {
    setType(nextType);
    if (!profitLossTouched) {
      setProfitLossAmount(suggestProfitLoss(amount, nextType));
    }
  }

  async function handleSave() {
    const parsedAmount = Number(amount);
    const parsedProfitLoss =
      profitLossAmount.trim() === ''
        ? type === 'IN'
          ? parsedAmount
          : -parsedAmount
        : Number(profitLossAmount);

    if (!purpose.trim()) {
      setActionError('Purpose is required.');
      return;
    }
    if (!amount.trim() || !Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setActionError('Amount must be a valid non-negative number.');
      return;
    }
    if (!Number.isFinite(parsedProfitLoss)) {
      setActionError('Profit/Loss Amount must be a valid number.');
      return;
    }

    setSubmitting(true);
    setActionError('');
    try {
      const payload = {
        purpose: purpose.trim(),
        amount: parsedAmount,
        type,
        profitLossAmount: parsedProfitLoss,
      };
      if (editingTx) {
        await editTransaction(editingTx.id, payload);
      } else {
        await addTransaction(payload);
      }
      setModalVisible(false);
    } catch (err) {
      setActionError(err.message || 'Could not save transaction.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(tx) {
    if (!window.confirm(`Delete "${tx.purpose}"?`)) {
      return;
    }
    try {
      await removeTransaction(tx.id);
    } catch (err) {
      setActionError(err.message || 'Could not delete transaction.');
    }
  }

  return (
    <div className="finance-tracker">
      <section data-metrics>
        <article>
          <span>Total In</span>
          <strong data-tone="positive">+{formatAmount(summary.totalIn)}</strong>
        </article>
        <article>
          <span>Total Out</span>
          <strong data-tone="negative">-{formatAmount(summary.totalOut)}</strong>
        </article>
        <article>
          <span>Net Cashflow</span>
          <strong>{formatSignedAmount(summary.netCashflow)}</strong>
        </article>
        <article>
          <span>Total Profit / Loss</span>
          <strong data-tone={summary.totalProfitLoss >= 0 ? 'positive' : 'negative'}>
            {formatSignedAmount(summary.totalProfitLoss)}
          </strong>
        </article>
      </section>

      <div data-action-row>
        <h3>Transaction Details</h3>
        <button type="button" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Add Entry</span>
        </button>
      </div>

      {error || actionError ? <p data-error>{actionError || error}</p> : null}

      {transactions.length === 0 ? (
        <EmptyState
          icon={<Wallet size={36} />}
          title="No transactions recorded"
          subtitle="Tap Add Entry to log purpose, amount, In/Out, and profit/loss."
        />
      ) : (
        <ul>
          {transactions.map((tx) => (
            <li key={tx.id}>
              <header>
                <div>
                  <span data-type={tx.type}>{tx.type}</span>
                  <strong>{tx.purpose}</strong>
                </div>
                <div data-actions>
                  <button
                    type="button"
                    aria-label="Edit transaction"
                    onClick={() => openEditModal(tx)}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    type="button"
                    data-delete
                    aria-label="Delete transaction"
                    onClick={() => handleDelete(tx)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </header>
              <footer>
                <div>
                  <span>Amount</span>
                  <strong>{formatAmount(tx.amount)}</strong>
                </div>
                <div>
                  <span>Profit / Loss</span>
                  <strong data-tone={tx.profitLossAmount >= 0 ? 'positive' : 'negative'}>
                    {formatSignedAmount(tx.profitLossAmount)}
                  </strong>
                </div>
              </footer>
            </li>
          ))}
        </ul>
      )}

      <FormModal
        visible={modalVisible}
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField
          label="Purpose"
          value={purpose}
          onChange={setPurpose}
          placeholder="e.g. Client Invoice, Groceries, Stock Sale"
        />

        <div data-type-group>
          <span>Transaction In / Out</span>
          <div>
            <button
              type="button"
              data-kind="IN"
              data-active={type === 'IN'}
              onClick={() => handleTypeChange('IN')}
            >
              Transaction IN
            </button>
            <button
              type="button"
              data-kind="OUT"
              data-active={type === 'OUT'}
              onClick={() => handleTypeChange('OUT')}
            >
              Transaction OUT
            </button>
          </div>
        </div>

        <FormField
          label="Amount"
          value={amount}
          onChange={handleAmountChange}
          placeholder="0.00"
          type="number"
        />

        <FormField
          label="Profit / Loss Amount"
          value={profitLossAmount}
          onChange={(val) => {
            setProfitLossTouched(true);
            setProfitLossAmount(val);
          }}
          placeholder="e.g. 250 or -120"
          type="number"
        />

        {actionError ? <p data-error>{actionError}</p> : null}
      </FormModal>
    </div>
  );
}
