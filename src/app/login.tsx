import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useAuth } from '@/auth/AuthContext';
import { Aviso, Botao, Cartao, CampoTexto, Tela } from '@/components/ui';
import { mensagemDeErro } from '@/hooks/useCarregamento';
import { cores, fonte } from '@/theme/theme';

export default function Login() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function aoEntrar() {
    if (!email.trim() || !senha) {
      setErro('Informe e-mail e senha.');
      return;
    }
    setEnviando(true);
    setErro(null);
    try {
      await entrar(email.trim(), senha);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Cartao>
        <Text style={estilos.titulo}>Bem-vindo de volta</Text>
        <Text style={estilos.subtitulo}>Doadores e gestores da ONG entram com o mesmo acesso.</Text>
        {erro ? <Aviso mensagem={erro} /> : null}
        <CampoTexto
          rotulo="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="voce@email.com"
        />
        <CampoTexto
          rotulo="Senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          autoComplete="password"
          placeholder="Sua senha"
          onSubmitEditing={aoEntrar}
        />
        <Botao titulo="Entrar" icone="log-in-outline" aoPressionar={aoEntrar} carregando={enviando} />
        <Pressable onPress={() => router.replace('/cadastro')} accessibilityRole="link">
          <Text style={estilos.link}>Ainda não tem conta? Cadastre-se como doador</Text>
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
