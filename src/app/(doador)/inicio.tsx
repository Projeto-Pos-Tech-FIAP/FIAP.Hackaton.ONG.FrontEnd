import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { PainelTransparencia } from '@/screens/PainelTransparencia';
import { dashboards } from '@/services/endpoints';
import { cores, fonte } from '@/theme/theme';

export default function InicioDoador() {
  const { sessao } = useAuth();
  const carregar = useCallback(() => dashboards.publico(), []);
  const { dados, carregando, atualizando, erro, recarregar } = useCarregamento(carregar);
  const primeiroNome = sessao?.usuario.nome.split(' ')[0] ?? '';

  return (
    <Tela atualizando={atualizando} aoAtualizar={recarregar}>
      <Text style={estilos.saudacao}>Olá, {primeiroNome}! Escolha uma campanha para apoiar.</Text>
      <PainelTransparencia
        dados={dados}
        carregando={carregando}
        erro={erro}
        aoTentarNovamente={recarregar}
        aoDoar={(id) => router.push(`/doar/${id}`)}
      />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  saudacao: { fontSize: fonte.grande, fontWeight: '700', color: cores.texto },
});
