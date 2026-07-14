import { Alert, Platform } from 'react-native';

/**
 * Cross-platform confirm dialog.
 * - Native: uses Alert.alert with cancel + confirm buttons
 * - Web: uses window.confirm (Alert.alert with multiple buttons doesn't work on web)
 */
export function showConfirm(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void,
  onCancel?: () => void,
): void {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) {
      onConfirm();
    } else {
      onCancel?.();
    }
  } else {
    Alert.alert(title, message, [
      { text: '取消', style: 'cancel', onPress: () => onCancel?.() },
      { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ]);
  }
}

/**
 * Simple alert that works on both platforms (no buttons array).
 * Falls through to native Alert.alert which works fine for simple dialogs on web.
 */
export function showAlert(title: string, message?: string): void {
  Alert.alert(title, message);
}
