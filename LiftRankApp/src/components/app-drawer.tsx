import { useRouter } from 'expo-router';
import { useDrawerStatus, type DrawerContentComponentProps } from 'expo-router/drawer';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { MascoteAvatar } from '@/components/mascote-avatar';
import { computeLevel } from '@/components/player-hud';
import { ThemedText } from '@/components/themed-text';
import { ARCADE_COLORS, Fonts, Spacing } from '@/constants/theme';
import { getStats } from '@/db/repo';
import { formatNumber } from '@/hooks/use-query';
import { useAuthStore } from '@/store/auth-store';
import { APP_VERSION, openFeedback, openPrivacyPolicy } from '@/utils/app-links';

function DrawerRow({
  label,
  hint,
  tone = 'default',
  onPress,
}: {
  label: string;
  hint?: string;
  tone?: 'default' | 'danger';
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      {({ pressed }) => (
        <>
          <ThemedText type="smallBold" style={[styles.cursor, pressed && styles.cursorVisible]}>
            ▶
          </ThemedText>
          <ThemedText
            type="default"
            style={[styles.rowLabel, tone === 'danger' && { color: ARCADE_COLORS.danger }]}>
            {label}
          </ThemedText>
          {hint ? (
            <ThemedText type="code" style={styles.rowHint}>
              {hint}
            </ThemedText>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

/**
 * Conteúdo do drawer no estilo "menu de pausa": cabeçalho de jogador com nível
 * e XP reais, atalhos para as telas secundárias e o bloco de conta no rodapé.
 */
export function AppDrawer({ navigation }: DrawerContentComponentProps) {
  const db = useSQLiteContext();
  const router = useRouter();
  const drawerStatus = useDrawerStatus();
  const userId = useAuthStore((s) => s.userId);
  const userName = useAuthStore((s) => s.userName);
  const isLoggedIn = userId !== null;

  const [totals, setTotals] = useState({ volume: 0, sessions: 0 });
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Recarrega o nível sempre que o menu abre: o treino pode ter mudado desde a última vez.
  useEffect(() => {
    if (drawerStatus !== 'open') return;
    let active = true;
    getStats(db, null, userId ?? 1)
      .then((stats) => {
        if (active) setTotals({ volume: stats.volume, sessions: stats.sessions });
      })
      .catch((error) => {
        if (__DEV__) console.warn('[drawer] falha ao carregar nível', error);
      });
    return () => {
      active = false;
    };
  }, [db, drawerStatus, userId]);

  const level = computeLevel(totals.volume, totals.sessions);

  function goTo(route: '(main)' | 'sobre') {
    navigation.navigate(route);
    navigation.closeDrawer();
  }

  function handleAccount() {
    if (isLoggedIn) {
      setConfirmLogout(true);
      return;
    }
    navigation.closeDrawer();
    router.replace('/(auth)/login');
  }

  function handleLogout() {
    setConfirmLogout(false);
    useAuthStore.getState().clearSession();
    navigation.closeDrawer();
    router.replace('/(auth)/login');
  }

  function handlePrivacy() {
    navigation.closeDrawer();
    openPrivacyPolicy().catch((error) => {
      if (__DEV__) console.warn('[drawer] falha ao abrir privacidade', error);
    });
  }

  function handleFeedback() {
    navigation.closeDrawer();
    openFeedback().catch((error) => {
      if (__DEV__) console.warn('[drawer] nenhum app de e-mail disponível', error);
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.player}>
          <View style={styles.avatarRing}>
            <MascoteAvatar size={58} />
          </View>
          <View style={styles.playerInfo}>
            <ThemedText type="subtitle" style={styles.name} numberOfLines={1}>
              {userName ?? 'Convidado'}
            </ThemedText>
            <ThemedText type="code" style={styles.account}>
              {isLoggedIn ? 'CONTA LOCAL' : 'MODO LOCAL'}
            </ThemedText>
            <View style={styles.levelRow}>
              <View style={styles.levelBadge}>
                <ThemedText type="code" style={styles.levelText}>
                  NÍVEL {level.level}
                </ThemedText>
              </View>
              <ThemedText type="code" style={styles.xpText}>
                {formatNumber(level.xpCurrent)} / 5.000 XP
              </ThemedText>
            </View>
            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${Math.round(level.xpProgress * 100)}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>MENU</ThemedText>
          <DrawerRow label="Início" onPress={() => goTo('(main)')} />
          <DrawerRow label="Sobre o app" hint={`v${APP_VERSION}`} onPress={() => goTo('sobre')} />
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>SUPORTE</ThemedText>
          <DrawerRow label="Política de Privacidade" onPress={handlePrivacy} />
          <DrawerRow label="Enviar feedback" onPress={handleFeedback} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.divider} />
        {isLoggedIn ? (
          <DrawerRow label="Sair da conta" tone="danger" onPress={handleAccount} />
        ) : (
          <DrawerRow label="Entrar ou criar conta" onPress={handleAccount} />
        )}
        <ThemedText type="code" style={styles.version}>
          LIFTRANK v{APP_VERSION}
        </ThemedText>
      </View>

      <ConfirmDialog
        visible={confirmLogout}
        title="Sair da conta?"
        message="Seus treinos continuam salvos neste dispositivo. Você poderá entrar novamente quando quiser."
        confirmLabel="SAIR"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: ARCADE_COLORS.bgCard,
  },
  scroll: {
    paddingBottom: Spacing.three,
  },
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: ARCADE_COLORS.accent,
    backgroundColor: ARCADE_COLORS.bgApp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerInfo: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: ARCADE_COLORS.text,
    fontSize: 22,
    lineHeight: 28,
  },
  account: {
    fontSize: 10,
    letterSpacing: 1,
    color: ARCADE_COLORS.textSecondary,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: 2,
  },
  levelBadge: {
    borderWidth: 1,
    borderColor: ARCADE_COLORS.accent,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  levelText: {
    fontSize: 10,
    letterSpacing: 0.5,
    color: ARCADE_COLORS.accent,
  },
  xpText: {
    fontSize: 10,
    color: ARCADE_COLORS.textSecondary,
  },
  xpTrack: {
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: ARCADE_COLORS.border,
    backgroundColor: ARCADE_COLORS.bgApp,
    overflow: 'hidden',
    marginTop: 2,
  },
  xpFill: {
    height: '100%',
    backgroundColor: ARCADE_COLORS.accent,
  },
  section: {
    paddingVertical: Spacing.one,
  },
  sectionTitle: {
    fontFamily: Fonts.pixel,
    fontSize: 9,
    lineHeight: 16,
    letterSpacing: 1,
    color: ARCADE_COLORS.textSecondary,
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.one,
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 10,
  },
  rowPressed: {
    backgroundColor: ARCADE_COLORS.bgCardBlue,
  },
  cursor: {
    width: 12,
    fontSize: 12,
    color: ARCADE_COLORS.accent,
    opacity: 0,
  },
  cursorVisible: {
    opacity: 1,
  },
  rowLabel: {
    flex: 1,
    fontFamily: Fonts.bodyBold,
    fontSize: 16,
    color: ARCADE_COLORS.text,
  },
  rowHint: {
    fontSize: 10,
    color: ARCADE_COLORS.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: ARCADE_COLORS.border,
    marginVertical: Spacing.two,
    marginHorizontal: Spacing.three,
  },
  footer: {
    paddingBottom: Spacing.two,
  },
  version: {
    fontSize: 9,
    letterSpacing: 1,
    color: ARCADE_COLORS.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.one,
  },
});
