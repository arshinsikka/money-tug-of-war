import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { useCurrentPair } from '@/hooks/useCurrentPair';
import { Svg, Path, Circle } from 'react-native-svg';
import { supabase } from '@/lib/supabase';
import TugConfetti from '@/components/TugConfetti';

export default function HistoryScreen() {
  const { events, categories, balances, friend, refresh } = useCurrentPair();
  const [showConfetti, setShowConfetti] = useState(false);

  const last7 = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });

    let acc = 0; // cents advantage to me over time
    const points = days.map((d) => {
      const e = events.filter((ev) => new Date(ev.created_at).toDateString() === d.toDateString());
      for (const ev of e) {
        acc += ev.net_to_me_cents;
      }
      return { x: d, y: acc };
    });
    return points;
  }, [events]);

  const settleUp = async () => {
    try {
      const net = balances.meOwedCents - balances.iOweCents;
      if (net === 0) { Alert.alert('Already Settled', 'No one owes anything right now.'); return; }
      const { error } = await supabase.rpc('settle_pair');
      if (error) throw error;
      setShowConfetti(true);
      refresh();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const width = 320, height = 120, pad = 10;
  const maxY = Math.max(100, ...last7.map((p) => Math.abs(p.y)));
  const scaleX = (i: number) => pad + (i * (width - 2*pad)) / 6;
  const scaleY = (y: number) => height/2 - (y / maxY) * (height/2 - pad);
  let d = '';
  last7.forEach((p, i) => { d += (i===0? 'M':'L') + `${scaleX(i)},${scaleY(p.y)} `; });

  const winner = balances.meOwedCents > balances.iOweCents ? 'You' : (balances.meOwedCents === balances.iOweCents ? 'Tie' : (friend?.display_name || 'Friend'));

  return (
    <View style={{ flex: 1, backgroundColor: '#fff', padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 8 }}>Weekly Recap</Text>

      <Text style={{ color: '#666', marginBottom: 8 }}>Balance swings over the last 7 days</Text>
      <Svg width={width} height={height}>
        <Path d={d} stroke="#0EA5E9" strokeWidth={3} fill="none" />
        {last7.map((p, i) => (
          <Circle key={i} cx={scaleX(i)} cy={scaleY(p.y)} r={3} fill="#0EA5E9" />
        ))}
      </Svg>

      <View style={{ height: 12 }} />
      <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 8 }}>Category Breakdown</Text>
      {categories.map((c) => (
        <View key={c.category} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text>{c.category}</Text>
          <Text>
            You saved ${(c.saves_cents/100).toFixed(2)} · Lost ${(c.losses_cents/100).toFixed(2)}
          </Text>
        </View>
      ))}

      <View style={{ height: 16 }} />
      <Pressable onPress={settleUp} style={{ backgroundColor: '#22C55E', padding: 14, borderRadius: 12, alignItems: 'center' }}>
        <Text style={{ color: 'white', fontWeight: '700' }}>Settle Up & Reset for Next Week</Text>
      </Pressable>

      {winner !== 'Tie' && (
        <View style={{ marginTop: 16 }}>
          <Text style={{ fontWeight: '700' }}>Winner: {winner} 🎉</Text>
          <TugConfetti visible={showConfetti} onDone={() => setShowConfetti(false)} />
        </View>
      )}
    </View>
  );
}
