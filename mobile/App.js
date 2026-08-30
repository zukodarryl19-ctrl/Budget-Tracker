import { useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useBudget } from './src/hooks/useBudget';
import BudgetHeader from './src/components/BudgetHeader';
import BudgetSetup from './src/components/BudgetSetup';
import CategoryList from './src/components/CategoryList';
import ExpenseForm from './src/components/ExpenseForm';
import TransactionHistory from './src/components/TransactionHistory';
import { colors } from './src/theme/theme';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
];

export default function App() {
  const [isEditing, setIsEditing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const {
    isLoaded,
    budget,
    transactions,
    totalSpent,
    spentInCategory,
    remainingInCategory,
    addExpense,
    deleteExpense,
    updateExpense,
    setBudgetTotal,
    updateCategory,
    addCategory,
    removeCategory,
  } = useBudget();

  function handleSelectCategory(categoryId) {
    setCategoryFilter(categoryId);
    setActiveTab('history');
  }

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator color={colors.ink} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      <View style={styles.tabNav}>
        {TABS.map((tab) => (
          <Pressable
            key={tab.id}
            style={[styles.tabBtn, activeTab === tab.id && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabBtnText, activeTab === tab.id && styles.tabBtnTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {activeTab === 'overview' && (
          <>
            <BudgetHeader
              budget={budget}
              totalSpent={totalSpent}
              isEditing={isEditing}
              onEditClick={() => setIsEditing((prev) => !prev)}
            />

            {isEditing && (
              <BudgetSetup
                budget={budget}
                transactions={transactions}
                onTotalChange={setBudgetTotal}
                onCategoryChange={updateCategory}
                onAddCategory={addCategory}
                onRemoveCategory={removeCategory}
              />
            )}

            <CategoryList
              categories={budget.categories}
              spentInCategory={spentInCategory}
              remainingInCategory={remainingInCategory}
              activeCategoryId={categoryFilter}
              onSelectCategory={handleSelectCategory}
            />

            <ExpenseForm categories={budget.categories} onAddExpense={addExpense} />
          </>
        )}

        {activeTab === 'history' && (
          <TransactionHistory
            transactions={transactions}
            categories={budget.categories}
            onDelete={deleteExpense}
            onUpdate={updateExpense}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  tabNav: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBtnActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  tabBtnText: {
    fontWeight: '700',
    color: colors.muted,
    fontSize: 13,
  },
  tabBtnTextActive: {
    color: '#fff',
  },
});
