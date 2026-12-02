import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, sketchBorder } from '../theme';

type Tone = 'blue' | 'red' | 'green' | 'gold';

interface Props {
  label: string;
  onPress: () => void;
  tone?: Tone;
  size?: 'normal' | 'small';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TONE: Record<Tone, { ink: string; wash: string }> = {
  blue: { ink: colors.blue, wash: colors.blueTint },
  red: { ink: colors.red, wash: colors.redTint },
  green: { ink: colors.green, wash: colors.greenTint },
  gold: { ink: colors.goldInk, wash: colors.goldTint },
};

export function SketchButton({
  label,
  onPress,
  tone = 'blue',
  size = 'normal',
  disabled = false,
  style,
}: Props) {
  const { ink: color, wash } = TONE[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        sketchBorder(color),
        { backgroundColor: wash },
        size === 'small' ? styles.small : styles.normal,
        disabled ? styles.disabled : null,
        pressed && !disabled ? styles.pressed : null,
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          { color, fontSize: size === 'small' ? 16 : 21 },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  normal: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    margin: 4,
    minWidth: 160,
    minHeight: 44,
  },
  small: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    margin: 3,
    minWidth: 84,
    minHeight: 36,
  },
  label: {
    fontFamily: fonts.hand,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.38,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
    backgroundColor: 'rgba(255,235,59,0.35)',
  },
});
