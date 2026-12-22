import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { ChipStatus } from '@/components/dominio';
import { Aviso, Botao, Cartao, CampoTexto, Carregando, Tela } from '@/components/ui';
import { mensagemDeErro } from '@/hooks/useCarregamento';
import { campanhas } from '@/services/endpoints';
import { cores, espaco, fonte, raio } from '@/theme/theme';
import type { Campanha, StatusCampanha } from '@/types/api';
import { adicionarDias, interpretarDataBr, mascararData, paraCampoData } from '@/utils/datas';
import { formatarMoeda, interpretarValor } from '@/utils/formatadores';
import { validarCampanha, type CamposCampanha } from '@/utils/validacoes';

const STATUS: { valor: StatusCampanha; rotulo: string }[] = [
  { valor: 'Ativa', rotulo: 'Ativa' },
  { valor: 'Concluida', rotulo: 'Concluída' },
  { valor: 'Cancelada', rotulo: 'Cancelada' },
];

export default function FormularioCampanha() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { comToken } = useAuth();
  const editando = Boolean(id);

  const [campanha, setCampanha] = useState<Campanha | null>(null);
  const [carregando, setCarregando] = useState(editando);
  const [valores, setValores] = useState<Record<CamposCampanha, string>>({
    titulo: '',
    descricao: '',
    dataInicio: paraCampoData(new Date()),
    dataFim: paraCampoData(adicionarDias(new Date(), 30)),
    meta: '',
  });
  const [status, setStatus] = useState<StatusCampanha>('Ativa');
  const [erros, setErros] = useState<Partial<Record<CamposCampanha, string>>>({});
  const [mensagem, setMensagem] = useState<{ tipo: 'erro' | 'sucesso'; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    comToken((token) => campanhas.obter(token, id))
      .then((c) => {
        setCampanha(c);
        setStatus(c.status);
        setValores({
          titulo: c.titulo,
          descricao: c.descricao,
          dataInicio: paraCampoData(c.dataInicio),
          dataFim: paraCampoData(c.dataFim),
          meta: String(c.metaFinanceira).replace('.', ','),
        });
      })
      .catch((e) => setMensagem({ tipo: 'erro', texto: mensagemDeErro(e) }))
      .finally(() => setCarregando(false));
  }, [id, comToken]);

  const alterar = (campo: CamposCampanha) => (texto: string) =>
    setValores((atual) => ({ ...atual, [campo]: campo.startsWith('data') ? mascararData(texto) : texto }));

  async function aoSalvar() {
    const validacao = validarCampanha(valores, status);
    setErros(validacao);
    if (Object.keys(validacao).length > 0) return;

    const corpo = {
      titulo: valores.titulo.trim(),
      descricao: valores.descricao.trim(),
      dataInicio: interpretarDataBr(valores.dataInicio)!.toISOString(),
      dataFim: interpretarDataBr(valores.dataFim, true)!.toISOString(),
      metaFinanceira: interpretarValor(valores.meta)!,
      status,
    };

    setSalvando(true);
    setMensagem(null);
    try {
      const salva = await comToken((token) => (id ? campanhas.atualizar(token, id, corpo) : campanhas.criar(token, corpo)));
      setCampanha(salva);
      setMensagem({ tipo: 'sucesso', texto: id ? 'Campanha atualizada.' : 'Campanha criada! Ela já aparece no painel de transparência.' });
      if (!id) router.replace({ pathname: '/campanha-form', params: { id: salva.id } });
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: mensagemDeErro(e) });
    } finally {
      setSalvando(false);
    }
  }

  async function aoAlterarStatus(novo: StatusCampanha) {
    if (!id) return;
    setSalvando(true);
    setMensagem(null);
    try {
      const atualizada = await comToken((token) => campanhas.alterarStatus(token, id, novo));
      setCampanha(atualizada);
      setStatus(atualizada.status);
      setMensagem({ tipo: 'sucesso', texto: `Status alterado para ${atualizada.status}.` });
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: mensagemDeErro(e) });
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <Carregando />;

  return (
    <Tela>
      <Stack.Screen options={{ title: editando ? 'Editar campanha' : 'Nova campanha' }} />
      {mensagem ? <Aviso tipo={mensagem.tipo} mensagem={mensagem.texto} /> : null}

      {campanha ? (
        <Cartao>
          <View style={estilos.resumo}>
            <ChipStatus status={campanha.status} />
            <Text style={estilos.resumoTexto}>
              {formatarMoeda(campanha.valorArrecadado)} arrecadados · {campanha.totalDoacoes} doações
            </Text>
          </View>
          <Text style={estilos.nota}>O valor arrecadado é atualizado apenas pelo serviço de processamento de doações.</Text>
        </Cartao>
      ) : null}

      <Cartao>
        <CampoTexto rotulo="Título" value={valores.titulo} onChangeText={alterar('titulo')} erro={erros.titulo} maxLength={150} />
        <CampoTexto rotulo="Descrição" value={valores.descricao} onChangeText={alterar('descricao')} erro={erros.descricao} multiline maxLength={4000} />
        <View style={estilos.linha}>
          <View style={estilos.coluna}>
            <CampoTexto rotulo="Início" value={valores.dataInicio} onChangeText={alterar('dataInicio')} erro={erros.dataInicio} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
          </View>
          <View style={estilos.coluna}>
            <CampoTexto rotulo="Término" value={valores.dataFim} onChangeText={alterar('dataFim')} erro={erros.dataFim} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
          </View>
        </View>
        <CampoTexto rotulo="Meta financeira (R$)" value={valores.meta} onChangeText={alterar('meta')} erro={erros.meta} keyboardType="decimal-pad" placeholder="10.000,00" />

        <Text style={estilos.rotulo}>Status</Text>
        <View style={estilos.segmentos}>
          {STATUS.map((s) => (
            <Pressable key={s.valor} onPress={() => setStatus(s.valor)} style={[estilos.segmento, status === s.valor ? estilos.segmentoAtivo : null]}>
              <Text style={[estilos.segmentoTexto, status === s.valor ? estilos.segmentoTextoAtivo : null]}>{s.rotulo}</Text>
            </Pressable>
          ))}
        </View>

        <Botao titulo={editando ? 'Salvar alterações' : 'Criar campanha'} icone="save-outline" aoPressionar={aoSalvar} carregando={salvando} />
      </Cartao>

      {campanha ? (
        <Cartao>
          <Text style={estilos.rotulo}>Ações rápidas</Text>
          {campanha.status !== 'Concluida' ? (
            <Botao titulo="Encerrar campanha (concluída)" icone="checkmark-done-outline" variante="secundario" aoPressionar={() => aoAlterarStatus('Concluida')} desabilitado={salvando} />
          ) : null}
          {campanha.status !== 'Cancelada' ? (
            <Botao titulo="Cancelar campanha" icone="close-circle-outline" variante="perigo" aoPressionar={() => aoAlterarStatus('Cancelada')} desabilitado={salvando} />
          ) : null}
          {campanha.status !== 'Ativa' ? (
            <Botao titulo="Reativar campanha" icone="refresh-outline" variante="secundario" aoPressionar={() => aoAlterarStatus('Ativa')} desabilitado={salvando} />
          ) : null}
          <Botao titulo="Ver página pública" icone="eye-outline" variante="secundario" aoPressionar={() => router.push(`/campanha/${campanha.id}`)} />
        </Cartao>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  resumo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm, flexWrap: 'wrap' },
  resumoTexto: { fontSize: fonte.normal, color: cores.texto, fontWeight: '600' },
  nota: { fontSize: fonte.pequena, color: cores.textoSecundario },
  linha: { flexDirection: 'row', gap: espaco.sm },
  coluna: { flex: 1 },
  rotulo: { fontSize: fonte.normal, fontWeight: '600', color: cores.texto },
  segmentos: { flexDirection: 'row', borderRadius: raio.md, borderWidth: 1, borderColor: cores.primaria, overflow: 'hidden' },
  segmento: { flex: 1, paddingVertical: espaco.sm, alignItems: 'center', backgroundColor: cores.superficie },
  segmentoAtivo: { backgroundColor: cores.primaria },
  segmentoTexto: { color: cores.primaria, fontWeight: '600' },
  segmentoTextoAtivo: { color: cores.branco },
});
