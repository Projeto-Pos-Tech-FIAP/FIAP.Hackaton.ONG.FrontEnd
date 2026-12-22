import { router } from 'expo-router';

import { CartaoCampanha, LinhaDoacao } from '@/components/dominio';
import { Aviso, Cartao, Carregando, EstadoVazio, GradeIndicadores, Indicador, Secao } from '@/components/ui';
import { cores } from '@/theme/theme';
import type { DashboardPublico } from '@/types/api';
import { formatarMoeda, formatarNumero } from '@/utils/formatadores';

export function PainelTransparencia({
  dados,
  carregando,
  erro,
  aoTentarNovamente,
  aoDoar,
}: {
  dados: DashboardPublico | null;
  carregando: boolean;
  erro: string | null;
  aoTentarNovamente: () => void;
  aoDoar?: (campanhaId: string) => void;
}) {
  if (carregando && !dados) return <Carregando texto="Carregando o painel de transparência..." />;
  if (erro && !dados) return <Aviso mensagem={erro} aoTentarNovamente={aoTentarNovamente} />;
  if (!dados) return null;

  return (
    <>
      {erro ? <Aviso mensagem={erro} aoTentarNovamente={aoTentarNovamente} /> : null}

      <GradeIndicadores>
        <Indicador rotulo="Total arrecadado" valor={formatarMoeda(dados.totalArrecadado)} icone="cash-outline" />
        <Indicador rotulo="Doações confirmadas" valor={formatarNumero(dados.totalDoacoes)} icone="heart-outline" cor={cores.destaque} />
        <Indicador rotulo="Doadores que contribuíram" valor={formatarNumero(dados.doadoresQueContribuiram)} icone="people-outline" cor={cores.info} />
        <Indicador rotulo="Campanhas ativas" valor={formatarNumero(dados.campanhasAtivas)} icone="megaphone-outline" cor={cores.sucesso} />
      </GradeIndicadores>

      <Secao titulo="Campanhas ativas">
        {dados.campanhas.length === 0 ? (
          <EstadoVazio icone="megaphone-outline" texto="Nenhuma campanha ativa no momento." />
        ) : (
          dados.campanhas.map((campanha) => (
            <CartaoCampanha
              key={campanha.id}
              campanha={campanha}
              aoAbrir={() => router.push(`/campanha/${campanha.id}`)}
              aoDoar={aoDoar ? () => aoDoar(campanha.id) : undefined}
            />
          ))
        )}
      </Secao>

      <Secao titulo="Últimas doações">
        <Cartao>
          {dados.ultimasDoacoes.length === 0 ? (
            <EstadoVazio icone="time-outline" texto="As doações processadas aparecem aqui." />
          ) : (
            dados.ultimasDoacoes.map((d) => (
              <LinhaDoacao key={d.id} doador={d.doador} campanha={d.campanha} valor={d.valor} status={d.status} data={d.data} />
            ))
          )}
        </Cartao>
      </Secao>
    </>
  );
}
