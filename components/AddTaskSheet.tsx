import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, Alert } from 'react-native';
import { parseQuickTask } from '@/lib/nlp';
import { supabase } from '@/lib/supabase';

export default function AddTaskSheet({ visible, onClose, onAdded }: { visible: boolean; onClose: () => void; onAdded: () => void; }) {
  const [raw, setRaw] = useState('');
  const [category, setCategory] = useState<'Work' | 'Study' | 'Fitness' | 'Habit'>('Habit');

  const add = async () => {
    try {
      const parsed = parseQuickTask(raw);
      const { error } = await supabase.rpc('add_task_quick', {
        title: parsed.title,
        due_at: parsed.due_at.toISOString(),
        category: category,
        recurrence: parsed.recurrence,
        pomodoro_minutes: parsed.pomodoro_minutes
      });
      if (error) throw error;
      onAdded();
      onClose();
      setRaw('');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: 'white', padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 8 }}>Add Task</Text>
          <TextInput
            placeholder="e.g. Gym 7pm daily"
            value={raw}
            onChangeText={setRaw}
            style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, marginBottom: 10 }}
          />

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            {(['Work','Study','Fitness','Habit'] as const).map((c) => (
              <Pressable key={c} onPress={() => setCategory(c)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: category===c? '#0EA5E9':'#F1F5F9' }}>
                <Text style={{ color: category===c? 'white':'#334155', fontWeight: '700' }}>{c}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Pressable onPress={onClose} style={{ padding: 12 }}>
              <Text>Cancel</Text>
            </Pressable>
            <Pressable onPress={add} style={{ backgroundColor: '#10B981', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 }}>
              <Text style={{ color: 'white', fontWeight: '700' }}>Add</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
