import { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { CrayonDots, CrayonSwipe } from './Crayon';

const HOLD_MS = 2600;

function ArcadeSplashDoodle({ size = 130 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      {/* Notebook page with folded corner */}
      <Path
        d="M36 28 H144 L166 50 V168 H36 Z"
        fill="rgba(253,253,246,0.9)"
        stroke={colors.blue}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path
        d="M144 28 V50 H166"
        stroke={colors.blue}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* 3x3 mini grid */}
      <Rect
        x={58}
        y={64}
        width={84}
        height={84}
        rx={8}
        stroke={colors.red}
        strokeWidth={3.5}
      />
      <Path d="M86 64 V148 M114 64 V148 M58 92 H142 M58 120 H142" stroke={colors.blue} strokeWidth={2.5} />
      {/* Playful marks */}
      <Circle cx={72} cy={78} r={7} stroke={colors.green} strokeWidth={3.5} />
      <Path d="M94 100 L106 112 M106 100 L94 112" stroke={colors.red} strokeWidth={3.5} strokeLinecap="round" />
      <Circle cx={128} cy={134} r={7} stroke={colors.orange} strokeWidth={3.5} />
      {/* Star */}
      <Path
        d="M168 134 L173 145 L185 147 L176 155 L178 167 L168 161 L158 167 L160 155 L151 147 L163 145 Z"
        fill={colors.goldTint}
        stroke={colors.goldInk}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IntroSplash({ onDone }: { onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const fade = useRef(new Animated.Value(1)).current;
  const entrance = useRef(new Animated.Value(0)).current;
  const doodle = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      onDoneRef.current();
    };
    Animated.timing(fade, {
      toValue: 0,
      duration: 260,
      useNativeDriver: true,
    }).start(done);
    // If the tab/app is backgrounded, animations pause; still release the UI.
    setTimeout(done, 340);
  }, [fade]);

  useEffect(() => {
    const entranceAnim = Animated.parallel([
      Animated.spring(entrance, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(doodle, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
    ]);
    entranceAnim.start();

    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 820,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 820,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    bobLoop.start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    pulseLoop.start();

    const timer = setTimeout(finish, HOLD_MS);
    return () => {
      clearTimeout(timer);
      entranceAnim.stop();
      bobLoop.stop();
      pulseLoop.stop();
    };
  }, [bob, doodle, entrance, finish, pulse]);

  const titleSize = Math.min(56, Math.max(38, width * 0.13));
  const doodleSize = Math.min(150, Math.max(96, height * 0.2));

  return (
    <Animated.View style={[styles.root, { opacity: fade }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Welcome to Notebook Arcade. Tap to start."
        onPress={finish}
        style={styles.press}
      >
        <CrayonSwipe
          color={colors.gold}
          opacity={0.24}
          rotate="8deg"
          style={styles.cornerGold}
        />
        <CrayonSwipe
          color={colors.green}
          opacity={0.18}
          rotate="-9deg"
          style={styles.cornerGreen}
        />
        <CrayonSwipe
          color={colors.pink}
          opacity={0.14}
          rotate="5deg"
          style={styles.cornerPink}
        />

        <Animated.View
          style={[
            styles.doodle,
            {
              opacity: doodle,
              transform: [
                {
                  translateY: bob.interpolate({
                    inputRange: [0, 1],
                    outputRange: [5, -7],
                  }),
                },
                {
                  rotate: bob.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['-2.5deg', '2.5deg'],
                  }),
                },
                {
                  scale: doodle.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.7, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <ArcadeSplashDoodle size={doodleSize} />
        </Animated.View>

        <Animated.View
          style={[
            styles.copy,
            {
              opacity: entrance,
              transform: [
                {
                  scale: entrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.88, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.kicker}>CLASSIC GAMES FROM OUR OLD NOTEBOOKS</Text>

          <View style={styles.titleWrap}>
            <CrayonSwipe
              color={colors.gold}
              opacity={0.42}
              rotate="-2deg"
              style={[styles.titleSwipe, { height: titleSize * 0.5, bottom: titleSize * 0.04 }]}
            />
            <CrayonSwipe
              color={colors.green}
              opacity={0.18}
              rotate="1.4deg"
              style={[styles.titleSwipe, { height: titleSize * 0.28, top: titleSize * 0.12 }]}
            />
            <Text
              allowFontScaling={false}
              style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.04 }]}
            >
              <Text style={{ color: colors.blue }}>Notebook</Text>
              {'\n'}
              <Text style={{ color: colors.red }}>Arcade</Text>
            </Text>
          </View>

          <CrayonDots
            palette={[colors.blue, colors.green, colors.gold, colors.orange, colors.purple]}
            size={9}
            style={styles.dots}
          />

          <Text style={styles.tagline}>Back-page classics, sketched and ready to play</Text>

          <Animated.Text
            style={[
              styles.tap,
              {
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.35, 0.9],
                }),
              },
            ]}
          >
            tap to start
          </Animated.Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(253,253,246,0.98)',
    zIndex: 120,
    elevation: 12,
  },
  press: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  cornerGold: {
    position: 'absolute',
    width: 260,
    height: 120,
    top: -30,
    right: -70,
  },
  cornerGreen: {
    position: 'absolute',
    width: 230,
    height: 100,
    bottom: 30,
    left: -80,
  },
  cornerPink: {
    position: 'absolute',
    width: 170,
    height: 80,
    top: '55%',
    right: -50,
  },
  doodle: {
    marginBottom: 2,
  },
  copy: {
    alignItems: 'center',
    marginTop: 4,
  },
  kicker: {
    fontFamily: fonts.hand,
    fontSize: 12,
    letterSpacing: 1.4,
    color: colors.pencil,
    textAlign: 'center',
    marginBottom: 8,
  },
  titleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  titleSwipe: {
    position: 'absolute',
    width: '96%',
    left: '2%',
  },
  title: {
    fontFamily: fonts.hand,
    textAlign: 'center',
    transform: [{ rotate: '-1.5deg' }],
    textShadowColor: 'rgba(212,42,42,0.16)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  dots: {
    marginTop: 12,
  },
  tagline: {
    fontFamily: fonts.hand,
    fontSize: 17,
    lineHeight: 22,
    color: colors.pencil,
    textAlign: 'center',
    maxWidth: 340,
    marginTop: 10,
  },
  tap: {
    fontFamily: fonts.hand,
    fontSize: 15,
    color: colors.red,
    letterSpacing: 1,
    marginTop: 18,
  },
});
