import { useAuth } from '@/auth/AuthContext';
import { Cartao, Tela } from '@/components/ui';
import { BotaoSair, LinhaPerfil } from '@/screens/Conta';

export default function ContaGestor() {
  const { sessao } = useAuth();

  return (
    <Tela>
      <Cartao>
        <LinhaPerfil rotulo="Nome" valor={sessao?.usuario.nome ?? '-'} />
        <LinhaPerfil rotulo="E-mail" valor={sessao?.usuario.email ?? '-'} />
        <LinhaPerfil rotulo="Perfil de acesso" valor="Gestor da ONG (GestorONG)" />
      </Cartao>
      <BotaoSair />
    </Tela>
  );
}
