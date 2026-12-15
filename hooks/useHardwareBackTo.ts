import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';

/**
 * Android back on a finished flow ("done", "closed", "password updated") goes to `href` instead of
 * reopening a step that no longer applies. (iOS swipe-back is disabled per screen.)
 */
export function useHardwareBackTo(href: Href): void {
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        router.dismissTo(href);
        return true;
      });
      return () => subscription.remove();
    }, [href]),
  );
}
