import CategoryCard from './CategoryCard';

export default function CategoryList({ categories, spentInCategory, remainingInCategory }) {
  return (
    <section className="category-list">
      {categories.map((category, index) => (
        <CategoryCard
          key={category.id}
          category={category}
          spent={spentInCategory(category.id)}
          remaining={remainingInCategory(category)}
          colorIndex={index}
        />
      ))}
    </section>
  );
}
