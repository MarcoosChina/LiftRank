import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MascoteAvatar } from '@/components/mascote-avatar';
import { MenuButton } from '@/components/menu-button';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ARCADE_COLORS, Fonts, Spacing } from '@/constants/theme';
import {
  APP_VERSION,
  openFeedback,
  openPrivacyPolicy,
  openTermsOfUse,
  SUPPORT_EMAIL,
} from '@/utils/app-links';

/**
 * Tela secundária do drawer: identidade do app, transparência sobre os dados
 * locais e os canais de suporte. Abre em tela cheia, sem a barra inferior.
 */
export default function SobreScreen() {
  function goBackToWorkout() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  }

  function handlePrivacy() {
    openPrivacyPolicy().catch((error) => {
      if (__DEV__) console.warn('[sobre] falha ao abrir privacidade', error);
    });
  }

  function handleTerms() {
    openTermsOfUse().catch((error) => {
      if (__DEV__) console.warn('[sobre] falha ao abrir termos de uso', error);
    });
  }

  function handleFeedback() {
    openFeedback().catch((error) => {
      if (__DEV__) console.warn('[sobre] nenhum app de e-mail disponível', error);
    });
  }

  return (
    <ThemedView style={[styles.flex, { backgroundColor: ARCADE_COLORS.bgApp }]}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerRow}>
            <MenuButton />
            <ThemedText type="subtitle" style={styles.title}>
              Sobre
            </ThemedText>
          </View>

          <View style={styles.hero}>
            <View style={styles.avatarRing}>
              <MascoteAvatar size={72} />
            </View>
            <ThemedText style={styles.brand}>LIFTRANK</ThemedText>
            <ThemedText type="code" style={styles.version}>
              VERSÃO {APP_VERSION}
            </ThemedText>
            <ThemedText type="small" style={styles.tagline}>
              Seu diário de treino com cara de jogo. Registre séries, acompanhe o volume e suba de
              nível.
            </ThemedText>
          </View>

          <View style={styles.card}>
            <ThemedText style={styles.sectionTitle}>SEUS DADOS</ThemedText>
            <ThemedText type="small" style={styles.body}>
              Tudo o que você registra fica apenas neste aparelho, no banco local do app. O LiftRank
              não envia treinos, conta ou qualquer outro dado para servidores.
            </ThemedText>
            <ThemedText type="small" style={styles.body}>
              Sem anúncios, sem analytics e sem sincronização na nuvem.
            </ThemedText>
          </View>

          <View style={styles.card}>
            <ThemedText style={styles.sectionTitle}>SUPORTE</ThemedText>
            <ThemedText type="small" style={styles.body}>
              Encontrou um problema ou tem uma sugestão? O feedback abre o seu app de e-mail; nada é
              enviado automaticamente.
            </ThemedText>
            <PrimaryButton label="ENVIAR FEEDBACK" tone="primary" onPress={handleFeedback} />
            {/* Sem ação por enquanto: a avaliação só será ligada quando o app for publicado. */}
            <PrimaryButton label="AVALIAR O LIFTRANK" disabled />
            <ThemedText type="code" style={styles.soon}>
              EM BREVE · disponível quando o app for publicado
            </ThemedText>
            <PrimaryButton label="POLÍTICA DE PRIVACIDADE" tone="gold" onPress={handlePrivacy} />
            <PrimaryButton label="TERMOS DE USO" tone="gold" onPress={handleTerms} />
            <ThemedText type="code" style={styles.email}>
              {SUPPORT_EMAIL}
            </ThemedText>
          </View>

          <PrimaryButton label="VOLTAR PARA O TREINO" onPress={goBackToWorkout} />

          <ThemedText type="code" style={styles.footer}>
            FEITO PARA QUEM LEVANTA PESO E GOSTA DE EVOLUIR.
          </ThemedText>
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
  hero: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.three,
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: ARCADE_COLORS.accent,
    backgroundColor: ARCADE_COLORS.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: Fonts.pixel,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 2,
    color: ARCADE_COLORS.text,
    marginTop: Spacing.two,
  },
  version: {
    fontSize: 10,
    letterSpacing: 1,
    color: ARCADE_COLORS.textSecondary,
  },
  tagline: {
    textAlign: 'center',
    lineHeight: 21,
    color: ARCADE_COLORS.textSecondary,
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.two,
  },
  card: {
    backgroundColor: ARCADE_COLORS.bgCard,
    borderWidth: 1,
    borderColor: ARCADE_COLORS.border,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    fontFamily: Fonts.pixel,
    fontSize: 9,
    lineHeight: 16,
    letterSpacing: 1,
    color: ARCADE_COLORS.accent,
  },
  body: {
    lineHeight: 21,
    color: ARCADE_COLORS.textSecondary,
  },
  email: {
    fontSize: 10,
    textAlign: 'center',
    color: ARCADE_COLORS.textSecondary,
    marginTop: Spacing.one,
  },
  soon: {
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    color: ARCADE_COLORS.textSecondary,
  },
  footer: {
    fontSize: 9,
    letterSpacing: 1,
    textAlign: 'center',
    color: ARCADE_COLORS.textSecondary,
    marginTop: Spacing.two,
  },
});
