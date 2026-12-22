import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { Carregando } from '@/components/ui';
import { cores } from '@/theme/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <Navegacao />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function Navegacao() {
  const { papel, carregando } = useAuth();

  if (carregando) return <Carregando texto="Preparando o Conexão Solidária..." />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: cores.primaria },
        headerTintColor: cores.branco,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: cores.fundo },
      }}
    >
      <Stack.Protected guard={!papel}>
        <Stack.Screen name="index" options={{ title: 'Conexão Solidária' }} />
        <Stack.Screen name="login" options={{ title: 'Entrar' }} />
        <Stack.Screen name="cadastro" options={{ title: 'Quero ser doador' }} />
      </Stack.Protected>

      <Stack.Protected guard={papel === 'Doador'}>
        <Stack.Screen name="(doador)" options={{ headerShown: false }} />
        <Stack.Screen name="doar/[id]" options={{ title: 'Fazer uma doação', presentation: 'modal' }} />
      </Stack.Protected>

      <Stack.Protected guard={papel === 'GestorONG'}>
        <Stack.Screen name="(gestor)" options={{ headerShown: false }} />
        <Stack.Screen name="campanha-form" options={{ title: 'Campanha' }} />
      </Stack.Protected>

      <Stack.Screen name="campanha/[id]" options={{ title: 'Campanha' }} />
    </Stack>
  );
}
