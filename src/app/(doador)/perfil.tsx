import { useCallback } from 'react';

import { useAuth } from '@/auth/AuthContext';
import { Aviso, Cartao, Carregando, Tela } from '@/components/ui';
import { useCarregamento } from '@/hooks/useCarregamento';
import { BotaoSair, LinhaPerfil } from '@/screens/Conta';
import { doadores } from '@/services/endpoints';
import { formatarData } from '@/utils/formatadores';

export default function PerfilDoador() {
  const { comToken } = useAuth();
  const carregar = useCallback(() => comToken((token) => doadores.meuPerfil(token)), [comToken]);
  const { dados, carregando, erro, recarregar } = useCarregamento(carregar);

  if (carregando && !dados) return <Carregando />;

  return (
    <Tela>
      {erro ? <Aviso mensagem={erro} aoTentarNovamente={recarregar} /> : null}
      {dados ? (
        <Cartao>
          <LinhaPerfil rotulo="Nome" valor={dados.nomeCompleto} />
          <LinhaPerfil rotulo="E-mail" valor={dados.email} />
          <LinhaPerfil rotulo="CPF" valor={dados.cpfMascarado} />
          <LinhaPerfil rotulo="Doador desde" valor={formatarData(dados.cadastradoEm)} />
          <LinhaPerfil rotulo="Perfil de acesso" valor="Doador" />
        </Cartao>
      ) : null}
      <BotaoSair />
    </Tela>
  );
}
