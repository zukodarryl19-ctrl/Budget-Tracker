import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Picker } from './Picker';
import { colors } from '../theme/theme';

export default function ExpenseForm({ categories, onAddExpense }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!description.trim()) {
      setError('Enter a description first.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }
    if (!categoryId) {
      setError('Choose a category.');
      return;
    }

    onAddExpense({ description, amount: parsedAmount, categoryId });
    setDescription('');
    setAmount('');
    setError('');
  }

  return (
    <View style={styles.form}>
      <Text style={styles.eyebrow}>Add expense</Text>

      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.descInput]}
          placeholder="Description"
          placeholderTextColor={colors.faint}
          value={description}
          onChangeText={setDescription}
        />
        <TextInput
          style={[styles.input, styles.amountInput]}
          placeholder="0.00"
          placeholderTextColor={colors.faint}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />
      </View>

      <View style={styles.row}>
        <Picker
          style={styles.picker}
          selectedValue={categoryId}
          onValueChange={setCategoryId}
          items={categories.map((c) => ({ label: c.name, value: c.id }))}
        />
        <Pressable style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Add expense</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 32,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.muted,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: '#fff',
  },
  descInput: {
    flex: 1.6,
  },
  amountInput: {
    flex: 1,
  },
  picker: {
    flex: 1.4,
  },
  submitBtn: {
    flex: 1,
    backgroundColor: colors.ink,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  error: {
    color: colors.clay,
    fontSize: 13,
    marginTop: 2,
  },
});
