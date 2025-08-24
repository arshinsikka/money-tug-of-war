import React, { useState } from 'react';
import { View, Text, Pressable, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';

export default function PhotoProof({ taskId, onUploaded }: { taskId: string; onUploaded: () => void; }) {
  const [uri, setUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (!res.canceled && res.assets[0]) setUri(res.assets[0].uri);
  };

  const upload = async () => {
    if (!uri) return;
    try {
      setBusy(true);
      const name = `${taskId}-${Date.now()}.jpg`;
      const bytes = await fetch(uri).then(r => r.blob());
      const { error } = await supabase.storage.from('proofs').upload(name, bytes, { contentType: 'image/jpeg', upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('proofs').getPublicUrl(name);
      const { error: e2 } = await supabase.from('tasks').update({ proof_url: data.publicUrl }).eq('id', taskId);
      if (e2) throw e2;
      onUploaded();
    } catch (e: any) {
      Alert.alert('Upload failed', e.message);
    } finally { setBusy(false); }
  };

  return (
    <View>
      {uri ? <Image source={{ uri }} style={{ width: '100%', height: 160, borderRadius: 12, marginBottom: 8 }} /> : (
        <Pressable onPress={pick} style={{ backgroundColor: '#F1F5F9', padding: 12, borderRadius: 10 }}>
          <Text>Pick a photo as proof</Text>
        </Pressable>
      )}
      {uri && (
        <Pressable onPress={upload} disabled={busy} style={{ backgroundColor: '#0EA5E9', padding: 10, borderRadius: 10, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>{busy ? 'Uploading…' : 'Upload Proof'}</Text>
        </Pressable>
      )}
    </View>
  );
}
