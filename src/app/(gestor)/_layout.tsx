import { Tabs } from 'expo-router';

import { iconeAba } from '@/components/iconeAba';
import { cores } from '@/theme/theme';

export default function LayoutGestor() {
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
        name="painel"
        options={{ title: 'Painel da ONG', tabBarLabel: 'Painel', tabBarIcon: iconeAba('stats-chart-outline') }}
      />
      <Tabs.Screen
        name="campanhas"
        options={{ title: 'Campanhas', tabBarIcon: iconeAba('megaphone-outline') }}
      />
      <Tabs.Screen
        name="conta"
        options={{ title: 'Conta', tabBarIcon: iconeAba('person-circle-outline') }}
      />
    </Tabs>
  );
}
