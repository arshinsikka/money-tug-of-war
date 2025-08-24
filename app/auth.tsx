import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onEmailSignIn = async () => {
    try {
      setLoading(true);
      const redirectTo = Linking.createURL('(tabs)');
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
      if (error) throw error;
      Alert.alert('Check your email', 'We sent you a magic link.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const onOAuth = async (provider: 'google' | 'apple') => {
    try {
      setLoading(true);
      const redirectTo = Linking.createURL('(tabs)');
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo } });
      if (error) throw error;
    } catch (e: any) {
      Alert.alert('OAuth Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 28, fontWeight: '700', marginBottom: 16 }}>Money Tug‑of‑War</Text>
      <Text style={{ fontSize: 16, color: '#444', marginBottom: 24 }}>Sign in to start tugging with a friend.</Text>

      <Text style={{ fontWeight: '600', marginBottom: 8 }}>Email</Text>
      <TextInput
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, marginBottom: 12 }}
      />

      <Pressable onPress={onEmailSignIn} disabled={loading} style={{ backgroundColor: '#0EA5E9', padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ color: 'white', fontWeight: '700' }}>{loading ? 'Sending…' : 'Continue with Email'}</Text>
      </Pressable>

      <View style={{ height: 1, backgroundColor: '#eee', marginVertical: 12 }} />

      <Pressable onPress={() => onOAuth('google')} style={{ backgroundColor: '#fff', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ fontWeight: '700' }}>Continue with Google</Text>
      </Pressable>

      {Platform.OS === 'ios' && (
        <Pressable onPress={() => onOAuth('apple')} style={{ backgroundColor: '#000', padding: 14, borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>Sign in with Apple</Text>
        </Pressable>
      )}
    </View>
  );
}
