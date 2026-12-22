import { Tabs } from 'expo-router';

import { iconeAba } from '@/components/iconeAba';
import { cores } from '@/theme/theme';

export default function LayoutDoador() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: cores.primaria,
        headerStyle: { backgroundColor: cores.primaria },
        headerTintColor: cores.branco,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{ title: 'Campanhas', tabBarIcon: iconeAba('heart-outline') }}
      />
      <Tabs.Screen
        name="minhas-doacoes"
        options={{ title: 'Minhas doações', tabBarIcon: iconeAba('receipt-outline') }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: iconeAba('person-circle-outline') }}
      />
    </Tabs>
  );
}
