import React from 'react';
import { View, Text } from 'react-native';
import { useCurrentPair } from '@/hooks/useCurrentPair';
import RopeTug from '@/components/RopeTug';
import { useRealtime } from '@/hooks/useRealtime';

export default function HomeScreen() {
  const { pair, me, friend, balances } = useCurrentPair();
  useRealtime();

  const meOwed = balances?.meOwedCents || 0;
  const iOwe = balances?.iOweCents || 0;
  const diff = meOwed - iOwe;

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ paddingTop: 48, paddingHorizontal: 24, paddingBottom: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: '700' }}>Money Tug‑of‑War</Text>
        <Text style={{ color: '#666', marginTop: 4 }}>{pair?.penalty_cents ? `$${(pair.penalty_cents/100).toFixed(2)} penalty per miss` : ''}</Text>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: '600' }}>
          You: ${ (meOwed/100).toFixed(2) }  |  {friend?.display_name || 'Friend'}: ${ (iOwe/100).toFixed(2) }
        </Text>
      </View>

      <RopeTug diff={diff} me={me} friend={friend} />
    </View>
  );
}
