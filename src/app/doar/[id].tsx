import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { Aviso, BarraProgresso, Botao, Cartao, CampoTexto, Carregando, Tela } from '@/components/ui';
import { mensagemDeErro, useCarregamento } from '@/hooks/useCarregamento';
import { dashboards, doacoes, transparencia } from '@/services/endpoints';
import { cores, espaco, fonte, raio } from '@/theme/theme';
import type { DoacaoRecebida } from '@/types/api';
import { formatarMoeda, interpretarValor } from '@/utils/formatadores';

const VALORES_RAPIDOS = [20, 50, 100, 250];
const INTERVALO_ACOMPANHAMENTO_MS = 2000;
const LIMITE_ACOMPANHAMENTO_MS = 30000;

type Acompanhamento = { estado: 'aguardando' | 'creditada' | 'demorando'; arrecadado: number };

function acompanharCredito(
  campanhaId: string,
  arrecadadoAntes: number,
  valorDoado: number,
  aoAtualizar: (acompanhamento: Acompanhamento) => void,
): ReturnType<typeof setInterval> {
  const inicio = Date.now();
  const temporizador = setInterval(async () => {
    try {
      const atual = await transparencia.obter(campanhaId);
      if (atual.valorTotalArrecadado >= arrecadadoAntes + valorDoado) {
        aoAtualizar({ estado: 'creditada', arrecadado: atual.valorTotalArrecadado });
        clearInterval(temporizador);
        return;
      }
      aoAtualizar({ estado: 'aguardando', arrecadado: atual.valorTotalArrecadado });
    } catch {
      return;
    }
    if (Date.now() - inicio > LIMITE_ACOMPANHAMENTO_MS) {
      aoAtualizar({ estado: 'demorando', arrecadado: arrecadadoAntes });
      clearInterval(temporizador);
    }
  }, INTERVALO_ACOMPANHAMENTO_MS);
  return temporizador;
}

export default function Doar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { comToken } = useAuth();
  const carregar = useCallback(() => dashboards.campanha(id), [id]);
  const { dados, carregando, erro } = useCarregamento(carregar);

  const [valorTexto, setValorTexto] = useState('50');
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [recibo, setRecibo] = useState<DoacaoRecebida | null>(null);
  const [acompanhamento, setAcompanhamento] = useState<Acompanhamento | null>(null);
  const temporizador = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (temporizador.current) clearInterval(temporizador.current);
  }, []);

  const valor = interpretarValor(valorTexto);

  async function aoDoar() {
    if (!valor || valor <= 0) {
      setErroEnvio('Informe um valor maior que zero.');
      return;
    }
    setEnviando(true);
    setErroEnvio(null);
    try {
      const antes = (await transparencia.obter(id)).valorTotalArrecadado;
      const resposta = await comToken((token) => doacoes.enviar(token, id, valor));
      setRecibo(resposta);
      setAcompanhamento({ estado: 'aguardando', arrecadado: antes });
      temporizador.current = acompanharCredito(id, antes, resposta.valorDoacao, setAcompanhamento);
    } catch (e) {
      setErroEnvio(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  if (carregando && !dados) return <Carregando />;

  return (
    <Tela>
      {erro ? <Aviso mensagem={erro} /> : null}
      {dados ? (
        <Cartao>
          <Text style={estilos.titulo}>{dados.campanha.titulo}</Text>
          <BarraProgresso percentual={dados.campanha.percentualAtingido} />
          <Text style={estilos.meta}>
            {formatarMoeda(acompanhamento?.arrecadado ?? dados.campanha.valorArrecadado)} de {formatarMoeda(dados.campanha.metaFinanceira)}
          </Text>
        </Cartao>
      ) : null}

      {recibo ? (
        <Cartao>
          <Aviso tipo="sucesso" mensagem={`Doação de ${formatarMoeda(recibo.valorDoacao)} recebida!`} />
          <Text style={estilos.texto}>{recibo.mensagem}</Text>
          <Text style={estilos.protocolo}>Protocolo: {recibo.idDoacao}</Text>
          {acompanhamento?.estado === 'aguardando' ? (
            <Aviso tipo="info" mensagem="Aguardando o processamento pela fila de doações..." />
          ) : null}
          {acompanhamento?.estado === 'creditada' ? (
            <Aviso tipo="sucesso" mensagem={`Valor creditado na campanha! Arrecadado agora: ${formatarMoeda(acompanhamento.arrecadado)}`} />
          ) : null}
          {acompanhamento?.estado === 'demorando' ? (
            <Aviso tipo="info" mensagem="O processamento está demorando um pouco. Acompanhe em Minhas doações." />
          ) : null}
          <Botao titulo="Ver minhas doações" icone="receipt-outline" aoPressionar={() => router.replace('/minhas-doacoes')} />
          <Botao titulo="Voltar às campanhas" variante="secundario" aoPressionar={() => router.back()} />
        </Cartao>
      ) : (
        <Cartao>
          <Text style={estilos.subtitulo}>Quanto você quer doar?</Text>
          <View style={estilos.valores}>
            {VALORES_RAPIDOS.map((v) => {
              const ativo = valor === v;
              return (
                <Pressable
                  key={v}
                  accessibilityRole="button"
                  onPress={() => setValorTexto(String(v))}
                  style={[estilos.valorRapido, ativo ? estilos.valorRapidoAtivo : null]}
                >
                  <Text style={[estilos.valorRapidoTexto, ativo ? estilos.valorRapidoTextoAtivo : null]}>{formatarMoeda(v)}</Text>
                </Pressable>
              );
            })}
          </View>
          <CampoTexto rotulo="Outro valor (R$)" value={valorTexto} onChangeText={setValorTexto} keyboardType="decimal-pad" placeholder="0,00" />
          {erroEnvio ? <Aviso mensagem={erroEnvio} /> : null}
          <Botao
            titulo={valor ? `Doar ${formatarMoeda(valor)}` : 'Doar'}
            icone="heart"
            variante="destaque"
            aoPressionar={aoDoar}
            carregando={enviando}
            desabilitado={!dados || dados.campanha.status !== 'Ativa'}
          />
          <Text style={estilos.nota}>
            A doação é registrada na hora e processada de forma assíncrona: o valor arrecadado é atualizado assim que o serviço de doações confirmar.
          </Text>
        </Cartao>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: fonte.grande, fontWeight: '800', color: cores.texto },
  subtitulo: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  meta: { fontSize: fonte.normal, color: cores.textoSecundario },
  texto: { fontSize: fonte.normal, color: cores.texto, lineHeight: 20 },
  protocolo: { fontSize: fonte.pequena, color: cores.textoSecundario },
  nota: { fontSize: fonte.pequena, color: cores.textoSecundario, lineHeight: 18 },
  valores: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  valorRapido: {
    paddingVertical: espaco.sm,
    paddingHorizontal: espaco.md,
    borderRadius: raio.pill,
    borderWidth: 1.5,
    borderColor: cores.primaria,
  },
  valorRapidoAtivo: { backgroundColor: cores.primaria },
  valorRapidoTexto: { color: cores.primaria, fontWeight: '700' },
  valorRapidoTextoAtivo: { color: cores.branco },
});
