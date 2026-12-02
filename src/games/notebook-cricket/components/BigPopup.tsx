import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../../shared/theme';
import type { FeedState } from '../engine/types';
import { Confetti } from '../../../shared/ui/Confetti';
import { CrayonUnderline } from '../../../shared/ui/Crayon';

const TITLES: Record<FeedState['kind'], string> = {
  four: 'FOUR!',
  six: 'SIX!',
  out: 'OUT!',
  safe: 'SAFE!',
};

const LOOK: Record<
  FeedState['kind'],
  { color: string; size: number; palette: string[]; count: number }
> = {
  four: {
    color: colors.green,
    size: 86,
    palette: [colors.green, colors.gold, colors.blue, colors.white],
    count: 22,
  },
  six: {
    color: colors.orange,
    size: 100,
    palette: [colors.orange, colors.red, colors.gold, colors.pink, colors.white],
    count: 30,
  },
  out: {
    color: colors.red,
    size: 88,
    palette: [colors.red, colors.pencil, colors.white, colors.pink],
    count: 18,
  },
  safe: {
    color: colors.teal,
    size: 66,
    palette: [colors.teal, colors.blue, colors.gold, colors.white],
    count: 14,
  },
};

/** Big handwritten shout in the middle of the page. */
export function BigPopup({ feed }: { feed: FeedState | null }) {
  const [shown, setShown] = useState<FeedState | null>(null);
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!feed) return;
    setShown(feed);
    scale.setValue(0.3);
    opacity.setValue(0);
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1.12,
          friction: 5,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 130,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(650),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1.22,
          duration: 320,
          useNativeDriver: true,
        }),
      ]),
    ]);
    animation.start(({ finished }) => {
      if (finished) setShown((current) => (current?.id === feed.id ? null : current));
    });
    // Background tabs can throttle JS animations; never leave a shout stuck.
    const fallback = setTimeout(() => {
      setShown((current) => (current?.id === feed.id ? null : current));
    }, 1250);
    return () => {
      animation.stop();
      clearTimeout(fallback);
    };
  }, [feed, opacity, scale]);

  if (!shown) return null;
  const kind = shown.kind;
  const look = LOOK[kind];
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.root,
        {
          opacity,
          transform: [{ scale }, { rotate: '-6deg' }],
        },
      ]}
    >
      <Confetti
        key={shown.id}
        trigger={shown.id}
        colors={look.palette}
        count={look.count}
        duration={kind === 'six' ? 1400 : 1050}
      />
      <View style={styles.textWrap}>
        <View style={styles.halo} />
        <Text
          style={[styles.text, { color: look.color, fontSize: look.size }]}
        >
          {TITLES[kind]}
        </Text>
        <CrayonUnderline
          color={look.color}
          width={Math.max(160, look.size * 2.25)}
          height={7}
          style={styles.underline}
        />
      </View>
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
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  textWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    left: -150,
    right: -150,
    top: -18,
    bottom: -14,
    borderRadius: 46,
    backgroundColor: colors.paper,
    opacity: 0.78,
    transform: [{ rotate: '2deg' }],
  },
  text: {
    fontFamily: fonts.hand,
    textShadowColor: colors.white,
    textShadowRadius: 12,
    textShadowOffset: { width: 0, height: 0 },
  },
  underline: {
    marginTop: -4,
  },
});
