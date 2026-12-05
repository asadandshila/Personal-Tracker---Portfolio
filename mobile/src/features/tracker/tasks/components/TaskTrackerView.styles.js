import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../../shell/theme';
import { trackerSharedStyles } from '../../styles/trackerShared.styles';

const taskStyles = StyleSheet.create({
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  topSub: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textSecondary,
  },
  sortBtn: trackerSharedStyles.pillBtn,
  sortBtnText: trackerSharedStyles.pillBtnText,
  dateText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  presetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  presetChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
});

export const styles = {
  ...trackerSharedStyles,
  ...taskStyles,
};
