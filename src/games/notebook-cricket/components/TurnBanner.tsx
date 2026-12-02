import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { playerNames } from '../engine/rules';
import type { GameState } from '../engine/types';
import { colors, fonts } from '../../../shared/theme';
import { teamColor } from '../engine/cricketTheme';

const TINT: Record<string, string> = {
  [colors.blue]: colors.blueTint,
  [colors.red]: colors.redTint,
  [colors.purple]: colors.purpleTint,
  [colors.muted]: colors.grayTint,
};

export function TurnBanner({ state }: { state: GameState }) {
  const names = playerNames(state.mode);
  const batter = state.batter;
  const humanTurn = state.mode === 'pvp' || batter === 0;
  const team = teamColor(state.mode, batter);
  const active = humanTurn && !state.locked && !state.over && !state.paused;

  let text: string;
  if (state.over) {
    text = 'Innings over';
  } else if (!humanTurn) {
    text = state.mode === 'ai' ? 'Computer is choosing a box…' : `${names[batter]} is batting…`;
  } else if (state.locked) {
    text = state.mode === 'pvp' ? `${names[batter]}, get ready…` : 'Get ready…';
  } else {
    text = state.mode === 'pvp' ? `${names[batter]} — tap any box!` : 'YOUR TURN — tap any box!';
  }

  const tone = state.over ? colors.muted : humanTurn ? team : colors.red;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!active) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  return (
    <View
      style={[
        styles.root,
        {
          borderColor: tone,
          backgroundColor: TINT[tone] ?? colors.grayTint,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.dot,
          {
            backgroundColor: tone,
            opacity: active ? pulse : 1,
          },
        ]}
      />
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={[styles.text, { color: tone }]}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 3,
    marginBottom: 4,
    maxWidth: '94%',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 7,
    marginRight: 7,
  },
  text: {
    fontFamily: fonts.hand,
    fontSize: 14,
    letterSpacing: 0.2,
    flexShrink: 1,
  },
});
