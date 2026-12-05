import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { FormField } from '../../../../shared/components/FormField';
import { FormModal } from '../../../../shared/components/FormModal';
import { LoadingView } from '../../../../shared/components/LoadingView';
import { colors } from '../../../../shell/theme';
import { useFinance } from '../hooks/useFinance';
import { styles } from './FinanceTrackerView.styles';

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
    refresh,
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
    setModalVisible(true);
  }

  function openEditModal(tx) {
    setEditingTx(tx);
    setPurpose(tx.purpose);
    setAmount(String(tx.amount));
    setType(tx.type);
    setProfitLossAmount(String(tx.profitLossAmount));
    setProfitLossTouched(true);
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
      Alert.alert('Validation', 'Purpose is required.');
      return;
    }
    if (!amount.trim() || !Number.isFinite(parsedAmount) || parsedAmount < 0) {
      Alert.alert('Validation', 'Amount must be a valid non-negative number.');
      return;
    }
    if (!Number.isFinite(parsedProfitLoss)) {
      Alert.alert('Validation', 'Profit/Loss Amount must be a valid number.');
      return;
    }

    setSubmitting(true);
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
      Alert.alert('Error', err.message || 'Could not save transaction.');
    } finally {
      setSubmitting(false);
    }
  }

  function confirmDelete(tx) {
    Alert.alert('Delete Transaction', `Delete "${tx.purpose}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeTransaction(tx.id);
          } catch (err) {
            Alert.alert('Error', err.message || 'Could not delete transaction.');
          }
        },
      },
    ]);
  }

  const profitPositive = summary.totalProfitLoss >= 0;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <View style={styles.summaryGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total In</Text>
            <Text style={[styles.metricValue, styles.positiveText]}>
              +{formatAmount(summary.totalIn)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total Out</Text>
            <Text style={[styles.metricValue, styles.negativeText]}>
              -{formatAmount(summary.totalOut)}
            </Text>
          </View>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Net Cashflow</Text>
            <Text style={styles.metricValue}>{formatSignedAmount(summary.netCashflow)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total Profit / Loss</Text>
            <Text
              style={[
                styles.metricValue,
                profitPositive ? styles.positiveText : styles.negativeText,
              ]}
            >
              {formatSignedAmount(summary.totalProfitLoss)}
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.listHeading}>Transaction Details</Text>
          <Pressable style={styles.addBtn} onPress={openCreateModal}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Entry</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {transactions.length === 0 ? (
          <EmptyState
            icon="wallet-outline"
            title="No transactions recorded"
            subtitle="Tap Add Entry to log purpose, amount, In/Out, and profit/loss."
          />
        ) : (
          transactions.map((tx) => {
            const isIn = tx.type === 'IN';
            const isProfit = tx.profitLossAmount >= 0;
            return (
              <View key={tx.id} style={styles.txCard}>
                <View style={styles.txTopRow}>
                  <View style={styles.txTitleGroup}>
                    <View style={[styles.typeBadge, isIn ? styles.inBadge : styles.outBadge]}>
                      <Text style={[styles.typeBadgeText, isIn ? styles.inText : styles.outText]}>
                        {isIn ? 'IN' : 'OUT'}
                      </Text>
                    </View>
                    <Text style={styles.purposeText}>{tx.purpose}</Text>
                  </View>
                  <View style={styles.rowActions}>
                    <Pressable onPress={() => openEditModal(tx)} hitSlop={8}>
                      <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
                    </Pressable>
                    <Pressable onPress={() => confirmDelete(tx)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.txMetaRow}>
                  <View>
                    <Text style={styles.metaLabel}>Amount</Text>
                    <Text style={styles.metaAmount}>{formatAmount(tx.amount)}</Text>
                  </View>
                  <View style={styles.rightMeta}>
                    <Text style={styles.metaLabel}>Profit / Loss</Text>
                    <Text
                      style={[
                        styles.metaProfitLoss,
                        isProfit ? styles.positiveText : styles.negativeText,
                      ]}
                    >
                      {formatSignedAmount(tx.profitLossAmount)}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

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
          onChangeText={setPurpose}
          placeholder="e.g. Client Invoice, Groceries, Stock Sale"
        />

        <View style={styles.typeGroup}>
          <Text style={styles.typeLabel}>Transaction In / Out</Text>
          <View style={styles.typeSegment}>
            <Pressable
              style={[styles.segmentBtn, type === 'IN' && styles.segmentInActive]}
              onPress={() => handleTypeChange('IN')}
            >
              <Text style={[styles.segmentText, type === 'IN' && styles.segmentInText]}>
                Transaction IN
              </Text>
            </Pressable>
            <Pressable
              style={[styles.segmentBtn, type === 'OUT' && styles.segmentOutActive]}
              onPress={() => handleTypeChange('OUT')}
            >
              <Text style={[styles.segmentText, type === 'OUT' && styles.segmentOutText]}>
                Transaction OUT
              </Text>
            </Pressable>
          </View>
        </View>

        <FormField
          label="Amount"
          value={amount}
          onChangeText={handleAmountChange}
          placeholder="0.00"
          keyboardType="numeric"
        />

        <FormField
          label="Profit / Loss Amount"
          value={profitLossAmount}
          onChangeText={(val) => {
            setProfitLossTouched(true);
            setProfitLossAmount(val);
          }}
          placeholder="e.g. 250 or -120"
          keyboardType="numbers-and-punctuation"
        />
      </FormModal>
    </View>
  );
}
