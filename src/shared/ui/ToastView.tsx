import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

export interface ToastItem {
  id: number;
  text: string;
}

export function ToastView({ toast, bottom = 18 }: { toast: ToastItem | null; bottom?: number }) {
  const [shown, setShown] = useState<ToastItem | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (toast) {
      setShown(toast);
      opacity.setValue(0);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }).start();
      return;
    }
    Animated.timing(opacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setShown(null);
    });
  }, [toast, opacity]);

  if (!shown) return null;

  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom }]}>
      <Animated.View style={[styles.toast, { opacity }]}>
        <Text style={styles.text}>{shown.text}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 60,
  },
  toast: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 2.5,
    borderColor: colors.green,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 5,
    maxWidth: '90%',
  },
  text: {
    fontFamily: fonts.hand,
    fontSize: 19,
    color: colors.green,
    textAlign: 'center',
  },
});
