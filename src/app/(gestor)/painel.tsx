import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { CartaoCampanha, ChipStatus, GraficoBarras, LinhaDoacao } from '@/components/dominio';
import { Aviso, Cartao, Carregando, EstadoVazio, GradeIndicadores, Indicador, Secao, Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { dashboards } from '@/services/endpoints';
import { cores, espaco, fonte } from '@/theme/theme';
import { formatarDataHora, formatarMoeda, formatarNumero, formatarPercentual } from '@/utils/formatadores';

export default function PainelGestor() {
  const { comToken } = useAuth();
  const carregar = useCallback(() => comToken((token) => dashboards.gestor(token)), [comToken]);
  const { dados, carregando, atualizando, erro, recarregar } = useCarregamento(carregar);

  if (carregando && !dados) return <Carregando texto="Montando o painel da ONG..." />;

  return (
    <Tela atualizando={atualizando} aoAtualizar={recarregar}>
      {erro ? <Aviso mensagem={erro} aoTentarNovamente={recarregar} /> : null}
      {dados ? (
        <>
          <Text style={estilos.atualizado}>Atualizado em {formatarDataHora(dados.geradoEm)}</Text>
          <GradeIndicadores>
            <Indicador rotulo="Total arrecadado" valor={formatarMoeda(dados.indicadores.totalArrecadado)} icone="cash-outline" />
            <Indicador rotulo="Doações confirmadas" valor={formatarNumero(dados.indicadores.totalDoacoes)} icone="heart-outline" cor={cores.destaque} />
            <Indicador rotulo="Ticket médio" valor={formatarMoeda(dados.indicadores.ticketMedio)} icone="pricetag-outline" cor={cores.info} />
            <Indicador rotulo="Meta das campanhas ativas" valor={formatarPercentual(dados.indicadores.percentualMetaCampanhasAtivas)} icone="flag-outline" cor={cores.sucesso} />
            <Indicador rotulo="Doadores cadastrados" valor={formatarNumero(dados.indicadores.doadoresCadastrados)} icone="people-outline" cor={cores.primariaEscura} />
            <Indicador rotulo="Doadores que doaram" valor={formatarNumero(dados.indicadores.doadoresQueDoaram)} icone="person-add-outline" cor={cores.info} />
            <Indicador rotulo="Em processamento" valor={formatarNumero(dados.indicadores.doacoesPendentes)} icone="hourglass-outline" cor={cores.alerta} />
            <Indicador rotulo="Rejeitadas pelo worker" valor={formatarNumero(dados.indicadores.doacoesRejeitadas)} icone="close-circle-outline" cor={cores.perigo} />
          </GradeIndicadores>

          <Secao titulo="Campanhas por status">
            <Cartao estilo={estilos.linhaStatus}>
              {dados.campanhasPorStatus.map((s) => (
                <View key={s.status} style={estilos.status}>
                  <Text style={estilos.statusNumero}>{s.quantidade}</Text>
                  <ChipStatus status={s.status} />
                </View>
              ))}
            </Cartao>
          </Secao>

          <Secao titulo="Arrecadação diária">
            <Cartao>
              <GraficoBarras dados={dados.arrecadacaoUltimos30Dias} />
            </Cartao>
          </Secao>

          {dados.encerrandoEmBreve.length > 0 ? (
            <Secao titulo="Encerrando nos próximos 7 dias">
              {dados.encerrandoEmBreve.map((c) => (
                <CartaoCampanha key={c.id} campanha={c} aoAbrir={() => router.push({ pathname: '/campanha-form', params: { id: c.id } })} />
              ))}
            </Secao>
          ) : null}

          <Secao titulo="Maiores doadores">
            <Cartao>
              {dados.topDoadores.length === 0 ? (
                <EstadoVazio icone="trophy-outline" texto="Ainda não há doações confirmadas." />
              ) : (
                dados.topDoadores.map((d, i) => (
                  <View key={`${d.nome}-${i}`} style={estilos.ranking}>
                    <Text style={estilos.rankingPosicao}>{i + 1}º</Text>
                    <Text style={estilos.rankingNome} numberOfLines={1}>
                      {d.nome}
                    </Text>
                    <Text style={estilos.rankingValor}>
                      {formatarMoeda(d.totalDoado)} · {d.quantidade}x
                    </Text>
                  </View>
                ))
              )}
            </Cartao>
          </Secao>

          <Secao titulo="Últimas doações">
            <Cartao>
              {dados.ultimasDoacoes.length === 0 ? (
                <EstadoVazio icone="time-outline" texto="Nenhuma doação ainda." />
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
  atualizado: { fontSize: fonte.pequena, color: cores.textoSecundario },
  linhaStatus: { flexDirection: 'row', justifyContent: 'space-around' },
  status: { alignItems: 'center', gap: espaco.xs },
  statusNumero: { fontSize: fonte.destaque, fontWeight: '800', color: cores.texto },
  ranking: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: espaco.xs },
  rankingPosicao: { width: 28, fontWeight: '800', color: cores.destaque, fontSize: fonte.media },
  rankingNome: { flex: 1, color: cores.texto, fontWeight: '600' },
  rankingValor: { color: cores.textoSecundario, fontSize: fonte.pequena },
});
