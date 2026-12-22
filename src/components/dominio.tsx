import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BarraProgresso, Botao } from '@/components/ui';
import { cores, espaco, fonte, raio, sombra } from '@/theme/theme';
import type { ArrecadacaoDiaria, CampanhaProgresso, StatusCampanha, StatusDoacao } from '@/types/api';
import { descreverPrazo, formatarDataHora, formatarMoeda, formatarPercentual } from '@/utils/formatadores';

const estilosStatus: Record<StatusCampanha | StatusDoacao, { fundo: string; texto: string; rotulo: string }> = {
  Ativa: { fundo: cores.sucessoClaro, texto: cores.sucesso, rotulo: 'Ativa' },
  Concluida: { fundo: cores.infoClaro, texto: cores.info, rotulo: 'Concluída' },
  Cancelada: { fundo: cores.perigoClaro, texto: cores.perigo, rotulo: 'Cancelada' },
  Recebida: { fundo: cores.alertaClaro, texto: cores.alerta, rotulo: 'Em processamento' },
  Processada: { fundo: cores.sucessoClaro, texto: cores.sucesso, rotulo: 'Confirmada' },
  Rejeitada: { fundo: cores.perigoClaro, texto: cores.perigo, rotulo: 'Rejeitada' },
};

export function ChipStatus({ status }: { status: StatusCampanha | StatusDoacao }) {
  const estilo = estilosStatus[status] ?? { fundo: cores.borda, texto: cores.texto, rotulo: status };
  return (
    <View style={[estilos.chip, { backgroundColor: estilo.fundo }]}>
      <Text style={[estilos.chipTexto, { color: estilo.texto }]}>{estilo.rotulo}</Text>
    </View>
  );
}

export function CartaoCampanha({
  campanha,
  aoAbrir,
  aoDoar,
}: {
  campanha: CampanhaProgresso;
  aoAbrir?: () => void;
  aoDoar?: () => void;
}) {
  return (
    <Pressable
      onPress={aoAbrir}
      disabled={!aoAbrir}
      accessibilityRole={aoAbrir ? 'button' : undefined}
      style={({ pressed }) => [estilos.campanha, { opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={estilos.campanhaTopo}>
        <Text style={estilos.campanhaTitulo} numberOfLines={2}>
          {campanha.titulo}
        </Text>
        <ChipStatus status={campanha.status} />
      </View>
      <BarraProgresso percentual={campanha.percentualAtingido} />
      <View style={estilos.campanhaValores}>
        <Text style={estilos.campanhaArrecadado}>{formatarMoeda(campanha.valorArrecadado)}</Text>
        <Text style={estilos.campanhaMeta}>de {formatarMoeda(campanha.metaFinanceira)}</Text>
      </View>
      <View style={estilos.campanhaRodape}>
        <Text style={estilos.campanhaInfo}>{formatarPercentual(campanha.percentualAtingido)} da meta</Text>
        <Text style={estilos.campanhaInfo}>
          {campanha.totalDoacoes} {campanha.totalDoacoes === 1 ? 'doação' : 'doações'}
        </Text>
        {campanha.status === 'Ativa' ? <Text style={estilos.campanhaInfo}>{descreverPrazo(campanha.diasRestantes)}</Text> : null}
      </View>
      {aoDoar && campanha.status === 'Ativa' ? <Botao titulo="Doar" icone="heart" variante="destaque" aoPressionar={aoDoar} /> : null}
    </Pressable>
  );
}

export function LinhaDoacao({
  doador,
  campanha,
  valor,
  status,
  data,
  motivo,
}: {
  doador?: string;
  campanha: string;
  valor: number;
  status: StatusDoacao;
  data: string;
  motivo?: string | null;
}) {
  return (
    <View style={estilos.linha}>
      <View style={estilos.linhaIcone}>
        <Ionicons name="heart" size={16} color={cores.primaria} />
      </View>
      <View style={estilos.linhaCorpo}>
        <Text style={estilos.linhaTitulo} numberOfLines={1}>
          {doador ? `${doador} · ${campanha}` : campanha}
        </Text>
        <Text style={estilos.linhaSub}>{formatarDataHora(data)}</Text>
        {motivo ? <Text style={estilos.linhaMotivo}>{motivo}</Text> : null}
      </View>
      <View style={estilos.linhaDireita}>
        <Text style={estilos.linhaValor}>{formatarMoeda(valor)}</Text>
        <ChipStatus status={status} />
      </View>
    </View>
  );
}

export function GraficoBarras({ dados, altura = 120 }: { dados: ArrecadacaoDiaria[]; altura?: number }) {
  const maximo = Math.max(...dados.map((d) => d.valor), 0);
  const total = dados.reduce((soma, d) => soma + d.valor, 0);
  return (
    <View style={estilos.grafico}>
      <View style={[estilos.graficoBarras, { height: altura }]}>
        {dados.map((d) => (
          <View key={d.dia} style={estilos.graficoColuna}>
            <View
              style={[
                estilos.graficoBarra,
                { height: maximo > 0 ? Math.max(2, (d.valor / maximo) * altura) : 2, opacity: d.valor > 0 ? 1 : 0.25 },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={estilos.graficoLegenda}>
        <Text style={estilos.campanhaInfo}>Últimos {dados.length} dias</Text>
        <Text style={estilos.campanhaInfo}>Total {formatarMoeda(total)}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  chip: { paddingHorizontal: espaco.sm, paddingVertical: 2, borderRadius: raio.pill, alignSelf: 'flex-start' },
  chipTexto: { fontSize: fonte.pequena, fontWeight: '700' },
  campanha: { backgroundColor: cores.superficie, borderRadius: raio.lg, padding: espaco.lg, gap: espaco.sm, ...sombra },
  campanhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: espaco.sm },
  campanhaTitulo: { flex: 1, fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  campanhaValores: { flexDirection: 'row', alignItems: 'baseline', gap: espaco.xs },
  campanhaArrecadado: { fontSize: fonte.grande, fontWeight: '800', color: cores.primariaEscura },
  campanhaMeta: { fontSize: fonte.normal, color: cores.textoSecundario },
  campanhaRodape: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md },
  campanhaInfo: { fontSize: fonte.pequena, color: cores.textoSecundario },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: espaco.sm },
  linhaIcone: { width: 32, height: 32, borderRadius: raio.pill, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center' },
  linhaCorpo: { flex: 1, gap: 2 },
  linhaTitulo: { fontSize: fonte.normal, fontWeight: '600', color: cores.texto },
  linhaSub: { fontSize: fonte.pequena, color: cores.textoSecundario },
  linhaMotivo: { fontSize: fonte.pequena, color: cores.perigo },
  linhaDireita: { alignItems: 'flex-end', gap: 4 },
  linhaValor: { fontSize: fonte.normal, fontWeight: '700', color: cores.texto },
  grafico: { gap: espaco.sm },
  graficoBarras: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  graficoColuna: { flex: 1, justifyContent: 'flex-end' },
  graficoBarra: { backgroundColor: cores.primaria, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  graficoLegenda: { flexDirection: 'row', justifyContent: 'space-between' },
});
