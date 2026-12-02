import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { CricketEngine } from '../engine/CricketEngine';
import type { GameState, PlayerIndex } from '../engine/types';
import { oversText, playerNames } from '../engine/rules';
import { colors, fonts } from '../../../shared/theme';
import { teamColor, teamTint } from '../engine/cricketTheme';
import { Confetti } from '../../../shared/ui/Confetti';
import { CrayonDots, CrayonSwipe } from '../../../shared/ui/Crayon';
import { SketchButton } from '../../../shared/ui/SketchButton';

interface Props {
  state: GameState;
  engine: CricketEngine;
}

export function ResultScreen({ state, engine }: Props) {
  const { width } = useWindowDimensions();
  const names = playerNames(state.mode);
  const result = state.result;
  const first = state.batFirst;
  const second = (1 - first) as PlayerIndex;
  const rows: PlayerIndex[] = [first, second];
  const winner = result?.winner ?? -1;
  const outcome: 'win' | 'lose' | 'tie' =
    winner === -1 ? 'tie' : state.mode === 'pvp' || winner === 0 ? 'win' : 'lose';
  const tone =
    outcome === 'win' ? colors.green : outcome === 'lose' ? colors.red : colors.purple;
  const confettiColors =
    outcome === 'win'
      ? [colors.green, colors.gold, colors.blue, colors.orange, colors.white]
      : [colors.purple, colors.gold, colors.blue, colors.pink];

  return (
    <View style={styles.root}>
      {outcome !== 'lose' ? (
        <Confetti
          trigger={1}
          colors={confettiColors}
          count={outcome === 'win' ? 34 : 20}
          duration={1900}
        />
      ) : null}

      <View style={styles.titleWrap}>
        <CrayonSwipe
          color={colors.gold}
          opacity={0.42}
          rotate="-2deg"
          style={[styles.titleSwipe, { height: Math.min(52, width * 0.13) * 0.55 }]}
        />
        <CrayonSwipe
          color={tone}
          opacity={0.16}
          rotate="1.6deg"
          style={styles.titleSwipeAlt}
        />
        <Text style={[styles.title, { fontSize: Math.min(52, width * 0.13), color: tone }]}>
          {result?.title ?? 'MATCH OVER'}
        </Text>
      </View>

      <CrayonDots
        palette={[tone, colors.gold, colors.blue]}
        size={9}
        style={styles.dots}
      />
      <Text style={styles.detail}>{result?.detail ?? ''}</Text>

      <View style={styles.scoreBox}>
        {rows.map((player) => {
          const color = teamColor(state.mode, player);
          return (
            <View
              key={player}
              style={[
                styles.scoreRow,
                { borderColor: color, backgroundColor: teamTint(state.mode, player) },
              ]}
            >
              <Text style={[styles.scoreName, { color }]}>{names[player]}</Text>
              <Text style={[styles.scoreValue, { color }]}>
                {state.scores[player]}/{state.wicketsOut[player]}
              </Text>
              <Text style={styles.small}>
                ({oversText(state.ballsFaced[player])} ov)
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.buttons}>
        <SketchButton label="Play Again" tone="green" onPress={() => engine.playAgain()} />
        <SketchButton label="Main Menu" onPress={() => engine.showMenu()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  titleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  titleSwipe: {
    position: 'absolute',
    width: '92%',
    left: '4%',
    bottom: 2,
  },
  titleSwipeAlt: {
    position: 'absolute',
    width: '78%',
    height: 16,
    left: '11%',
    top: 4,
  },
  title: {
    fontFamily: fonts.hand,
    textAlign: 'center',
    transform: [{ rotate: '-2deg' }],
    textShadowColor: 'rgba(31,63,191,0.16)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  dots: {
    marginTop: 10,
  },
  detail: {
    fontFamily: fonts.hand,
    fontSize: 22,
    color: colors.blue,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 14,
  },
  scoreBox: {
    alignItems: 'stretch',
    width: '100%',
    maxWidth: 380,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    borderWidth: 1.6,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginVertical: 4,
  },
  scoreName: {
    fontFamily: fonts.hand,
    fontSize: 18,
    flex: 1,
    marginRight: 6,
  },
  scoreValue: {
    fontFamily: fonts.hand,
    fontSize: 22,
    fontWeight: '700',
    marginRight: 6,
  },
  small: {
    fontFamily: fonts.hand,
    fontSize: 15,
    color: colors.pencil,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
});
