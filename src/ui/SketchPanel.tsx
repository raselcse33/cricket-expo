import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { colors, sketchBorder } from '../theme';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  color?: string;
  dashed?: boolean;
}

export function SketchPanel({
  children,
  style,
  color = colors.blue,
  dashed = false,
}: Props) {
  return (
    <View style={[styles.panel, sketchBorder(color, dashed), style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.panel,
    padding: 10,
  },
});
