import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { CartaoCampanha } from '@/components/dominio';
import { Aviso, Botao, Carregando, EstadoVazio, Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { campanhas } from '@/services/endpoints';
import { cores, espaco, fonte, raio } from '@/theme/theme';
import type { StatusCampanha } from '@/types/api';
import { paraProgresso } from '@/utils/campanhas';

const FILTROS: { rotulo: string; valor: StatusCampanha | null }[] = [
  { rotulo: 'Todas', valor: null },
  { rotulo: 'Ativas', valor: 'Ativa' },
  { rotulo: 'Concluídas', valor: 'Concluida' },
  { rotulo: 'Canceladas', valor: 'Cancelada' },
];

export default function CampanhasGestor() {
  const { comToken } = useAuth();
  const [filtro, setFiltro] = useState<StatusCampanha | null>(null);
  const carregar = useCallback(() => comToken((token) => campanhas.listar(token)), [comToken]);
  const { dados, carregando, atualizando, erro, recarregar } = useCarregamento(carregar);

  const filtradas = useMemo(() => (dados ?? []).filter((c) => !filtro || c.status === filtro), [dados, filtro]);

  if (carregando && !dados) return <Carregando />;

  return (
    <Tela atualizando={atualizando} aoAtualizar={recarregar}>
      <Botao titulo="Nova campanha" icone="add-circle-outline" aoPressionar={() => router.push('/campanha-form')} />
      <View style={estilos.filtros}>
        {FILTROS.map((f) => {
          const ativo = filtro === f.valor;
          return (
            <Pressable key={f.rotulo} onPress={() => setFiltro(f.valor)} style={[estilos.filtro, ativo ? estilos.filtroAtivo : null]}>
              <Text style={[estilos.filtroTexto, ativo ? estilos.filtroTextoAtivo : null]}>{f.rotulo}</Text>
            </Pressable>
          );
        })}
      </View>
      {erro ? <Aviso mensagem={erro} aoTentarNovamente={recarregar} /> : null}
      {filtradas.length === 0 ? (
        <EstadoVazio icone="megaphone-outline" texto="Nenhuma campanha encontrada." />
      ) : (
        filtradas.map((c) => (
          <CartaoCampanha
            key={c.id}
            campanha={paraProgresso(c)}
            aoAbrir={() => router.push({ pathname: '/campanha-form', params: { id: c.id } })}
          />
        ))
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  filtro: { paddingVertical: 6, paddingHorizontal: espaco.md, borderRadius: raio.pill, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.superficie },
  filtroAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  filtroTexto: { color: cores.texto, fontSize: fonte.normal },
  filtroTextoAtivo: { color: cores.branco, fontWeight: '700' },
});
