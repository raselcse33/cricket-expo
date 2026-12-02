import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

/** A semi-transparent highlighter stroke drawn behind a title. */
export function CrayonSwipe({
  color = colors.gold,
  opacity = 0.3,
  rotate = '-2deg',
  style,
}: {
  color?: string;
  opacity?: number;
  rotate?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.swipe,
        { backgroundColor: color, opacity, transform: [{ rotate }] },
        style,
      ]}
    />
  );
}

/** Two uneven strokes, like a pencil line gone over twice. */
export function CrayonUnderline({
  color = colors.gold,
  width = 120,
  height = 7,
  style,
}: {
  color?: string;
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View pointerEvents="none" style={[styles.underline, { width, height }, style]}>
      <View
        style={{
          width,
          height,
          borderRadius: height,
          backgroundColor: color,
          opacity: 0.8,
          transform: [{ rotate: '-1.4deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: width * 0.86,
          height: height * 0.6,
          left: width * 0.1,
          top: height * 0.7,
          borderRadius: height,
          backgroundColor: color,
          opacity: 0.38,
          transform: [{ rotate: '1.2deg' }],
        }}
      />
    </View>
  );
}

/** Three crayon dots used as a small cheerful divider. */
export function CrayonDots({
  palette = [colors.blue, colors.red, colors.gold],
  size = 8,
  style,
}: {
  palette?: string[];
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View pointerEvents="none" style={[styles.dots, style]}>
      {palette.map((color, index) => (
        <View
          key={`${color}-${index}`}
          style={{
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: color,
            marginHorizontal: size * 0.28,
            opacity: 0.9,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  swipe: {
    borderRadius: 10,
  },
  underline: {
    alignItems: 'flex-start',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
