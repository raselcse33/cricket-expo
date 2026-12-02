import { memo, useCallback, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../../shared/theme';
import { valueColor, valueTint } from '../engine/cricketTheme';
import type { Cell } from '../engine/types';

/** Faint diagonal crayon bands make the hidden board feel colourful, not empty. */
const HIDDEN_TINTS = [
  'rgba(31,63,191,0.035)',
  'rgba(28,155,87,0.045)',
  'rgba(244,192,32,0.08)',
  'rgba(122,75,214,0.045)',
];

interface CellProps {
  cell: Cell;
  index: number;
  size: number;
  disabled: boolean;
  highlight: boolean;
  onPick: (index: number) => void;
}

const CellView = memo(function CellView({
  cell,
  index,
  size,
  disabled,
  highlight,
  onPick,
}: CellProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const ink = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!cell.open) return;
    scale.setValue(0.4);
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      tension: 150,
      useNativeDriver: true,
    }).start();
    ink.setValue(0);
    Animated.timing(ink, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    burst.setValue(0);
    Animated.timing(burst, {
      toValue: 1,
      duration: 560,
      useNativeDriver: true,
    }).start();
  }, [burst, cell.open, ink, scale]);

  const value = cell.v;
  const power = value === 'FH' || value === '2X';
  const wicket = value === 'W';
  const boundary = value === 4 || value === 6;

  const color = !cell.open ? colors.blue : valueColor(value);
  const fontSize = power
    ? Math.max(9, size * 0.3)
    : boundary
      ? Math.max(12, size * 0.5)
      : Math.max(11, size * 0.47);
  const hiddenTint = HIDDEN_TINTS[(Math.floor(index / 10) + (index % 10)) % HIDDEN_TINTS.length];
  const background = !cell.open
    ? highlight
      ? 'rgba(244,192,32,0.4)'
      : hiddenTint
    : valueTint(value);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        cell.open
          ? `Box ${index + 1}, ${value === 'W' ? 'wicket' : value === 'FH' ? 'free hit' : value === '2X' ? 'double runs' : `${value} runs`}`
          : `Box ${index + 1}, hidden`
      }
      accessibilityHint={cell.open ? undefined : 'Tap to reveal your runs'}
      disabled={disabled || cell.open}
      onPress={() => onPick(index)}
      style={({ pressed }) => [
        styles.cell,
        { width: size, height: size, backgroundColor: background },
        highlight && !cell.open ? styles.aiCell : null,
        pressed && !cell.open ? styles.cellPressed : null,
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {cell.open ? (
          boundary ? (
            <View
              style={[
                styles.ring,
                {
                  borderWidth: Math.max(1.2, size * 0.05),
                  borderColor: color,
                  borderRadius: 999,
                  paddingHorizontal: Math.max(2, size * 0.08),
                },
              ]}
            >
              <Text
                allowFontScaling={false}
                style={[styles.value, { color, fontSize }]}
              >
                {String(value)}
              </Text>
            </View>
          ) : power ? (
            <View
              style={[
                styles.power,
                {
                  borderWidth: Math.max(1, size * 0.035),
                  borderRadius: Math.max(4, size * 0.12),
                  paddingHorizontal: Math.max(1, size * 0.04),
                },
              ]}
            >
              <Text
                allowFontScaling={false}
                style={[styles.value, { color, fontSize }]}
              >
                {String(value)}
              </Text>
            </View>
          ) : (
            <Text
              allowFontScaling={false}
              style={[styles.value, { color, fontSize }]}
            >
              {String(value)}
            </Text>
          )
        ) : null}
      </Animated.View>

      {cell.open && (boundary || wicket) ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.burst,
            {
              width: size * 0.9,
              height: size * 0.9,
              borderRadius: size,
              borderColor: color,
              opacity: burst.interpolate({
                inputRange: [0, 0.15, 1],
                outputRange: [0, 0.72, 0],
              }),
              transform: [
                {
                  scale: burst.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.45, 1.9],
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}

      {cell.open && !power ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.strike,
            {
              height: Math.max(1.4, size * 0.03),
              backgroundColor: value === 0 ? colors.muted : colors.red,
              opacity: ink,
              transform: [
                { rotate: '-38deg' },
                { scaleX: ink },
              ],
            },
          ]}
        />
      ) : null}

      {cell.open ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.blot,
            {
              width: Math.max(4, size * 0.16),
              height: Math.max(4, size * 0.16),
              borderRadius: size,
              marginLeft: -Math.max(2, size * 0.08),
              marginTop: -Math.max(2, size * 0.08),
              backgroundColor: color,
              opacity: ink.interpolate({
                inputRange: [0, 0.35, 1],
                outputRange: [0.85, 0.5, 0],
              }),
              transform: [
                {
                  scale: ink.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 3.2],
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}
    </Pressable>
  );
});

interface GridProps {
  cells: Cell[];
  size: number;
  locked: boolean;
  aiHighlight: number | null;
  onPick: (index: number) => void;
}

export function Grid({ cells, size, locked, aiHighlight, onPick }: GridProps) {
  const cellSize = size / 10;
  const handlePick = useCallback((index: number) => onPick(index), [onPick]);

  return (
    <View style={[styles.grid, { width: size, height: size }]}>
      {cells.map((cell, index) => (
        <CellView
          key={index}
          cell={cell}
          index={index}
          size={cellSize}
          disabled={locked}
          highlight={aiHighlight === index}
          onPick={handlePick}
        />
      ))}

      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {Array.from({ length: 9 }, (_, index) => (
          <View
            key={`v${index}`}
            style={[
              styles.vLine,
              { left: `${(index + 1) * 10}%` },
            ]}
          />
        ))}
        {Array.from({ length: 9 }, (_, index) => (
          <View
            key={`h${index}`}
            style={[
              styles.hLine,
              { top: `${(index + 1) * 10}%` },
            ]}
          />
        ))}
        <View style={styles.gridBorder} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    position: 'relative',
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(253,253,246,0.94)',
    overflow: 'hidden',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cellPressed: {
    backgroundColor: 'rgba(255,235,59,0.45)',
  },
  aiCell: {
    borderWidth: 2,
    borderColor: colors.orange,
    borderRadius: 8,
  },
  burst: {
    position: 'absolute',
    left: '5%',
    top: '5%',
    borderWidth: 2,
  },
  value: {
    fontFamily: fonts.hand,
    includeFontPadding: false,
    textAlign: 'center',
  },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  power: {
    borderStyle: 'dashed',
    borderColor: colors.goldInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strike: {
    position: 'absolute',
    left: '7%',
    right: '7%',
    top: '50%',
    backgroundColor: 'rgba(212,42,42,0.62)',
  },
  blot: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    backgroundColor: colors.blue,
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1.2,
    backgroundColor: 'rgba(31,63,191,0.55)',
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1.2,
    backgroundColor: 'rgba(31,63,191,0.55)',
  },
  gridBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: colors.blue,
  },
});
