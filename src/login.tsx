import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../src/store';
import { loginUser } from '../src/services/auth';
import { isFirebaseConfigured } from '../src/config/firebase';
import { getRememberEmail, setRememberEmail } from '../src/services/offline';
import { COLORS } from '../src/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAuth, onboardingComplete, rememberMe, setRememberMe } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getRememberEmail().then((saved) => { if (saved) setEmail(saved); });
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      if (isFirebaseConfigured()) {
        const user = await loginUser(email, password);
        setAuth(user.uid, user.email ?? email);
      } else {
        setAuth('local-user', email);
      }
      if (rememberMe) await setRememberEmail(email);
      router.replace(onboardingComplete ? '/(tabs)' : '/onboarding');
    } catch (e: unknown) {
      Alert.alert('Login failed', e instanceof Error ? e.message : 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = () => {
    setAuth('guest', 'guest@zemzem.app');
    router.replace(onboardingComplete ? '/(tabs)' : '/onboarding');
  };

  return (
    <LinearGradient colors={['#1A0505', '#2D0808', '#0D0A1A']} style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeInDown.duration(500)}>
            <Text style={styles.emoji}>🌙</Text>
            <Text style={styles.title}>Welcome Back,{'\n'}Queen</Text>
            <Text style={styles.subtitle}>Bloody Hell awaits your return</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.form}>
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
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="rgba(255,255,255,0.3)"
              secureTextEntry
            />
            <View style={styles.row}>
              <TouchableOpacity
                style={styles.rememberRow}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxOn]}>
                  {rememberMe && <Text style={styles.check}>✓</Text>}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/forgot-password')}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.disabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginText}>{loading ? 'Entering...' : 'Enter the Kingdom 🩸'}</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.footer}>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.registerText}>
                New here? <Text style={styles.registerLink}>Create account</Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleGuestMode} style={styles.guestBtn}>
              <Text style={styles.guestText}>Continue as Guest</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, gap: 32 },
  emoji: { fontSize: 56, textAlign: 'center', marginBottom: 16 },
  title: { color: '#fff', fontSize: 32, fontWeight: '800', textAlign: 'center', lineHeight: 40 },
  subtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 15, textAlign: 'center', marginTop: 8, fontStyle: 'italic' },
  form: { gap: 12 },
  label: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600', marginBottom: 4 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14,
    padding: 16, color: '#fff', fontSize: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginBottom: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 20, height: 20, borderRadius: 6,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  check: { color: '#fff', fontSize: 12, fontWeight: '700' },
  rememberText: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  forgotText: { color: COLORS.pink, fontSize: 13 },
  loginBtn: {
    backgroundColor: COLORS.red, borderRadius: 30,
    paddingVertical: 18, alignItems: 'center', marginTop: 8,
  },
  disabled: { opacity: 0.6 },
  loginText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  footer: { alignItems: 'center', gap: 16 },
  registerText: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },
  registerLink: { color: COLORS.pink, fontWeight: '700' },
  guestBtn: { paddingVertical: 12 },
  guestText: { color: 'rgba(255,255,255,0.35)', fontSize: 13 },
});
