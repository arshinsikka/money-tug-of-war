import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { useSession } from '@/state/SessionProvider';
import { useCurrentPair } from '@/hooks/useCurrentPair';

export default function TabsLayout() {
  const { user } = useSession();
  const router = useRouter();
  const { pair, loading } = useCurrentPair();

  React.useEffect(() => {
    if (!user) router.replace('/auth');
  }, [user]);

  React.useEffect(() => {
    if (!loading && !pair) router.replace('/pair');
  }, [loading, pair]);

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
    </Tabs>
  );
}
