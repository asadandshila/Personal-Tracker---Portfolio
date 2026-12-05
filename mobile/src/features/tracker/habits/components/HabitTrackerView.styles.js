import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../../shell/theme';
import { trackerSharedStyles } from '../../styles/trackerShared.styles';

const habitStyles = StyleSheet.create({
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  summarySub: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textSecondary,
  },
  resetBtn: trackerSharedStyles.pillBtn,
  resetBtnText: trackerSharedStyles.pillBtnText,
  progressTrack: {
    height: 8,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: radius.full,
  },
  timeText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusDone: {
    backgroundColor: colors.successSoft,
  },
  statusPending: {
    backgroundColor: colors.surfaceMuted,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusDoneText: {
    color: colors.success,
  },
  statusPendingText: {
    color: colors.textSecondary,
  },
});

export const styles = {
  ...trackerSharedStyles,
  ...habitStyles,
};
