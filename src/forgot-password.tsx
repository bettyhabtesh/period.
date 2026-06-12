import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { resetPassword } from '../src/services/auth';
import { isFirebaseConfigured } from '../src/config/firebase';
import { COLORS } from '../src/constants/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email) {
      Alert.alert('Enter email', 'Please enter your email address');
      return;
    }
    setLoading(true);
    try {
      if (isFirebaseConfigured()) {
        await resetPassword(email);
        Alert.alert('Email sent', 'Check your inbox for reset instructions', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Demo mode', 'Password reset requires Firebase configuration');
      }
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#1A0505', '#0D0A1A']} style={styles.root}>
      <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.emoji}>🔑</Text>
        <Text style={styles.title}>Forgot Password?</Text>
        <Text style={styles.subtitle}>We'll send a reset link to your email</Text>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="your@email.com"
          placeholderTextColor="rgba(255,255,255,0.3)"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TouchableOpacity style={[styles.btn, loading && styles.disabled]} onPress={handleReset} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Sending...' : 'Send Reset Link'}</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, gap: 12 },
  back: { marginBottom: 16 },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 14, textAlign: 'center', marginBottom: 16 },
  label: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14,
    padding: 16, color: '#fff', fontSize: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  btn: { backgroundColor: COLORS.red, borderRadius: 30, paddingVertical: 18, alignItems: 'center', marginTop: 16 },
  disabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
