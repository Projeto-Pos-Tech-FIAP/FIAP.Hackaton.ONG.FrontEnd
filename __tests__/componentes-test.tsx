import { fireEvent, render, screen } from '@testing-library/react-native';

import { CartaoCampanha, ChipStatus, GraficoBarras } from '@/components/dominio';
import { BarraProgresso, Botao } from '@/components/ui';
import type { CampanhaProgresso } from '@/types/api';

const campanha: CampanhaProgresso = {
  id: 'c1',
  titulo: 'Natal Solidário',
  status: 'Ativa',
  metaFinanceira: 10000,
  valorArrecadado: 2500,
  percentualAtingido: 25,
  totalDoacoes: 7,
  dataFim: '2026-12-31T23:59:59Z',
  diasRestantes: 9,
};

describe('componentes', () => {
  it('CartaoCampanha mostra título, valores e permite doar', async () => {
    const aoDoar = jest.fn();
    await render(<CartaoCampanha campanha={campanha} aoDoar={aoDoar} />);

    expect(screen.getByText('Natal Solidário')).toBeTruthy();
    expect(screen.getByText(/^R\$\s2\.500,00$/)).toBeTruthy();
    expect(screen.getByText(/^de R\$\s10\.000,00$/)).toBeTruthy();
    expect(screen.getByText('7 doações')).toBeTruthy();
    expect(screen.getByText('Faltam 9 dias')).toBeTruthy();

    fireEvent.press(screen.getByText('Doar'));
    expect(aoDoar).toHaveBeenCalledTimes(1);
  });

  it('CartaoCampanha cancelada não oferece o botão de doar', async () => {
    await render(<CartaoCampanha campanha={{ ...campanha, status: 'Cancelada' }} aoDoar={jest.fn()} />);

    expect(screen.queryByText('Doar')).toBeNull();
    expect(screen.getByText('Cancelada')).toBeTruthy();
  });

  it('ChipStatus traduz o status da doação', async () => {
    await render(<ChipStatus status="Recebida" />);
    expect(screen.getByText('Em processamento')).toBeTruthy();
  });

  it('BarraProgresso limita o preenchimento a 100%', async () => {
    await render(<BarraProgresso percentual={180} />);
    expect(screen.getByTestId('barra-preenchida')).toHaveStyle({ width: '100%' });
  });

  it('Botao desabilitado não dispara a ação', async () => {
    const acao = jest.fn();
    await render(<Botao titulo="Salvar" aoPressionar={acao} desabilitado />);

    fireEvent.press(screen.getByText('Salvar'));
    expect(acao).not.toHaveBeenCalled();
  });

  it('GraficoBarras mostra o total do período', async () => {
    await render(
      <GraficoBarras
        dados={[
          { dia: '2026-12-20', valor: 100, quantidade: 1 },
          { dia: '2026-12-21', valor: 0, quantidade: 0 },
          { dia: '2026-12-22', valor: 50.5, quantidade: 2 },
        ]}
      />,
    );
    expect(screen.getByText('Últimos 3 dias')).toBeTruthy();
    expect(screen.getByText(/^Total R\$\s150,50$/)).toBeTruthy();
  });
});
