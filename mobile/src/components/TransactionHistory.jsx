import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { formatMoney } from '../utils/format';
import { fuzzyMatch } from '../utils/fuzzySearch';
import { Picker } from './Picker';
import { colors } from '../theme/theme';

const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amount-desc', label: 'Amount: high to low' },
  { value: 'amount-asc', label: 'Amount: low to high' },
];

function sortTransactions(transactions, sortBy) {
  const sorted = [...transactions];
  switch (sortBy) {
    case 'oldest':
      return sorted.sort((a, b) => a.date.localeCompare(b.date));
    case 'amount-desc':
      return sorted.sort((a, b) => b.amount - a.amount);
    case 'amount-asc':
      return sorted.sort((a, b) => a.amount - b.amount);
    default:
      return sorted.sort((a, b) => b.date.localeCompare(a.date));
  }
}

export default function TransactionHistory({
  transactions,
  categories,
  onDelete,
  onUpdate,
  categoryFilter,
  onCategoryFilterChange,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ description: '', amount: '', categoryId: '' });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? 'Unknown';

  const filtered = transactions
    .filter((t) => !categoryFilter || t.categoryId === categoryFilter)
    .filter((t) => fuzzyMatch(search, t.description));
  const visible = sortTransactions(filtered, sortBy);
  const paged = visible.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, sortBy, categoryFilter]);

  function startEdit(t) {
    setEditingId(t.id);
    setDraft({ description: t.description, amount: String(t.amount), categoryId: t.categoryId });
  }

  function cancelEdit() {
    setEditingId(null);
  }

  function saveEdit(transactionId) {
    const parsedAmount = parseFloat(draft.amount);
    if (!draft.description.trim() || !parsedAmount || parsedAmount <= 0) return;
    onUpdate(transactionId, {
      description: draft.description.trim(),
      amount: parsedAmount,
      categoryId: draft.categoryId,
    });
    setEditingId(null);
  }

  return (
    <View style={styles.section}>
      <Text style={styles.eyebrow}>Recent spending</Text>

      <TextInput
        style={styles.search}
        placeholder="Search descriptions…"
        placeholderTextColor={colors.faint}
        value={search}
        onChangeText={setSearch}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        contentContainerStyle={{ gap: 8, paddingRight: 8 }}
      >
        <Pressable
          style={[styles.chip, !categoryFilter && styles.chipActive]}
          onPress={() => onCategoryFilterChange(null)}
        >
          <Text style={[styles.chipText, !categoryFilter && styles.chipTextActive]}>All</Text>
        </Pressable>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            style={[styles.chip, categoryFilter === c.id && styles.chipActive]}
            onPress={() => onCategoryFilterChange(c.id)}
          >
            <Text style={[styles.chipText, categoryFilter === c.id && styles.chipTextActive]}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Picker
        style={styles.sortPicker}
        selectedValue={sortBy}
        onValueChange={setSortBy}
        items={SORT_OPTIONS}
      />

      {visible.length === 0 ? (
        <Text style={styles.empty}>
          {transactions.length === 0 ? 'No expenses logged yet.' : 'No expenses match your search.'}
        </Text>
      ) : (
        <View style={styles.list}>
          {paged.map((t) =>
            editingId === t.id ? (
              <View style={styles.rowEditing} key={t.id}>
                <TextInput
                  style={styles.input}
                  value={draft.description}
                  onChangeText={(text) => setDraft((d) => ({ ...d, description: text }))}
                />
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={draft.amount}
                  onChangeText={(text) => setDraft((d) => ({ ...d, amount: text }))}
                />
                <Picker
                  selectedValue={draft.categoryId}
                  onValueChange={(value) => setDraft((d) => ({ ...d, categoryId: value }))}
                  items={categories.map((c) => ({ label: c.name, value: c.id }))}
                />
                <View style={styles.editActions}>
                  <Pressable style={styles.saveBtn} onPress={() => saveEdit(t.id)}>
                    <Text style={styles.saveBtnText}>Save</Text>
                  </Pressable>
                  <Pressable style={styles.cancelBtn} onPress={cancelEdit}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.row} key={t.id}>
                <View style={styles.rowInfo}>
                  <Text style={styles.description} numberOfLines={1}>
                    {t.description}
                  </Text>
                  <Text style={styles.meta}>
                    {categoryName(t.categoryId)} · {t.date}
                  </Text>
                </View>
                <View style={styles.rowActions}>
                  <Text style={styles.amount}>{formatMoney(t.amount)}</Text>
                  <Pressable style={styles.iconBtn} onPress={() => startEdit(t)}>
                    <Text style={styles.iconBtnText}>✎</Text>
                  </Pressable>
                  <Pressable style={styles.iconBtn} onPress={() => onDelete(t.id)}>
                    <Text style={styles.iconBtnText}>×</Text>
                  </Pressable>
                </View>
              </View>
            )
          )}
        </View>
      )}

      {visibleCount < visible.length && (
        <Pressable style={styles.showMore} onPress={() => setVisibleCount((c) => c + PAGE_SIZE)}>
          <Text style={styles.showMoreText}>Show more ({visible.length - visibleCount} left)</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.muted,
    marginBottom: 10,
  },
  search: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  chipsRow: {
    marginBottom: 10,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
  },
  chipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipText: {
    fontSize: 13,
    color: colors.ink,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#fff',
  },
  sortPicker: {
    marginBottom: 14,
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: 24,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  rowInfo: {
    flex: 1,
    marginRight: 8,
  },
  description: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  meta: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
    marginRight: 4,
  },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconBtnText: {
    fontSize: 14,
    color: colors.muted,
  },
  rowEditing: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  editActions: {
    flexDirection: 'row',
    gap: 8,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.sage,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  cancelBtnText: {
    color: colors.ink,
    fontWeight: '600',
  },
  showMore: {
    marginTop: 8,
    alignItems: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
  },
  showMoreText: {
    color: colors.ink,
    fontWeight: '600',
    fontSize: 13,
  },
});
