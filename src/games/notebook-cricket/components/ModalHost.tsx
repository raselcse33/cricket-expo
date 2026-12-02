import { Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, fonts } from '../../../shared/theme';
import type { CricketEngine } from '../engine/CricketEngine';
import type { GameState } from '../engine/types';
import { oversText, playerNames, totalBalls } from '../engine/rules';
import { CrayonUnderline } from '../../../shared/ui/Crayon';
import { SketchButton } from '../../../shared/ui/SketchButton';
import { SketchPanel } from '../../../shared/ui/SketchPanel';

const BULLET_COLORS = [colors.red, colors.blue, colors.green, colors.orange, colors.purple];

function ModalHeading({ children, color = colors.red }: { children: string; color?: string }) {
  return (
    <View style={styles.headingWrap}>
      <Text style={[styles.heading, { color }]}>{children}</Text>
      <CrayonUnderline color={color} width={128} height={5} />
    </View>
  );
}

interface Props {
  state: GameState;
  engine: CricketEngine;
}

export function ModalHost({ state, engine }: Props) {
  const { width } = useWindowDimensions();
  const modal = state.modal;
  const names = playerNames(state.mode);

  if (!modal) return null;

  const batter = state.batter;
  const other = (1 - batter) as 0 | 1;
  const target = state.target ?? 0;

  const handleRequestClose = () => {
    if (modal.kind === 'quit') engine.cancelQuit();
    else if (modal.kind === 'howto') engine.closeModal();
  };

  const renderBody = () => {
    switch (modal.kind) {
      case 'howto':
        return (
          <>
            <ModalHeading color={colors.goldInk}>How to play</ModalHeading>
            <View style={styles.rules}>
              {[
                'The 10×10 grid hides 0, 1, 2, 3, 4, 6 and W (wicket).',
                'Tap a box: its number is revealed and added to your score. Every tap = 1 ball.',
                'W = out. FH = Free Hit (next ball can’t get you out). 2X = next ball’s runs are doubled.',
                'Power-up boxes don’t use up a ball!',
                'Score more than your rival in the balls and wickets you have to win.',
              ].map((line, index) => (
                <View style={styles.ruleRow} key={index}>
                  <Text
                    style={[
                      styles.bullet,
                      { color: BULLET_COLORS[index % BULLET_COLORS.length] },
                    ]}
                  >
                    •
                  </Text>
                  <Text style={styles.ruleText}>{line}</Text>
                </View>
              ))}
            </View>
          </>
        );
      case 'batFirst':
        return (
          <Text style={styles.body}>
            <Text style={styles.bold}>{names[state.batFirst]}</Text> will bat first.
            {'\n'}
            {names[1 - state.batFirst]} is bowling.
          </Text>
        );
      case 'inningsBreak':
        return (
          <>
            <ModalHeading color={colors.green}>Innings break!</ModalHeading>
            <Text style={styles.body}>
              {names[batter]} scored{' '}
              <Text style={styles.bold}>
                {state.scores[batter]}/{state.wicketsOut[batter]}
              </Text>{' '}
              ({oversText(state.ballsFaced[batter])} ov).{'\n'}
              {names[other]} {names[other] === 'You' ? 'need' : 'needs'}{' '}
              <Text style={styles.bold}>{target}</Text> from {totalBalls(state.overs)} balls.
              {state.mode === 'pvp' ? `\nPass the device to ${names[other]}.` : ''}
            </Text>
          </>
        );
      case 'bonusWicket':
        return (
          <>
            <ModalHeading>ALL OUT!</ModalHeading>
            <Text style={styles.body}>
              That’s your last wicket.{'\n'}Use your one-time bonus wicket and keep batting?
            </Text>
          </>
        );
      case 'quit':
        return (
          <>
            <ModalHeading>Leave this match?</ModalHeading>
            <Text style={styles.body}>Your current match will be lost.</Text>
          </>
        );
      default:
        return null;
    }
  };

  const renderButtons = () => {
    switch (modal.kind) {
      case 'howto':
        return <SketchButton label="Got it!" tone="green" onPress={() => engine.closeModal()} />;
      case 'batFirst':
        return (
          <SketchButton label="Ready!" tone="green" onPress={() => engine.startFirstInnings()} />
        );
      case 'inningsBreak':
        return (
          <SketchButton
            label="2nd Innings →"
            tone="green"
            onPress={() => engine.startSecondInnings()}
          />
        );
      case 'bonusWicket':
        return (
          <>
            <SketchButton
              label="Use Bonus"
              tone="gold"
              onPress={() => engine.acceptBonusWicket()}
            />
            <SketchButton label="No thanks" onPress={() => engine.declineBonusWicket()} />
          </>
        );
      case 'quit':
        return (
          <>
            <SketchButton label="Keep playing" tone="green" onPress={() => engine.cancelQuit()} />
            <SketchButton label="Quit" tone="red" onPress={() => engine.confirmQuit()} />
          </>
        );
      default:
        return null;
    }
  };

  const boxColor =
    modal.kind === 'inningsBreak'
      ? colors.green
      : modal.kind === 'howto'
        ? colors.goldInk
        : modal.kind === 'batFirst'
          ? colors.blue
          : colors.red;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <View style={styles.overlay}>
        <SketchPanel
          color={boxColor}
          style={[styles.box, { maxWidth: Math.min(width - 32, 560) }]}
        >
          {renderBody()}
          <View style={styles.buttons}>{renderButtons()}</View>
        </SketchPanel>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  box: {
    width: '100%',
    backgroundColor: '#fffef5',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headingWrap: {
    alignSelf: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  heading: {
    fontFamily: fonts.hand,
    fontSize: 26,
    color: colors.red,
    textAlign: 'center',
    marginBottom: 2,
  },
  body: {
    fontFamily: fonts.hand,
    fontSize: 19,
    lineHeight: 26,
    color: colors.blue,
    textAlign: 'center',
  },
  bold: {
    color: colors.red,
    fontWeight: '700',
  },
  rules: {
    marginTop: 4,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bullet: {
    fontFamily: fonts.hand,
    fontSize: 17,
    color: colors.red,
    marginRight: 6,
    lineHeight: 22,
  },
  ruleText: {
    flex: 1,
    fontFamily: fonts.hand,
    fontSize: 16,
    lineHeight: 21,
    color: colors.blue,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 10,
  },
});
