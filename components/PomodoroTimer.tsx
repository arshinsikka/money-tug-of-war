import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function PomodoroTimer({ minutes = 25, onComplete }: { minutes?: number; onComplete?: () => void; }) {
  const [secs, setSecs] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const ref = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => setSecs((s) => s - 1), 1000);
    }
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]);

  useEffect(() => {
    if (secs === 0) {
      setRunning(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onComplete?.();
    }
  }, [secs]);

  const mm = Math.floor(secs / 60).toString().padStart(2, '0');
  const ss = (secs % 60).toString().padStart(2, '0');

  return (
    <View style={{ padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 12, alignItems: 'center' }}>
      <Text style={{ fontSize: 28, fontWeight: '800', marginBottom: 8 }}>{mm}:{ss}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable onPress={() => setRunning((r) => !r)} style={{ backgroundColor: '#0EA5E9', padding: 10, borderRadius: 10 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>{running ? 'Pause' : 'Start'}</Text>
        </Pressable>
        <Pressable onPress={() => { setSecs(minutes*60); setRunning(false); }} style={{ backgroundColor: '#F97316', padding: 10, borderRadius: 10 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Reset</Text>
        </Pressable>
      </View>
    </View>
  );
}
