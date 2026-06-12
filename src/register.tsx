import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/store';
import { registerUser } from '../src/services/auth';
import { isFirebaseConfigured } from '../src/config/firebase';
import { COLORS } from '../src/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAuth } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password mismatch', 'Passwords do not match');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      if (isFirebaseConfigured()) {
        const user = await registerUser(email, password);
        setAuth(user.uid, user.email ?? email);
        Alert.alert('Verify your email', 'We sent a verification link to your inbox.');
      } else {
        setAuth('local-user', email);
      }
      router.replace('/onboarding');
    } catch (e: unknown) {
      Alert.alert('Registration failed', e instanceof Error ? e.message : 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0D051A', '#2D0D4A', '#0D0A1A']} style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Animated.View entering={FadeInDown.duration(500)}>
            <Text style={styles.emoji}>👑</Text>
            <Text style={styles.title}>Join the{'\n'}Kingdom</Text>
            <Text style={styles.subtitle}>Your cycle adventure begins here</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.form}>
            {[
              { label: 'Name', value: name, set: setName, placeholder: 'Your name', secure: false },
              { label: 'Email', value: email, set: setEmail, placeholder: 'your@email.com', secure: false, keyboard: 'email-address' as const },
              { label: 'Password', value: password, set: setPassword, placeholder: 'Min 6 characters', secure: true },
              { label: 'Confirm Password', value: confirm, set: setConfirm, placeholder: 'Repeat password', secure: true },
            ].map((field) => (
              <View key={field.label}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  value={field.value}
                  onChangeText={field.set}
                  placeholder={field.placeholder}
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  secureTextEntry={field.secure}
                  keyboardType={field.keyboard}
                  autoCapitalize={field.keyboard ? 'none' : 'words'}
                />
              </View>
            ))}
            <TouchableOpacity
              style={[styles.btn, loading && styles.disabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.btnText}>{loading ? 'Creating...' : 'Create Account ✨'}</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, gap: 24 },
  back: { marginBottom: 8 },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
  title: { color: '#fff', fontSize: 30, fontWeight: '800', textAlign: 'center', lineHeight: 38 },
  subtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 14, textAlign: 'center', marginTop: 6 },
  form: { gap: 4 },
  label: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600', marginBottom: 4, marginTop: 8 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14,
    padding: 16, color: '#fff', fontSize: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  btn: { backgroundColor: COLORS.purple, borderRadius: 30, paddingVertical: 18, alignItems: 'center', marginTop: 16 },
  disabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
