import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { Aviso, Botao, Cartao, CampoTexto, Tela } from '@/components/ui';
import { mensagemDeErro } from '@/hooks/useCarregamento';
import { doadores } from '@/services/endpoints';
import { cores, fonte } from '@/theme/theme';
import { mascararCpf } from '@/utils/cpf';
import { validarCadastro, type CamposCadastro } from '@/utils/validacoes';

export default function Cadastro() {
  const { entrar } = useAuth();
  const [valores, setValores] = useState<Record<CamposCadastro, string>>({ nome: '', email: '', cpf: '', senha: '', confirmacao: '' });
  const [erros, setErros] = useState<Partial<Record<CamposCadastro, string>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const alterar = (campo: CamposCadastro) => (texto: string) =>
    setValores((atual) => ({ ...atual, [campo]: campo === 'cpf' ? mascararCpf(texto) : texto }));

  async function aoCadastrar() {
    const validacao = validarCadastro(valores);
    setErros(validacao);
    if (Object.keys(validacao).length > 0) return;

    setEnviando(true);
    setErroGeral(null);
    try {
      await doadores.cadastrar({
        nomeCompleto: valores.nome.trim(),
        email: valores.email.trim(),
        cpf: valores.cpf,
        senha: valores.senha,
      });
      await entrar(valores.email.trim(), valores.senha);
    } catch (e) {
      setErroGeral(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Cartao>
        <Text style={estilos.titulo}>Seja um doador</Text>
        <Text style={estilos.subtitulo}>Seus dados ficam protegidos: o CPF é validado e a senha é guardada apenas como hash.</Text>
        {erroGeral ? <Aviso mensagem={erroGeral} /> : null}
        <CampoTexto rotulo="Nome completo" value={valores.nome} onChangeText={alterar('nome')} erro={erros.nome} autoComplete="name" placeholder="Maria da Silva" />
        <CampoTexto
          rotulo="E-mail"
          value={valores.email}
          onChangeText={alterar('email')}
          erro={erros.email}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="voce@email.com"
        />
        <CampoTexto rotulo="CPF" value={valores.cpf} onChangeText={alterar('cpf')} erro={erros.cpf} keyboardType="number-pad" placeholder="000.000.000-00" />
        <CampoTexto rotulo="Senha" value={valores.senha} onChangeText={alterar('senha')} erro={erros.senha} secureTextEntry placeholder="Mínimo 8 caracteres" />
        <CampoTexto
          rotulo="Confirme a senha"
          value={valores.confirmacao}
          onChangeText={alterar('confirmacao')}
          erro={erros.confirmacao}
          secureTextEntry
          onSubmitEditing={aoCadastrar}
        />
        <Botao titulo="Criar conta e entrar" icone="person-add-outline" aoPressionar={aoCadastrar} carregando={enviando} />
        <Pressable onPress={() => router.replace('/login')} accessibilityRole="link">
          <Text style={estilos.link}>Já tenho conta</Text>
        </Pressable>
      </Cartao>
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: fonte.titulo, fontWeight: '800', color: cores.texto },
  subtitulo: { fontSize: fonte.normal, color: cores.textoSecundario, marginBottom: 4 },
  link: { color: cores.primaria, fontWeight: '700', textAlign: 'center', paddingVertical: 8 },
});
