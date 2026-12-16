import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { openSupport, SUPPORT_EMAIL } from '@/utils/app-links';

/**
 * O LiftRank é local e não envia e-mails, então não existe recuperação de
 * senha por e-mail. A tela explica isso com honestidade, indica o caminho
 * autenticado (Alterar senha) e oferece suporte.
 */
export default function ForgotPasswordScreen() {
  const theme = useTheme();

  function handleSupport() {
    openSupport().catch((error) => {
      if (__DEV__) console.warn('[forgot-password] nenhum app de e-mail disponível', error);
    });
  }

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ThemedText type="title" style={{ fontSize: 36 }}>
              LiftRank
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Recuperação de acesso
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="subtitle">Esqueceu a senha?</ThemedText>

            <ThemedText type="small" style={{ color: theme.textSecondary, lineHeight: 21 }}>
              O LiftRank funciona só neste aparelho e não envia e-mails nem códigos. Por isso
              <ThemedText type="smallBold" style={{ color: theme.text }}>
                {' '}
                não é possível recuperar a senha por e-mail
              </ThemedText>
              .
            </ThemedText>

            <ThemedText type="small" style={{ color: theme.textSecondary, lineHeight: 21 }}>
              Se você ainda está logado, troque a senha pelo menu do app em{' '}
              <ThemedText type="smallBold" style={{ color: theme.accent }}>
                Alterar senha
              </ThemedText>
              , informando a senha atual.
            </ThemedText>

            <ThemedText type="small" style={{ color: theme.textSecondary, lineHeight: 21 }}>
              Se esqueceu e não consegue entrar, fale com o suporte. Como os dados são apenas
              locais, a única forma de recomeçar no aparelho é limpar os dados do LiftRank nas
              configurações do Android ou desinstalar e instalar de novo — isso apaga todas as
              contas e todos os treinos deste aparelho.
            </ThemedText>

            <PrimaryButton label="FALAR COM O SUPORTE" tone="primary" onPress={handleSupport} />

            <ThemedText type="code" style={styles.email}>
              {SUPPORT_EMAIL}
            </ThemedText>

            <PrimaryButton label="VOLTAR AO LOGIN" onPress={() => router.replace('./login')} />
          </ThemedView>
        </ScrollView>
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
  email: {
    fontSize: 10,
    textAlign: 'center',
    color: '#A89C8F',
  },
});
