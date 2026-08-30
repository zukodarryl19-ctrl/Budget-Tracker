import { View } from 'react-native';
import CategoryCard from './CategoryCard';

export default function CategoryList({
  categories,
  spentInCategory,
  remainingInCategory,
  activeCategoryId,
  onSelectCategory,
}) {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
      {categories.map((category, index) => (
        <CategoryCard
          key={category.id}
          category={category}
          spent={spentInCategory(category.id)}
          remaining={remainingInCategory(category)}
          colorIndex={index}
          isActive={category.id === activeCategoryId}
          onSelect={onSelectCategory}
        />
      ))}
    </View>
  );
}
