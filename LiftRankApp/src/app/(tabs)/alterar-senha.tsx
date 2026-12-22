import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/menu-button';
import { PrimaryButton } from '@/components/primary-button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ARCADE_COLORS, Spacing } from '@/constants/theme';
import { changePassword } from '@/db/repo';
import { validatePassword } from '@/db/password';
import { useTheme } from '@/hooks/use-theme';
import { useAuthStore } from '@/store/auth-store';

/**
 * Tela secundária do drawer para trocar a senha da conta logada.
 * Exige a senha atual antes de gravar a nova.
 */
export default function ChangePasswordScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const userId = useAuthStore((s) => s.userId);
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (userId === null) {
      router.replace('/(auth)/login');
    }
  }, [userId]);

  async function handleChange() {
    if (loading) return;
    if (userId === null) {
      router.replace('/(auth)/login');
      return;
    }
    if (!currentPassword || !password || !confirm) {
      setError('Preencha todos os campos.');
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (password !== confirm) {
      setError('As novas senhas não conferem.');
      return;
    }
    if (password === currentPassword) {
      setError('A nova senha precisa ser diferente da atual.');
      return;
    }

    setLoading(true);
    const result = await changePassword(db, userId, currentPassword, password);
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? 'Não foi possível alterar a senha.');
      return;
    }
    setError('');
    setCurrentPassword('');
    setPassword('');
    setConfirm('');
    setSuccess(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  if (userId === null) {
    return <ThemedView style={[styles.flex, { backgroundColor: ARCADE_COLORS.bgApp }]} />;
  }

  return (
    <ThemedView style={[styles.flex, { backgroundColor: ARCADE_COLORS.bgApp }]}>
      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.headerRow}>
            <MenuButton />
            <ThemedText type="subtitle" style={styles.title}>
              Alterar senha
            </ThemedText>
          </View>

          <View style={styles.card}>
            {success ? (
              <>
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Senha alterada
                </ThemedText>
                <ThemedText type="small" style={styles.body}>
                  A nova senha já vale para este aparelho. Use-a no próximo login.
                </ThemedText>
                <PrimaryButton label="VOLTAR PARA O TREINO" onPress={() => router.replace('/')} />
              </>
            ) : (
              <>
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Trocar senha
                </ThemedText>
                <ThemedText type="small" style={styles.body}>
                  Confirme sua senha atual para definir uma nova. O LiftRank é local e não envia
                  e-mails; se esquecer a senha, não há recuperação por e-mail.
                </ThemedText>

                {Boolean(error) && (
                  <ThemedText type="smallBold" style={{ color: theme.danger }}>
                    {error}
                  </ThemedText>
                )}

                <View style={styles.inputGroup}>
                  <ThemedText type="small" style={styles.label}>
                    Senha atual
                  </ThemedText>
                  <TextField
                    placeholder="Digite sua senha atual"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="small" style={styles.label}>
                    Nova senha
                  </ThemedText>
                  <TextField
                    placeholder="Mínimo 8 caracteres"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="small" style={styles.label}>
                    Confirmar nova senha
                  </ThemedText>
                  <TextField
                    placeholder="Repita a nova senha"
                    value={confirm}
                    onChangeText={setConfirm}
                    secureTextEntry
                  />
                </View>

                <PrimaryButton
                  label={loading ? 'ALTERANDO...' : 'SALVAR NOVA SENHA'}
                  onPress={handleChange}
                  disabled={loading}
                />
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    color: ARCADE_COLORS.text,
    fontSize: 28,
    lineHeight: 34,
  },
  card: {
    backgroundColor: ARCADE_COLORS.bgCard,
    borderWidth: 1,
    borderColor: ARCADE_COLORS.border,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  cardTitle: {
    color: ARCADE_COLORS.text,
  },
  body: {
    lineHeight: 21,
    color: ARCADE_COLORS.textSecondary,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    color: '#A89C8F',
  },
});
