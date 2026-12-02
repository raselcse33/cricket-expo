import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sketchBorder } from '../theme';

type ChipTone = 'blue' | 'red' | 'green' | 'gold';

interface Props {
  title: string;
  subtitle?: string;
  selected: boolean;
  tone?: ChipTone;
  onPress: () => void;
}

const TONE: Record<ChipTone, { ink: string; wash: string }> = {
  blue: { ink: colors.blue, wash: colors.blueTint },
  red: { ink: colors.red, wash: colors.redTint },
  green: { ink: colors.green, wash: colors.greenTint },
  gold: { ink: colors.goldInk, wash: colors.goldTint },
};

export function Chip({ title, subtitle, selected, tone = 'red', onPress }: Props) {
  const palette = TONE[tone];
  const color = selected ? palette.ink : colors.blue;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        sketchBorder(color),
        selected
          ? [styles.selected, { backgroundColor: palette.wash }]
          : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <Text style={[styles.title, { color }]}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </Pressable>
  );
}

export function FxChip({ label, on }: { label: string; on: boolean }) {
  return (
    <View
      style={[
        styles.fx,
        {
          borderColor: on ? colors.goldInk : colors.muted,
          borderStyle: on ? 'solid' : 'dashed',
          backgroundColor: on ? colors.goldTint : 'transparent',
        },
      ]}
    >
      <Text
        style={[
          styles.fxText,
          { color: on ? colors.goldInk : colors.muted, fontWeight: on ? '700' : '400' },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: 'rgba(255,255,255,0.66)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    margin: 4,
    minWidth: 82,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: {
    transform: [{ rotate: '-1.5deg' }],
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  title: {
    fontFamily: fonts.hand,
    fontSize: 18,
  },
  subtitle: {
    fontFamily: fonts.hand,
    fontSize: 12,
    color: colors.pencil,
  },
  fx: {
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    margin: 3,
    minWidth: 78,
    alignItems: 'center',
  },
  fxText: {
    fontFamily: fonts.hand,
    fontSize: 14,
  },
});
