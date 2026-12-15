import { router, type Href } from 'expo-router';

/**
 * Go back, or land on `fallback` when there is no history (deep link, notification tap,
 * app restored mid-flow). Calling `router.back()` there is a silent no-op or a dev error.
 */
export function goBack(fallback: Href = '/home'): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
