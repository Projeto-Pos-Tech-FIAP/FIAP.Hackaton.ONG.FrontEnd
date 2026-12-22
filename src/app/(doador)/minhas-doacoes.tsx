import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { CartaoCampanha, LinhaDoacao } from '@/components/dominio';
import { Aviso, BarraProgresso, Cartao, Carregando, EstadoVazio, GradeIndicadores, Indicador, Secao, Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { dashboards } from '@/services/endpoints';
import { cores, espaco, fonte } from '@/theme/theme';
import { formatarMoeda, formatarNumero, formatarPercentual } from '@/utils/formatadores';

export default function MinhasDoacoes() {
  const { comToken } = useAuth();
  const carregar = useCallback(() => comToken((token) => dashboards.doador(token)), [comToken]);
  const { dados, carregando, atualizando, erro, recarregar } = useCarregamento(carregar);

  if (carregando && !dados) return <Carregando texto="Carregando suas doações..." />;

  return (
    <Tela atualizando={atualizando} aoAtualizar={recarregar}>
      {erro ? <Aviso mensagem={erro} aoTentarNovamente={recarregar} /> : null}
      {dados ? (
        <>
          <GradeIndicadores>
            <Indicador rotulo="Total doado" valor={formatarMoeda(dados.totalDoado)} icone="cash-outline" />
            <Indicador rotulo="Doações confirmadas" valor={formatarNumero(dados.quantidadeDoacoes)} icone="heart-outline" cor={cores.destaque} />
            <Indicador rotulo="Campanhas apoiadas" valor={formatarNumero(dados.quantidadeCampanhasApoiadas)} icone="megaphone-outline" cor={cores.info} />
            <Indicador rotulo="Em processamento" valor={formatarNumero(dados.doacoesPendentes)} icone="hourglass-outline" cor={cores.alerta} />
          </GradeIndicadores>

          {dados.doacoesPendentes > 0 ? (
            <Aviso tipo="info" mensagem="Há doações em processamento. Puxe a tela para baixo para atualizar." />
          ) : null}

          <Secao titulo="Campanhas que você apoia">
            {dados.campanhasApoiadas.length === 0 ? (
              <EstadoVazio icone="heart-outline" texto="Você ainda não tem doações confirmadas." />
            ) : (
              dados.campanhasApoiadas.map((c) => (
                <Cartao key={c.id}>
                  <Text style={estilos.titulo}>{c.titulo}</Text>
                  <BarraProgresso percentual={c.percentualAtingido} />
                  <View style={estilos.linha}>
                    <Text style={estilos.info}>Você doou {formatarMoeda(c.meuTotal)} ({c.minhasDoacoes}x)</Text>
                    <Text style={estilos.info}>{formatarPercentual(c.percentualAtingido)} da meta</Text>
                  </View>
                </Cartao>
              ))
            )}
          </Secao>

          <Secao titulo="Histórico">
            <Cartao>
              {dados.historico.length === 0 ? (
                <EstadoVazio icone="receipt-outline" texto="Nenhuma doação ainda." />
              ) : (
                dados.historico.map((d) => (
                  <LinhaDoacao
                    key={d.id}
                    campanha={d.campanha}
                    valor={d.valor}
                    status={d.status}
                    data={d.processadaEm ?? d.recebidaEm}
                    motivo={d.motivo}
                  />
                ))
              )}
            </Cartao>
          </Secao>

          {dados.sugestoes.length > 0 ? (
            <Secao titulo="Que tal apoiar também?">
              {dados.sugestoes.map((c) => (
                <CartaoCampanha key={c.id} campanha={c} aoAbrir={() => router.push(`/campanha/${c.id}`)} aoDoar={() => router.push(`/doar/${c.id}`)} />
              ))}
            </Secao>
          ) : null}
        </>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  linha: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: espaco.sm },
  info: { fontSize: fonte.pequena, color: cores.textoSecundario },
});
