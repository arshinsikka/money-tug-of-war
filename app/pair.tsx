import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, TextInput, Alert } from 'react-native';
import { supabase } from '@/lib/supabase';
import QRCode from 'react-native-qrcode-svg';

export default function PairScreen() {
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const myCode = useMemo(() => Math.random().toString(36).slice(2, 8).toUpperCase(), []);

  const createPair = async () => {
    try {
      setBusy(true);
      const { error } = await supabase.rpc('create_or_get_pair', { join_code: myCode });
      if (error) throw error;
      Alert.alert('Pair ready', 'Share the code or QR with your friend.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally { setBusy(false); }
  };

  const joinPair = async () => {
    try {
      setBusy(true);
      const { error } = await supabase.rpc('join_pair_by_code', { join_code: joinCode.trim().toUpperCase() });
      if (error) throw error;
      Alert.alert('Joined!', 'You are now paired.');
    } catch (e: any) {
      Alert.alert('Join failed', e.message);
    } finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 8 }}>Pair with a Friend</Text>
      <Text style={{ color: '#555', marginBottom: 16 }}>Create a pair and share a code or QR. Or join using your friend's code.</Text>

      <View style={{ padding: 16, borderWidth: 1, borderColor: '#eee', borderRadius: 16, marginBottom: 16, alignItems: 'center' }}>
        <Text style={{ fontWeight: '700', marginBottom: 8 }}>Your Invite Code</Text>
        <Text style={{ fontSize: 28, letterSpacing: 2, marginBottom: 12 }}>{myCode}</Text>
        <QRCode value={JSON.stringify({ type: 'PAIR', code: myCode })} size={160} />
        <Pressable onPress={createPair} disabled={busy} style={{ marginTop: 16, backgroundColor: '#0EA5E9', padding: 12, borderRadius: 10 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>{busy ? 'Working…' : 'Create/Reserve Pair'}</Text>
        </Pressable>
      </View>

      <View style={{ padding: 16, borderWidth: 1, borderColor: '#eee', borderRadius: 16 }}>
        <Text style={{ fontWeight: '700', marginBottom: 8 }}>Join with a Code</Text>
        <TextInput
          placeholder="ABC123"
          autoCapitalize="characters"
          value={joinCode}
          onChangeText={setJoinCode}
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, marginBottom: 12 }}
        />
        <Pressable onPress={joinPair} disabled={busy || !joinCode} style={{ backgroundColor: '#10B981', padding: 12, borderRadius: 10, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Join Pair</Text>
        </Pressable>
      </View>
    </View>
  );
}
