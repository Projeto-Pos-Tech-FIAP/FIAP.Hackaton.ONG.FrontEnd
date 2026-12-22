import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cores, espaco, fonte, raio, sombra } from '@/theme/theme';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

export function Tela({
  children,
  atualizando = false,
  aoAtualizar,
  semTopo = true,
}: {
  children: ReactNode;
  atualizando?: boolean;
  aoAtualizar?: () => void;
  semTopo?: boolean;
}) {
  return (
    <SafeAreaView style={estilos.tela} edges={semTopo ? ['left', 'right'] : ['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          aoAtualizar ? <RefreshControl refreshing={atualizando} onRefresh={aoAtualizar} tintColor={cores.primaria} /> : undefined
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  return <View style={[estilos.cartao, estilo]}>{children}</View>;
}

export function Secao({ titulo, acao, children }: { titulo: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <View style={estilos.secao}>
      <View style={estilos.secaoCabecalho}>
        <Text style={estilos.secaoTitulo}>{titulo}</Text>
        {acao}
      </View>
      {children}
    </View>
  );
}

export function Indicador({
  rotulo,
  valor,
  icone,
  cor = cores.primaria,
}: {
  rotulo: string;
  valor: string;
  icone: NomeIcone;
  cor?: string;
}) {
  return (
    <View style={estilos.indicador}>
      <View style={[estilos.indicadorIcone, { backgroundColor: `${cor}1A` }]}>
        <Ionicons name={icone} size={18} color={cor} />
      </View>
      <Text style={estilos.indicadorValor} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text style={estilos.indicadorRotulo} numberOfLines={2}>
        {rotulo}
      </Text>
    </View>
  );
}

export function GradeIndicadores({ children }: { children: ReactNode }) {
  return <View style={estilos.grade}>{children}</View>;
}

export function BarraProgresso({ percentual, cor = cores.primaria }: { percentual: number; cor?: string }) {
  const largura = Math.max(0, Math.min(100, percentual));
  return (
    <View style={estilos.barraFundo} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: largura }}>
      <View testID="barra-preenchida" style={[estilos.barraPreenchida, { width: `${largura}%`, backgroundColor: cor }]} />
    </View>
  );
}

const variantesBotao = {
  primario: { fundo: cores.primaria, texto: cores.branco, borda: cores.primaria },
  secundario: { fundo: cores.superficie, texto: cores.primaria, borda: cores.primaria },
  perigo: { fundo: cores.superficie, texto: cores.perigo, borda: cores.perigo },
  destaque: { fundo: cores.destaque, texto: cores.texto, borda: cores.destaque },
};

export function Botao({
  titulo,
  aoPressionar,
  variante = 'primario',
  carregando = false,
  desabilitado = false,
  icone,
}: {
  titulo: string;
  aoPressionar: () => void;
  variante?: keyof typeof variantesBotao;
  carregando?: boolean;
  desabilitado?: boolean;
  icone?: NomeIcone;
}) {
  const estilo = variantesBotao[variante];
  const inativo = desabilitado || carregando;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inativo }}
      onPress={aoPressionar}
      disabled={inativo}
      style={({ pressed }) => [
        estilos.botao,
        { backgroundColor: estilo.fundo, borderColor: estilo.borda, opacity: inativo ? 0.6 : pressed ? 0.85 : 1 },
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={estilo.texto} />
      ) : (
        <View style={estilos.botaoConteudo}>
          {icone ? <Ionicons name={icone} size={18} color={estilo.texto} /> : null}
          <Text style={[estilos.botaoTexto, { color: estilo.texto }]}>{titulo}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function CampoTexto({ rotulo, erro, ...props }: TextInputProps & { rotulo: string; erro?: string | null }) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.campoRotulo}>{rotulo}</Text>
      <TextInput
        placeholderTextColor={cores.textoSecundario}
        style={[estilos.campoEntrada, props.multiline ? estilos.campoMultilinha : null, erro ? estilos.campoComErro : null]}
        {...props}
      />
      {erro ? <Text style={estilos.campoErro}>{erro}</Text> : null}
    </View>
  );
}

export function Carregando({ texto = 'Carregando...' }: { texto?: string }) {
  return (
    <View style={estilos.centro}>
      <ActivityIndicator size="large" color={cores.primaria} />
      <Text style={estilos.textoSecundario}>{texto}</Text>
    </View>
  );
}

export function Aviso({
  mensagem,
  tipo = 'erro',
  aoTentarNovamente,
}: {
  mensagem: string;
  tipo?: 'erro' | 'sucesso' | 'info';
  aoTentarNovamente?: () => void;
}) {
  const paleta = {
    erro: { fundo: cores.perigoClaro, texto: cores.perigo, icone: 'alert-circle' as NomeIcone },
    sucesso: { fundo: cores.sucessoClaro, texto: cores.sucesso, icone: 'checkmark-circle' as NomeIcone },
    info: { fundo: cores.infoClaro, texto: cores.info, icone: 'information-circle' as NomeIcone },
  }[tipo];
  return (
    <View style={[estilos.aviso, { backgroundColor: paleta.fundo }]} accessibilityRole="alert">
      <Ionicons name={paleta.icone} size={20} color={paleta.texto} />
      <Text style={[estilos.avisoTexto, { color: paleta.texto }]}>{mensagem}</Text>
      {aoTentarNovamente ? (
        <Pressable onPress={aoTentarNovamente} accessibilityRole="button">
          <Text style={[estilos.avisoAcao, { color: paleta.texto }]}>Tentar de novo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EstadoVazio({ icone, texto }: { icone: NomeIcone; texto: string }) {
  return (
    <View style={estilos.vazio}>
      <Ionicons name={icone} size={32} color={cores.textoSecundario} />
      <Text style={estilos.textoSecundario}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.lg, gap: espaco.lg, paddingBottom: espaco.xxl, width: '100%', maxWidth: 720, alignSelf: 'center' },
  cartao: { backgroundColor: cores.superficie, borderRadius: raio.lg, padding: espaco.lg, gap: espaco.sm, ...sombra },
  secao: { gap: espaco.sm },
  secaoCabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  secaoTitulo: { fontSize: fonte.media, fontWeight: '700', color: cores.texto },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  indicador: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    padding: espaco.md,
    gap: espaco.xs,
    ...sombra,
  },
  indicadorIcone: { width: 32, height: 32, borderRadius: raio.pill, alignItems: 'center', justifyContent: 'center' },
  indicadorValor: { fontSize: fonte.grande, fontWeight: '700', color: cores.texto },
  indicadorRotulo: { fontSize: fonte.pequena, color: cores.textoSecundario },
  barraFundo: { height: 10, borderRadius: raio.pill, backgroundColor: cores.borda, overflow: 'hidden' },
  barraPreenchida: { height: '100%', borderRadius: raio.pill },
  botao: { minHeight: 48, borderRadius: raio.md, borderWidth: 1.5, paddingHorizontal: espaco.lg, alignItems: 'center', justifyContent: 'center' },
  botaoConteudo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  botaoTexto: { fontSize: fonte.media, fontWeight: '700' },
  campo: { gap: espaco.xs },
  campoRotulo: { fontSize: fonte.normal, fontWeight: '600', color: cores.texto },
  campoEntrada: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: espaco.md,
    fontSize: fonte.media,
    color: cores.texto,
    backgroundColor: cores.superficie,
  },
  campoMultilinha: { minHeight: 110, paddingTop: espaco.md, textAlignVertical: 'top' },
  campoComErro: { borderColor: cores.perigo },
  campoErro: { fontSize: fonte.pequena, color: cores.perigo },
  centro: { alignItems: 'center', justifyContent: 'center', gap: espaco.md, paddingVertical: espaco.xxl },
  textoSecundario: { fontSize: fonte.normal, color: cores.textoSecundario, textAlign: 'center' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm, padding: espaco.md, borderRadius: raio.md },
  avisoTexto: { flex: 1, fontSize: fonte.normal },
  avisoAcao: { fontWeight: '700', fontSize: fonte.normal },
  vazio: { alignItems: 'center', gap: espaco.sm, paddingVertical: espaco.xl },
});
