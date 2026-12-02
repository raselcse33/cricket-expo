import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../../shared/theme';
import { valueColor, valueTint } from '../engine/cricketTheme';
import type { CellValue, HistoryEntry } from '../engine/types';

function entryValue(entry: HistoryEntry): CellValue {
  if (entry.kind === 'wicket') return 'W';
  if (entry.kind === 'power') return entry.text === '2X' ? '2X' : 'FH';
  return Number(entry.text) as CellValue;
}

interface Props {
  history: HistoryEntry[];
  size?: number;
  max?: number;
  showLabel?: boolean;
}

export function LastBalls({ history, size = 30, max = 10, showLabel = true }: Props) {
  const entries = history.slice(-max);

  return (
    <View style={styles.root}>
      {showLabel ? <Text style={styles.label}>LAST BALLS</Text> : null}
      <View style={styles.row}>
        {entries.length === 0 ? <Text style={styles.empty}>—</Text> : null}
        {entries.map((entry, index) => {
          const power = entry.kind === 'power';
          const wicket = entry.kind === 'wicket';
          const boundary = entry.kind === 'boundary';
          const value = entryValue(entry);
          const color = valueColor(value);
          const latest = index === entries.length - 1;
          return (
            <View
              key={entry.id}
              style={[
                styles.ball,
                latest ? styles.latest : null,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  borderColor: color,
                  backgroundColor: valueTint(value),
                  borderStyle: power ? 'dashed' : 'solid',
                },
              ]}
            >
              <Text
                style={[
                  styles.text,
                  {
                    color,
                    fontSize: power
                      ? Math.max(8, size * 0.32)
                      : Math.max(10, size * 0.46),
                    fontWeight: boundary || wicket ? '700' : '400',
                  },
                ]}
              >
                {entry.text}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  label: {
    fontFamily: fonts.hand,
    fontSize: 13,
    color: colors.red,
    textDecorationLine: 'underline',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    minHeight: 32,
  },
  ball: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
    marginBottom: 5,
  },
  latest: {
    borderWidth: 2.6,
    transform: [{ scale: 1.08 }],
    marginHorizontal: 2,
  },
  text: {
    fontFamily: fonts.hand,
  },
  empty: {
    fontFamily: fonts.hand,
    fontSize: 18,
    color: colors.muted,
  },
});
