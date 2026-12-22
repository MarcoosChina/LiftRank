import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { loginUser } from '@/db/repo';
import { useAuthStore } from '@/store/auth-store';
import { useTheme } from '@/hooks/use-theme';
import { Spacing } from '@/constants/theme';
import {
  getLoginRemainingDelayMs,
  getLoginThrottleState,
  recordFailedLoginAttempt,
  resetLoginAttempts,
} from '@/utils/login-throttle';

export default function LoginScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(() => {
    const state = getLoginThrottleState();
    return state.blockedUntil > Date.now() ? state.blockedUntil : 0;
  });
  const [clock, setClock] = useState(() => Date.now());

  useEffect(() => {
    if (cooldownUntil <= 0) return;
    const interval = setInterval(() => {
      const current = Date.now();
      setClock(current);
      if (current >= cooldownUntil) {
        setCooldownUntil(0);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [cooldownUntil]);

  const cooldownSeconds =
    cooldownUntil > 0 ? Math.max(0, Math.ceil((cooldownUntil - clock) / 1000)) : 0;
  const throttled = cooldownSeconds > 0;

  function startCooldown(until: number) {
    setCooldownUntil(until);
    setClock(Date.now());
  }

  async function handleLogin() {
    if (loading) return;
    const remaining = getLoginRemainingDelayMs();
    if (remaining > 0) {
      startCooldown(Date.now() + remaining);
      setError('');
      return;
    }
    if (!email || !password) {
      setError('Preencha todos os campos.');
      return;
    }
    setLoading(true);
    setError('');
    const res = await loginUser(db, email, password);
    if (!res.success || !res.user) {
      const throttle = recordFailedLoginAttempt();
      if (throttle.delayMs > 0) {
        startCooldown(throttle.blockedUntil);
        setError('');
      } else {
        setError(res.error ?? 'E-mail ou senha inválidos.');
      }
      setLoading(false);
      return;
    }
    resetLoginAttempts();
    await useAuthStore.getState().signIn(res.user);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace('/');
  }

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <ThemedText type="title" style={{ fontSize: 36 }}>
                LiftRank
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Acompanhe seus treinos e evolua na academia
              </ThemedText>
            </View>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="subtitle">Entrar</ThemedText>

              {(Boolean(error) || throttled) && (
                <ThemedText type="smallBold" style={{ color: theme.danger }}>
                  {throttled
                    ? `Muitas tentativas. Tente novamente em ${cooldownSeconds}s.`
                    : error}
                </ThemedText>
              )}

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={styles.label}>
                  E-mail
                </ThemedText>
                <TextField
                  placeholder="seu@email.com"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={styles.label}>
                  Senha
                </ThemedText>
                <TextField
                  placeholder="Sua senha"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <Link href="./forgot-password" asChild>
                <Pressable style={styles.forgotLink}>
                  <ThemedText type="small" style={{ color: theme.accent }}>
                    Esqueceu a senha?
                  </ThemedText>
                </Pressable>
              </Link>

              <PrimaryButton
                label={loading ? 'ENTRANDO...' : throttled ? `AGUARDE (${cooldownSeconds}s)` : 'ENTRAR'}
                onPress={handleLogin}
                disabled={loading || throttled}
              />

              <View style={styles.footerRow}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Não tem uma conta?{' '}
                </ThemedText>
                <Link href="./signup" asChild>
                  <Pressable>
                    <ThemedText type="smallBold" style={{ color: theme.accent }}>
                      Cadastre-se
                    </ThemedText>
                  </Pressable>
                </Link>
              </View>
            </ThemedView>

            <Pressable
              style={styles.guestButton}
              onPress={async () => {
                await useAuthStore.getState().enterGuestMode();
                router.replace('/');
              }}>
              <ThemedText type="smallBold" style={{ color: theme.textSecondary, textAlign: 'center' }}>
                Entrar sem conta (Modo Local)
              </ThemedText>
            </Pressable>

            <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: 'center' }}>
              Sua conta fica apenas neste dispositivo. Sem nuvem, sem envio de dados.
            </ThemedText>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    gap: Spacing.four,
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    gap: 4,
  },
  card: {
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    color: '#A89C8F',
  },
  forgotLink: {
    alignSelf: 'flex-end',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
  },
  guestButton: {
    padding: 12,
    alignItems: 'center',
  },
});
