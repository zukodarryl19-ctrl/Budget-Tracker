import { View, Text, Pressable, StyleSheet } from 'react-native';
import { formatMoney } from '../utils/format';
import { colors } from '../theme/theme';
import BudgetRing from './BudgetRing';

export default function BudgetHeader({ budget, totalSpent, onEditClick, isEditing }) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <Text style={styles.eyebrow}>Monthly budget</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{formatMoney(budget.total)} budgeted</Text>
        </View>
      </View>

      <View style={styles.ringWrap}>
        <BudgetRing total={budget.total} spent={totalSpent} />
        <Pressable
          style={[styles.editBtn, isEditing && styles.editBtnActive]}
          onPress={onEditClick}
        >
          <Text style={[styles.editBtnText, isEditing && styles.editBtnTextActive]}>
            {isEditing ? '✓  Done editing' : '✎  Edit budget'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.summary}>{formatMoney(totalSpent)} spent this month</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  badge: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
  },
  ringWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  editBtn: {
    marginTop: 12,
    backgroundColor: colors.ink,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  editBtnActive: {
    backgroundColor: colors.sage,
  },
  editBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  editBtnTextActive: {
    color: '#fff',
  },
  summary: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: 12,
    fontSize: 14,
  },
});
