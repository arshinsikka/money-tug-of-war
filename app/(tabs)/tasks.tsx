import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, Alert } from 'react-native';
import { useCurrentPair } from '@/hooks/useCurrentPair';
import { supabase } from '@/lib/supabase';
import AddTaskSheet from '@/components/AddTaskSheet';
import PhotoProof from '@/components/PhotoProof';
import PomodoroTimer from '@/components/PomodoroTimer';
import { format } from 'date-fns';

export default function TasksScreen() {
  const { tasks, refresh } = useCurrentPair();
  const [showAdd, setShowAdd] = useState(false);
  const [proofFor, setProofFor] = useState<string | null>(null);
  const [timerFor, setTimerFor] = useState<string | null>(null);

  const complete = async (taskId: string) => {
    try {
      const { error } = await supabase.rpc('complete_task', { task_id: taskId });
      if (error) throw error;
      refresh();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={{ padding: 14, borderWidth: 1, borderColor: '#eee', borderRadius: 14, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, fontWeight: '700' }}>{item.title}</Text>
        <Text style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#F1F5F9', color: '#334155' }}>{item.category}</Text>
      </View>
      <Text style={{ color: '#666', marginTop: 6 }}>Due: {format(new Date(item.due_at), 'EEE p')}</Text>

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <Pressable onPress={() => complete(item.id)} style={{ backgroundColor: '#10B981', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Mark Done ✅</Text>
        </Pressable>
        <Pressable onPress={() => setTimerFor(item.id)} style={{ backgroundColor: '#0EA5E9', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Pomodoro ⏱️</Text>
        </Pressable>
        <Pressable onPress={() => setProofFor(item.id)} style={{ backgroundColor: '#F59E0B', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Add Photo 📷</Text>
        </Pressable>
      </View>

      {timerFor === item.id && (
        <View style={{ marginTop: 12 }}>
          <PomodoroTimer minutes={item.pomodoro_minutes || 25} onComplete={() => complete(item.id)} />
        </View>
      )}

      {proofFor === item.id && (
        <View style={{ marginTop: 12 }}>
          <PhotoProof taskId={item.id} onUploaded={() => setProofFor(null)} />
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: '#fff' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: '700' }}>Tasks</Text>
        <Pressable onPress={() => setShowAdd(true)} style={{ backgroundColor: '#0EA5E9', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Add Task ➕</Text>
        </Pressable>
      </View>

      <FlatList data={tasks} keyExtractor={(it) => it.id} renderItem={renderItem} contentContainerStyle={{ paddingBottom: 32 }} />

      <AddTaskSheet visible={showAdd} onClose={() => setShowAdd(false)} onAdded={refresh} />
    </View>
  );
}
