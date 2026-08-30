import { View, Text, TextInput, Pressable, Alert, StyleSheet } from 'react-native';
import { formatMoney } from '../utils/format';
import { categoryColor } from '../theme/theme';
import { colors } from '../theme/theme';

export default function BudgetSetup({
  budget,
  transactions,
  onTotalChange,
  onCategoryChange,
  onAddCategory,
  onRemoveCategory,
}) {
  function handleRemove(category) {
    const related = transactions.filter((t) => t.categoryId === category.id);
    if (related.length > 0) {
      const total = related.reduce((sum, t) => sum + t.amount, 0);
      const plural = related.length === 1 ? '' : 's';
      Alert.alert(
        'Delete category?',
        `${category.name} has ${related.length} expense${plural} totaling ${formatMoney(total)} — delete them too?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => onRemoveCategory(category.id) },
        ]
      );
      return;
    }
    onRemoveCategory(category.id);
  }

  return (
    <View style={styles.panel}>
      <Text style={styles.label}>Total monthly budget</Text>
      <TextInput
        style={styles.inputTotal}
        keyboardType="numeric"
        value={String(budget.total)}
        onChangeText={onTotalChange}
      />

      <Text style={[styles.label, styles.categoriesLabel]}>Categories</Text>
      <View>
        {budget.categories.map((category, index) => (
          <View style={styles.setupRow} key={category.id}>
            <View style={[styles.dot, { backgroundColor: categoryColor(index).fg }]} />
            <TextInput
              style={[styles.input, styles.nameInput]}
              value={category.name}
              onChangeText={(text) => onCategoryChange(category.id, { name: text })}
            />
            <TextInput
              style={[styles.input, styles.amountInput]}
              keyboardType="numeric"
              value={String(category.allocated)}
              onChangeText={(text) => onCategoryChange(category.id, { allocated: Number(text) || 0 })}
            />
            <Pressable style={styles.removeBtn} onPress={() => handleRemove(category)}>
              <Text style={styles.removeBtnText}>×</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <Pressable style={styles.addBtn} onPress={onAddCategory}>
        <Text style={styles.addBtnText}>+ Add category</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.muted,
    marginBottom: 6,
  },
  categoriesLabel: {
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: '#fff',
  },
  inputTotal: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    backgroundColor: '#fff',
  },
  setupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  nameInput: {
    flex: 1.4,
  },
  amountInput: {
    flex: 1,
  },
  removeBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.clayBg,
  },
  removeBtnText: {
    color: colors.clay,
    fontSize: 18,
    lineHeight: 18,
  },
  addBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addBtnText: {
    color: colors.muted,
    fontWeight: '600',
  },
});
