import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { ChipStatus, GraficoBarras, LinhaDoacao } from '@/components/dominio';
import { Aviso, BarraProgresso, Botao, Cartao, Carregando, EstadoVazio, Secao, Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { dashboards } from '@/services/endpoints';
import { cores, fonte } from '@/theme/theme';
import { descreverPrazo, formatarData, formatarMoeda, formatarPercentual } from '@/utils/formatadores';

export default function DetalheCampanha() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { papel } = useAuth();
  const carregar = useCallback(() => dashboards.campanha(id), [id]);
  const { dados, carregando, atualizando, erro, recarregar } = useCarregamento(carregar);

  if (carregando && !dados) return <Carregando />;

  return (
    <Tela atualizando={atualizando} aoAtualizar={recarregar}>
      <Stack.Screen options={{ title: dados?.campanha.titulo ?? 'Campanha' }} />
      {erro ? <Aviso mensagem={erro} aoTentarNovamente={recarregar} /> : null}
      {dados ? (
        <>
          <Cartao>
            <ChipStatus status={dados.campanha.status} />
            <Text style={estilos.titulo}>{dados.campanha.titulo}</Text>
            <BarraProgresso percentual={dados.campanha.percentualAtingido} />
            <Text style={estilos.valor}>{formatarMoeda(dados.campanha.valorArrecadado)}</Text>
            <Text style={estilos.meta}>
              {formatarPercentual(dados.campanha.percentualAtingido)} de {formatarMoeda(dados.campanha.metaFinanceira)} ·{' '}
              {dados.campanha.totalDoacoes} doações
            </Text>
            <Text style={estilos.meta}>
              Até {formatarData(dados.campanha.dataFim)}
              {dados.campanha.status === 'Ativa' ? ` · ${descreverPrazo(dados.campanha.diasRestantes)}` : ''}
            </Text>
            {dados.campanha.status === 'Ativa' && papel === 'Doador' ? (
              <Botao titulo="Doar para esta campanha" icone="heart" variante="destaque" aoPressionar={() => router.push(`/doar/${id}`)} />
            ) : null}
            {dados.campanha.status === 'Ativa' && !papel ? (
              <Botao titulo="Entre para doar" icone="log-in-outline" aoPressionar={() => router.push('/login')} />
            ) : null}
          </Cartao>

          <Secao titulo="Sobre a campanha">
            <Cartao>
              <Text style={estilos.descricao}>{dados.descricao || 'Sem descrição.'}</Text>
            </Cartao>
          </Secao>

          <Secao titulo="Arrecadação diária">
            <Cartao>
              <GraficoBarras dados={dados.arrecadacaoUltimos30Dias} />
            </Cartao>
          </Secao>

          <Secao titulo="Últimas doações">
            <Cartao>
              {dados.ultimasDoacoes.length === 0 ? (
                <EstadoVazio icone="heart-outline" texto="Seja o primeiro a doar!" />
              ) : (
                dados.ultimasDoacoes.map((d) => (
                  <LinhaDoacao key={d.id} doador={d.doador} campanha={d.campanha} valor={d.valor} status={d.status} data={d.data} />
                ))
              )}
            </Cartao>
          </Secao>
        </>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: fonte.titulo, fontWeight: '800', color: cores.texto },
  valor: { fontSize: fonte.destaque, fontWeight: '800', color: cores.primariaEscura },
  meta: { fontSize: fonte.normal, color: cores.textoSecundario },
  descricao: { fontSize: fonte.media, color: cores.texto, lineHeight: 22 },
});
