import { Drawer } from 'expo-router/drawer';
import { useWindowDimensions } from 'react-native';

import { AppDrawer } from '@/components/app-drawer';
import { ARCADE_COLORS } from '@/constants/theme';

/**
 * O drawer fica acima das abas: `(main)` é o grupo com o pager/barra inferior,
 * e as telas secundárias (Sobre) abrem em tela cheia. O `anchor` garante que
 * `router.replace('/(tabs)')` (login/cadastro) caia em Hoje.
 */
export const unstable_settings = {
  anchor: '(main)',
};

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(320, Math.round(width * 0.82));

  return (
    <Drawer
      backBehavior="initialRoute"
      drawerContent={(props) => <AppDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerPosition: 'left',
        swipeEnabled: true,
        // Um pouco mais generoso que os 32dp padrão, sem invadir o swipe das abas.
        swipeEdgeWidth: 40,
        overlayColor: 'rgba(0, 0, 0, 0.65)',
        drawerStyle: { width: drawerWidth, backgroundColor: ARCADE_COLORS.bgCard },
        sceneStyle: { backgroundColor: ARCADE_COLORS.bgApp },
      }}>
      <Drawer.Screen name="(main)" options={{ title: 'Início' }} />
      <Drawer.Screen name="sobre" options={{ title: 'Sobre' }} />
      <Drawer.Screen name="alterar-senha" options={{ title: 'Alterar senha' }} />
    </Drawer>
  );
}
