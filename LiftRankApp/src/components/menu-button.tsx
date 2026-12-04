import { useNavigation } from 'expo-router';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ARCADE_COLORS } from '@/constants/theme';

type DrawerNavigation = {
  openDrawer?: () => void;
  getParent?: () => DrawerNavigation | undefined;
};

/** Sobe a árvore de navegadores até encontrar o Drawer (as abas ficam dentro dele). */
function findDrawerNavigation(navigation: unknown): DrawerNavigation | null {
  let current = navigation as DrawerNavigation | null | undefined;
  for (let depth = 0; current && depth < 6; depth += 1) {
    if (typeof current.openDrawer === 'function') return current;
    current = current.getParent?.() ?? null;
  }
  return null;
}

/**
 * Botão ☰ do cabeçalho das abas. Desenhado com três barras para manter o
 * visual pixelado sem depender de um asset novo.
 */
export function MenuButton({ style }: { style?: StyleProp<ViewStyle> }) {
  const navigation = useNavigation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Abrir menu"
      accessibilityHint="Abre o menu lateral com conta, suporte e privacidade"
      hitSlop={10}
      onPress={() => findDrawerNavigation(navigation)?.openDrawer?.()}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}>
      <View style={styles.line} />
      <View style={styles.line} />
      <View style={styles.line} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pressed: {
    opacity: 0.55,
  },
  line: {
    width: 20,
    height: 3,
    backgroundColor: ARCADE_COLORS.text,
  },
});
