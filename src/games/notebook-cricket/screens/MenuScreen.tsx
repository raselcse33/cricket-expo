import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { CricketEngine } from '../engine/CricketEngine';
import type { GameState } from '../engine/types';
import { colors, fonts } from '../../../shared/theme';
import { CrayonDots, CrayonSwipe } from '../../../shared/ui/Crayon';
import { Doodle } from '../components/Doodle';
import { SketchButton } from '../../../shared/ui/SketchButton';

interface Props {
  state: GameState;
  engine: CricketEngine;
  onExitToHub: () => void;
}

function Badge({ text, color, wash }: { text: string; color: string; wash: string }) {
  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: wash }]}>
      <Text style={[styles.badgeText, { color }]}>{text}</Text>
    </View>
  );
}

export function MenuScreen({ state, engine, onExitToHub }: Props) {
  const { width, height } = useWindowDimensions();
  const compact = height < 720;
  const showDoodle = width > 560 || height > 600;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob]);

  const titleSize = compact ? 42 : Math.min(54, width * 0.13);

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        <View style={styles.badges}>
          <Badge text="10×10 GRID" color={colors.green} wash={colors.greenTint} />
          <Badge text="2 PLAYERS" color={colors.blue} wash={colors.blueTint} />
          <Badge text="FREE HIT" color={colors.goldInk} wash={colors.goldTint} />
        </View>

        <View style={styles.titleWrap}>
          <CrayonSwipe
            color={colors.gold}
            opacity={0.38}
            rotate="-2deg"
            style={[styles.titleSwipe, { height: titleSize * 0.44 }]}
          />
          <CrayonSwipe
            color={colors.pink}
            opacity={0.16}
            rotate="1.4deg"
            style={[styles.titleSwipeAlt, { height: 18 }]}
          />
          <Text
            style={[
              styles.title,
              { fontSize: titleSize, lineHeight: titleSize * 1.05 },
            ]}
          >
            <Text style={{ color: colors.blue }}>Notebook</Text>
            {'\n'}
            <Text style={{ color: colors.red }}>Grid Cricket</Text>
          </Text>
        </View>

        <CrayonDots
          palette={[colors.blue, colors.green, colors.gold, colors.orange, colors.purple]}
          size={9}
          style={styles.dots}
        />

        <Text style={styles.sub}>
          Remember the cricket we played on the last pages of our school notebook?
        </Text>

        <View style={styles.buttons}>
          <SketchButton label="VS Computer" onPress={() => engine.openGame('ai')} />
          <SketchButton
            label="2-Player Pass & Play"
            tone="red"
            onPress={() => engine.openGame('pvp')}
          />
          <View style={styles.smallRow}>
            <SketchButton
              label="← Arcade"
              size="small"
              onPress={onExitToHub}
            />
            <SketchButton
              label="How to play"
              size="small"
              tone="gold"
              onPress={() => engine.openHowTo()}
            />
            <SketchButton
              label={state.soundOn ? 'Sound: ON' : 'Sound: OFF'}
              size="small"
              tone={state.soundOn ? 'green' : 'gold'}
              onPress={() => engine.toggleSound()}
            />
          </View>
        </View>

        <Text style={styles.hint}>Volume up for cheers, wickets and sixes!</Text>
      </View>

      {showDoodle ? (
        <Animated.View
          style={[
            styles.doodle,
            {
              transform: [
                {
                  translateY: bob.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -8],
                  }),
                },
                {
                  rotate: bob.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['8deg', '5deg'],
                  }),
                },
              ],
            },
          ]}
          pointerEvents="none"
        >
          <Doodle size={compact ? 128 : Math.min(180, width * 0.32)} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 18,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 26,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    borderWidth: 1.6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginHorizontal: 3,
    marginVertical: 2,
  },
  badgeText: {
    fontFamily: fonts.hand,
    fontSize: 12,
    letterSpacing: 0.6,
  },
  titleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  titleSwipe: {
    position: 'absolute',
    width: '90%',
    left: '5%',
    bottom: 4,
  },
  titleSwipeAlt: {
    position: 'absolute',
    width: '84%',
    left: '8%',
    top: 8,
  },
  title: {
    fontFamily: fonts.hand,
    textAlign: 'center',
    transform: [{ rotate: '-2deg' }],
    textShadowColor: 'rgba(212,42,42,0.28)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  dots: {
    marginTop: 12,
  },
  sub: {
    fontFamily: fonts.hand,
    fontSize: 17,
    lineHeight: 22,
    color: colors.pencil,
    textAlign: 'center',
    maxWidth: 460,
    marginTop: 10,
    paddingHorizontal: 12,
  },
  buttons: {
    alignItems: 'center',
    marginTop: 18,
  },
  smallRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  hint: {
    fontFamily: fonts.hand,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  doodle: {
    position: 'absolute',
    right: 6,
    bottom: 4,
    opacity: 0.95,
  },
});
