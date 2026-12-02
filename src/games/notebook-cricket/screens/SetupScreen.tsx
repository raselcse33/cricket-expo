import { StyleSheet, Text, View } from 'react-native';
import type { CricketEngine } from '../engine/CricketEngine';
import type { GameState } from '../engine/types';
import { colors, fonts } from '../../../shared/theme';
import { Chip } from '../../../shared/ui/Chip';
import { CrayonUnderline } from '../../../shared/ui/Crayon';
import { SketchButton } from '../../../shared/ui/SketchButton';

interface Props {
  state: GameState;
  engine: CricketEngine;
}

export function SetupScreen({ state, engine }: Props) {
  return (
    <View style={styles.root}>
      <View style={styles.titleWrap}>
        <Text style={styles.title}>
          {state.mode === 'ai' ? 'VS Computer' : '2-Player Pass & Play'}
        </Text>
        <CrayonUnderline color={colors.gold} width={210} height={7} />
      </View>

      <View style={styles.form}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.blue }]}>Overs</Text>
          <View style={styles.chips}>
            {[2, 5, 10].map((overs) => (
              <Chip
                key={overs}
                title={`${overs} Overs`}
                subtitle={`${overs * 6} balls`}
                tone="blue"
                selected={state.overs === overs}
                onPress={() => engine.chooseOvers(overs)}
              />
            ))}
          </View>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.green }]}>Wickets</Text>
          <View style={styles.chips}>
            {[3, 5].map((wickets) => (
              <Chip
                key={wickets}
                title={`${wickets} Wickets`}
                tone="green"
                selected={state.wickets === wickets}
                onPress={() => engine.chooseWickets(wickets)}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.buttons}>
        <SketchButton label="← Back" size="small" onPress={() => engine.backToMenu()} />
        <SketchButton label="Go to Toss →" tone="green" onPress={() => engine.goToToss()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  titleWrap: {
    alignSelf: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.hand,
    fontSize: 34,
    color: colors.red,
    textAlign: 'center',
    transform: [{ rotate: '-1.5deg' }],
    marginBottom: 4,
  },
  form: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 620,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  label: {
    fontFamily: fonts.hand,
    fontSize: 23,
    color: colors.red,
    width: 90,
  },
  chips: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    minWidth: 220,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
  },
});
