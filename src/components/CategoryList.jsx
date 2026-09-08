import CategoryCard from './CategoryCard';

export default function CategoryList({
  categories,
  spentInCategory,
  remainingInCategory,
  activeCategoryId,
  onSelectCategory,
  currency,
}) {
  return (
    <section className="category-list">
      {categories.map((category, index) => (
        <CategoryCard
          key={category.id}
          category={category}
          spent={spentInCategory(category.id)}
          remaining={remainingInCategory(category)}
          colorIndex={index}
          isActive={category.id === activeCategoryId}
          onSelect={onSelectCategory}
          currency={currency}
        />
      ))}
    </section>
  );
}
