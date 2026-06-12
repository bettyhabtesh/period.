import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/store';

export default function Index() {
  const { splashSeen, isAuthenticated, onboardingComplete } = useAuthStore();


  console.log({
    splashSeen,
    isAuthenticated,
    onboardingComplete,
  });

  console.log(useAuthStore.getState());

  if (!splashSeen) return <Redirect href="/splash" />;
  if (!isAuthenticated) return <Redirect href="/login" />;
  if (!onboardingComplete) return <Redirect href="/onboarding" />;
  return <Redirect href="/(tabs)" />;
}
