import { View, Text, Pressable, StyleSheet } from 'react-native';
import { formatMoney } from '../utils/format';
import { categoryColor, colors } from '../theme/theme';

const NEAR_LIMIT_THRESHOLD = 90;

export default function CategoryCard({ category, spent, remaining, colorIndex, isActive, onSelect }) {
  const percentSpent = category.allocated > 0 ? Math.min(100, (spent / category.allocated) * 100) : 0;
  const isOver = remaining < 0;
  const isNearLimit = !isOver && percentSpent >= NEAR_LIMIT_THRESHOLD;
  const { fg, bg } = categoryColor(colorIndex);

  return (
    <Pressable
      style={[
        styles.card,
        { backgroundColor: bg, borderColor: isActive ? fg : 'transparent' },
        isOver && styles.cardOver,
      ]}
      onPress={() => onSelect(category.id)}
    >
      <View style={styles.row}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: isOver ? colors.clay : fg }]}>{category.name}</Text>
          {isNearLimit && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Almost at limit</Text>
            </View>
          )}
        </View>
        <Text style={styles.amounts}>
          {formatMoney(spent)} / {formatMoney(category.allocated)}
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${percentSpent}%`, backgroundColor: isOver ? colors.clay : fg },
          ]}
        />
      </View>

      <Text style={[styles.remaining, isOver && styles.remainingOver]}>
        {isOver ? `${formatMoney(remaining)} — over budget` : `${formatMoney(remaining)} remaining`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 2,
    padding: 14,
    marginBottom: 10,
  },
  cardOver: {
    backgroundColor: colors.clayBg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  name: {
    fontWeight: '700',
    fontSize: 15,
  },
  badge: {
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.ink,
  },
  amounts: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: '600',
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  remaining: {
    marginTop: 8,
    fontSize: 13,
    color: colors.muted,
    fontWeight: '600',
  },
  remainingOver: {
    color: colors.clay,
  },
});
