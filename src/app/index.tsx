import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { PainelTransparencia } from '@/screens/PainelTransparencia';
import { dashboards } from '@/services/endpoints';
import { cores, espaco, fonte, raio } from '@/theme/theme';

export default function InicioPublico() {
  const carregar = useCallback(() => dashboards.publico(), []);
  const { dados, carregando, atualizando, erro, recarregar } = useCarregamento(carregar);

  return (
    <Tela atualizando={atualizando} aoAtualizar={recarregar}>
      <View style={estilos.hero}>
        <Text style={estilos.heroTitulo}>Cada doação muda uma história.</Text>
        <Text style={estilos.heroTexto}>
          Acompanhe em tempo real quanto a ONG Esperança Solidária já arrecadou em cada campanha.
        </Text>
        <View style={estilos.heroAcoes}>
          <View style={estilos.heroBotao}>
            <Botao titulo="Quero doar" icone="heart" variante="destaque" aoPressionar={() => router.push('/cadastro')} />
          </View>
          <View style={estilos.heroBotao}>
            <Botao titulo="Entrar" icone="log-in-outline" variante="secundario" aoPressionar={() => router.push('/login')} />
          </View>
        </View>
      </View>

      <PainelTransparencia dados={dados} carregando={carregando} erro={erro} aoTentarNovamente={recarregar} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  hero: { backgroundColor: cores.primariaEscura, borderRadius: raio.lg, padding: espaco.xl, gap: espaco.md },
  heroTitulo: { color: cores.branco, fontSize: fonte.titulo, fontWeight: '800' },
  heroTexto: { color: cores.primariaClara, fontSize: fonte.media, lineHeight: 22 },
  heroAcoes: { flexDirection: 'row', gap: espaco.sm, flexWrap: 'wrap' },
  heroBotao: { flexGrow: 1, flexBasis: 140 },
});
