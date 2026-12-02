import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';

interface Props {
  /** Change this (for example a feed id) to fire a fresh burst. 0 means idle. */
  trigger: number;
  colors: string[];
  count?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}

interface Piece {
  left: number;
  drift: number;
  delay: number;
  size: number;
  spin: number;
  color: string;
}

export function Confetti({
  trigger,
  colors,
  count = 24,
  duration = 1100,
  style,
}: Props) {
  const { height } = useWindowDimensions();
  const palette = useRef(colors);
  palette.current = colors;

  const pieces = useMemo<Piece[]>(() => {
    const colorsNow = palette.current;
    return Array.from({ length: count }, (_, index) => ({
      left: Math.random() * 100,
      drift: (Math.random() - 0.5) * 150,
      delay: Math.random() * 180,
      size: 7 + Math.random() * 8,
      spin: 180 + Math.random() * 540,
      color: colorsNow[index % colorsNow.length],
    }));
  }, [count, trigger]);

  const progress = useMemo(
    () => Array.from({ length: count }, () => new Animated.Value(0)),
    [count],
  );

  useEffect(() => {
    if (!trigger) return;
    const animations = pieces.map((piece, index) => {
      const value = progress[index];
      value.setValue(0);
      return Animated.timing(value, {
        toValue: 1,
        duration,
        delay: piece.delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
    });
    animations.forEach((animation) => animation.start());
    return () => {
      animations.forEach((animation) => animation.stop());
    };
  }, [duration, pieces, progress, trigger]);

  if (!trigger) return null;

  return (
    <View pointerEvents="none" testID="confetti" style={[styles.root, style]}>
      {pieces.map((piece, index) => {
        const value = progress[index];
        return (
          <Animated.View
            key={`${trigger}-${index}`}
            style={[
              styles.piece,
              {
                left: `${piece.left}%`,
                width: piece.size,
                height: piece.size * 0.58,
                backgroundColor: piece.color,
                opacity: value.interpolate({
                  inputRange: [0, 0.08, 0.78, 1],
                  outputRange: [0, 1, 1, 0],
                }),
                transform: [
                  {
                    translateY: value.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-24, height * 0.72],
                    }),
                  },
                  {
                    translateX: value.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, piece.drift],
                    }),
                  },
                  {
                    rotate: value.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', `${piece.spin}deg`],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  piece: {
    position: 'absolute',
    top: 0,
    borderRadius: 2,
  },
});
