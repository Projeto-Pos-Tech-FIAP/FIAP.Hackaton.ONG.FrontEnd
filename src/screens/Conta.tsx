import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { Botao, Cartao } from '@/components/ui';
import { cores, espaco, fonte } from '@/theme/theme';

export function LinhaPerfil({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={estilos.linha}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <Text style={estilos.valor}>{valor}</Text>
    </View>
  );
}

export function BotaoSair() {
  const { sair } = useAuth();
  return (
    <Cartao>
      <Botao titulo="Sair da conta" icone="log-out-outline" variante="perigo" aoPressionar={sair} />
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  linha: { gap: 2, paddingVertical: espaco.xs },
  rotulo: { fontSize: fonte.pequena, color: cores.textoSecundario },
  valor: { fontSize: fonte.media, color: cores.texto, fontWeight: '600' },
});
