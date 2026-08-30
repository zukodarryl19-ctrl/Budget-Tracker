import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { formatMoney } from '../utils/format';
import { budgetHealthColor } from '../utils/colors';
import { colors } from '../theme/theme';

const SEGMENTS = 10;
const CENTER = 100;
const RADIUS = 78;
const STROKE_WIDTH = 18;
const GAP_DEGREES = 2.5;
const SEGMENT_SPAN = 360 / SEGMENTS - GAP_DEGREES;
const SIZE = 220;

function polarToCartesian(angleDeg) {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + RADIUS * Math.sin(angleRad),
    y: CENTER - RADIUS * Math.cos(angleRad),
  };
}

function arcPath(startAngle, endAngle) {
  const start = polarToCartesian(startAngle);
  const end = polarToCartesian(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

// The ring is 10 arc segments packed tight, like a classic circular progress
// bar. Each segment is worth 1/10th of the total budget. A spent segment
// stays put at full size — it just loses its color, like an emptied slot on
// the track — while the remaining segments' color shifts along a
// green-to-red gradient based on how much budget is left overall.
export default function BudgetRing({ total, spent }) {
  const safeTotal = total > 0 ? total : 0;
  const segmentValue = safeTotal / SEGMENTS;
  const isOver = safeTotal > 0 && spent > safeTotal;
  const droppedCount =
    segmentValue > 0 ? Math.min(SEGMENTS, Math.floor(spent / segmentValue + 1e-9)) : 0;

  const remainingFraction = safeTotal > 0 ? (safeTotal - spent) / safeTotal : 1;
  const activeColor = budgetHealthColor(remainingFraction);
  const dangerColor = budgetHealthColor(0);

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 200 200">
        {Array.from({ length: SEGMENTS }).map((_, i) => {
          const start = i * (360 / SEGMENTS) + GAP_DEGREES / 2;
          const end = start + SEGMENT_SPAN;
          const dropped = i < droppedCount;
          const stroke = isOver ? dangerColor : dropped ? colors.border : activeColor;

          return (
            <Path
              key={i}
              d={arcPath(start, end)}
              fill="none"
              stroke={stroke}
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
            />
          );
        })}
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.total, isOver && styles.totalOver]}>
          {formatMoney(safeTotal - spent)}
        </Text>
        <Text style={styles.label}>{isOver ? 'over budget' : 'left this month'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  total: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
  },
  totalOver: {
    color: colors.clay,
  },
  label: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
});
