import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { APP_NAME, COMPLIANCE } from '@/constants';

export function LoginScreen() {
  const { colors, radius, spacing } = useTheme();
  const login = useAuthStore((s) => s.login);
  const error = useAuthStore((s) => s.error);
  const status = useAuthStore((s) => s.status);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const inputStyle = {
    backgroundColor: colors.surface,
    color: colors.text,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    minHeight: 48,
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.content}>
          <Text style={[styles.brand, { color: colors.primary }]}>{APP_NAME}</Text>
          <Text style={[styles.tagline, { color: colors.textMuted }]}>
            Live scores · Schedules · Channels
          </Text>

          <TextInput
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={inputStyle}
          />
          <TextInput
            placeholder="Password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={inputStyle}
          />

          {error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}

          <Button
            label="Log in"
            loading={status === 'loading'}
            onPress={() => login(email.trim(), password).catch(() => {})}
          />

          <Text style={[styles.compliance, { color: colors.textMuted }]}>
            {COMPLIANCE.ageGate} By continuing you agree to our Terms & Privacy Policy.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  brand: { fontSize: 40, fontWeight: '900', textAlign: 'center' },
  tagline: { fontSize: 14, textAlign: 'center', marginBottom: 32 },
  error: { marginBottom: 12, fontSize: 13, fontWeight: '600' },
  compliance: { fontSize: 11, textAlign: 'center', marginTop: 24, lineHeight: 16 },
});
