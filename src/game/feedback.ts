import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

function safely(run: () => Promise<void>) {
  if (Platform.OS === 'web') return;
  try {
    void run().catch(() => {
      // Haptics are a bonus; unsupported devices should never break a match.
    });
  } catch {
    // Ignore synchronous native-module errors too.
  }
}

export function hapticLight() {
  safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

export function hapticMedium() {
  safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

export function hapticSuccess() {
  safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

export function hapticError() {
  safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
}

export function hapticWarning() {
  safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
}
