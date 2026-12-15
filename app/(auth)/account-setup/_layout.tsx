import { Stack } from 'expo-router';

export default function AccountSetupLayout() {
  // No swipe-back into verification once the code has been accepted.
  return <Stack screenOptions={{ headerShown: false, gestureEnabled: false }} />;
}
