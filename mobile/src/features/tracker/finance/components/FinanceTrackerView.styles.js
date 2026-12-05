import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../../shell/theme';
import { trackerSharedStyles } from '../../styles/trackerShared.styles';

const financeStyles = StyleSheet.create({
  summaryGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  positiveText: {
    color: colors.success,
  },
  negativeText: {
    color: colors.danger,
  },
  actionRow: {
    ...trackerSharedStyles.actionRow,
    marginTop: spacing.xs,
  },
  txCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  txTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  txTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  inBadge: {
    backgroundColor: colors.successSoft,
  },
  outBadge: {
    backgroundColor: colors.dangerSoft,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  inText: {
    color: colors.success,
  },
  outText: {
    color: colors.danger,
  },
  purposeText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  txMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rightMeta: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  metaAmount: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  metaProfitLoss: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '800',
  },
  typeGroup: {
    gap: spacing.xs,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  typeSegment: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  segmentInActive: {
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  segmentOutActive: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  segmentInText: {
    color: colors.success,
  },
  segmentOutText: {
    color: colors.danger,
  },
});

export const styles = {
  ...trackerSharedStyles,
  ...financeStyles,
};
