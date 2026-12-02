import { type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '../theme';

const LINE_HEIGHT = 38;

/** Cream notebook page with ruled lines and a red margin. */
export function NotebookPaper({ children }: { children: ReactNode }) {
  const { height } = useWindowDimensions();
  const lineCount = Math.ceil(height / LINE_HEIGHT) + 1;

  return (
    <View style={styles.root}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={[styles.wash, styles.washTop]} />
        <View style={[styles.wash, styles.washMiddle]} />
        <View style={[styles.wash, styles.washBottom]} />
        <View style={[styles.wash, styles.washPink]} />
        {Array.from({ length: lineCount }, (_, index) => (
          <View
            key={index}
            style={[styles.rule, { top: 12 + index * LINE_HEIGHT }]}
          />
        ))}
        <View style={styles.margin} />
        <View style={styles.marginSoft} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
    overflow: 'hidden',
  },
  wash: {
    position: 'absolute',
    borderRadius: 48,
  },
  washTop: {
    width: 260,
    height: 130,
    top: 34,
    right: -86,
    backgroundColor: colors.goldTint,
    opacity: 0.7,
    transform: [{ rotate: '12deg' }],
  },
  washMiddle: {
    width: 210,
    height: 90,
    top: '42%',
    left: -82,
    backgroundColor: colors.greenTint,
    opacity: 0.7,
    transform: [{ rotate: '-14deg' }],
  },
  washBottom: {
    width: 300,
    height: 130,
    bottom: 18,
    right: -104,
    backgroundColor: colors.purpleTint,
    opacity: 0.65,
    transform: [{ rotate: '-9deg' }],
  },
  washPink: {
    width: 150,
    height: 74,
    top: '63%',
    right: -58,
    backgroundColor: colors.pinkTint,
    opacity: 0.55,
    transform: [{ rotate: '8deg' }],
  },
  rule: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: colors.rule,
    opacity: 0.9,
  },
  margin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 30,
    width: 2,
    backgroundColor: 'rgba(212,42,42,0.35)',
  },
  marginSoft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 35,
    width: 1,
    backgroundColor: 'rgba(212,42,42,0.18)',
  },
});
