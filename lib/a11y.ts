import { AccessibilityInfo } from 'react-native';

/** Speak a status change (success, error) to screen-reader users; a no-op for everyone else. */
export function announce(message: string): void {
  AccessibilityInfo.announceForAccessibility(message);
}
