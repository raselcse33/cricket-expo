import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { CricketEngine } from '../engine/CricketEngine';
import type { GameState } from '../engine/types';
import { playerNames } from '../engine/rules';
import { colors, fonts } from '../../../shared/theme';
import { teamColor } from '../engine/cricketTheme';
import { CrayonDots } from '../../../shared/ui/Crayon';
import { SketchButton } from '../../../shared/ui/SketchButton';

interface Props {
  state: GameState;
  engine: CricketEngine;
}

function Coin({
  label,
  spinning = false,
  size = 96,
}: {
  label: string;
  spinning?: boolean;
  size?: number;
}) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!spinning) {
      value.stopAnimation();
      value.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(value, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [spinning, value]);

  const rotateY = value.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.coin,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [{ perspective: 700 }, { rotateY }],
        },
      ]}
    >
      <Text style={[styles.coinText, { fontSize: size * 0.46 }]}>{label}</Text>
    </Animated.View>
  );
}

export function TossScreen({ state, engine }: Props) {
  const { height } = useWindowDimensions();
  const names = playerNames(state.mode);
  const coinSize = Math.min(96, height * 0.16);

  const winner = state.tossWinner;
  const winnerName = winner === null ? '' : names[winner];
  const resultLabel = state.tossResult === 'H' ? 'Heads' : 'Tails';
  const aiChoosing = state.mode === 'ai' && winner === 1;

  return (
    <View style={styles.root}>
      {state.tossStage === 'call' ? (
        <>
          <Text style={[styles.heading, { color: teamColor(state.mode, 0) }]}>
            {names[0]}, call the toss!
          </Text>
          <Text style={styles.sub}>Heads or Tails?</Text>
          <CrayonDots
            palette={[colors.blue, colors.gold, colors.red]}
            size={8}
            style={styles.dots}
          />
          <View style={styles.row}>
            <SketchButton label="Heads" tone="green" onPress={() => engine.callToss('H')} />
            <SketchButton label="Tails" tone="red" onPress={() => engine.callToss('T')} />
          </View>
        </>
      ) : null}

      {state.tossStage === 'flip' ? (
        <>
          <Coin label="?" spinning size={coinSize} />
          <Text style={styles.heading}>Flipping the coin…</Text>
        </>
      ) : null}

      {state.tossStage === 'choice' ? (
        <>
          <Coin label={state.tossResult ?? '?'} size={coinSize} />
          <Text style={styles.heading}>
            It’s {resultLabel}!{' '}
            <Text
              style={{
                color: winner === null ? colors.blue : teamColor(state.mode, winner),
              }}
            >
              {winnerName}
            </Text>{' '}
            won the toss.
          </Text>
          {aiChoosing ? (
            <>
              <Text style={styles.sub}>
                Computer chose to {state.aiChoice === 'bat' ? 'bat' : 'bowl'} first.
              </Text>
              <SketchButton
                label="Start Match"
                tone="green"
                onPress={() => engine.startFromToss()}
              />
            </>
          ) : (
            <>
              <Text style={styles.sub}>{winnerName}, what do you choose?</Text>
              <View style={styles.row}>
                <SketchButton
                  label="Bat first"
                  tone="green"
                  onPress={() => engine.startFromToss('bat')}
                />
                <SketchButton
                  label="Bowl first"
                  tone="blue"
                  onPress={() => engine.startFromToss('bowl')}
                />
              </View>
            </>
          )}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  heading: {
    fontFamily: fonts.hand,
    fontSize: 27,
    color: colors.blue,
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 620,
  },
  sub: {
    fontFamily: fonts.hand,
    fontSize: 19,
    color: colors.pencil,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  dots: {
    marginTop: 2,
    marginBottom: 6,
  },
  coin: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.goldTint,
    borderWidth: 2.5,
    borderColor: colors.goldInk,
    marginBottom: 6,
  },
  coinText: {
    fontFamily: fonts.hand,
    color: colors.goldInk,
  },
});
