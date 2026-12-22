import { papelDoUsuario } from '@/auth/AuthContext';
import { paraProgresso } from '@/utils/campanhas';
import { cpfValido, mascararCpf, somenteDigitos } from '@/utils/cpf';
import { interpretarDataBr, mascararData, paraCampoData } from '@/utils/datas';
import { descreverPrazo, formatarMoeda, formatarPercentual, interpretarValor } from '@/utils/formatadores';
import { validarCadastro, validarCampanha } from '@/utils/validacoes';

const semEspacosEspeciais = (texto: string) => texto.replace(/\s/g, ' ');

describe('cpf', () => {
  it.each(['529.982.247-25', '52998224725', '111.444.777-35'])('aceita CPF válido %s', (cpf) => {
    expect(cpfValido(cpf)).toBe(true);
  });

  it.each(['529.982.247-24', '111.111.111-11', '123', ''])('recusa CPF inválido "%s"', (cpf) => {
    expect(cpfValido(cpf)).toBe(false);
  });

  it('aplica a máscara enquanto o usuário digita', () => {
    expect(mascararCpf('529')).toBe('529');
    expect(mascararCpf('5299822')).toBe('529.982.2');
    expect(mascararCpf('52998224725999')).toBe('529.982.247-25');
    expect(somenteDigitos('529.982.247-25')).toBe('52998224725');
  });
});

describe('formatadores', () => {
  it('formata moeda em reais', () => {
    expect(semEspacosEspeciais(formatarMoeda(1234.5))).toBe('R$ 1.234,50');
  });

  it('formata percentual com uma casa', () => {
    expect(formatarPercentual(33.333)).toBe('33,3%');
  });

  it.each([
    ['50', 50],
    ['1.234,56', 1234.56],
    ['R$ 99,90', 99.9],
    ['10.5', 10.5],
    ['', null],
    ['abc', null],
  ])('interpreta "%s" como %p', (texto, esperado) => {
    expect(interpretarValor(texto)).toBe(esperado);
  });

  it('descreve o prazo restante', () => {
    expect(descreverPrazo(0)).toBe('Encerra hoje');
    expect(descreverPrazo(1)).toBe('Falta 1 dia');
    expect(descreverPrazo(12)).toBe('Faltam 12 dias');
  });
});

describe('datas', () => {
  it('mascara e interpreta datas no formato brasileiro', () => {
    expect(mascararData('25122026')).toBe('25/12/2026');
    const data = interpretarDataBr('25/12/2026', true);
    expect(data?.getFullYear()).toBe(2026);
    expect(data?.getMonth()).toBe(11);
    expect(data?.getHours()).toBe(23);
  });

  it('recusa datas inexistentes', () => {
    expect(interpretarDataBr('31/02/2026')).toBeNull();
    expect(interpretarDataBr('2026-12-25')).toBeNull();
  });

  it('converte para o campo de data', () => {
    expect(paraCampoData(new Date(2027, 0, 5))).toBe('05/01/2027');
  });
});

describe('validações', () => {
  it('aceita cadastro válido', () => {
    expect(
      validarCadastro({ nome: 'Maria Souza', email: 'maria@email.com', cpf: '529.982.247-25', senha: 'Doar2026', confirmacao: 'Doar2026' }),
    ).toEqual({});
  });

  it('aponta todos os campos inválidos do cadastro', () => {
    const erros = validarCadastro({ nome: 'Maria', email: 'x', cpf: '123', senha: 'curta', confirmacao: 'outra' });
    expect(Object.keys(erros).sort()).toEqual(['confirmacao', 'cpf', 'email', 'nome', 'senha']);
  });

  it('recusa campanha ativa com término no passado e meta zero', () => {
    const hoje = new Date(2026, 11, 22);
    const erros = validarCampanha(
      { titulo: 'Natal', descricao: 'Brinquedos', dataInicio: '01/12/2026', dataFim: '10/12/2026', meta: '0' },
      'Ativa',
      hoje,
    );
    expect(erros.dataFim).toContain('passado');
    expect(erros.meta).toContain('maior que zero');
  });

  it('aceita campanha válida', () => {
    const hoje = new Date(2026, 11, 22);
    expect(
      validarCampanha({ titulo: 'Natal', descricao: 'Brinquedos', dataInicio: '22/12/2026', dataFim: '31/01/2027', meta: '10.000,00' }, 'Ativa', hoje),
    ).toEqual({});
  });
});

describe('sessão e campanhas', () => {
  it('prioriza GestorONG quando o usuário tem as duas roles', () => {
    expect(papelDoUsuario({ id: '1', nome: 'A', email: 'a@a.com', roles: ['Doador', 'GestorONG'] })).toBe('GestorONG');
    expect(papelDoUsuario({ id: '1', nome: 'A', email: 'a@a.com', roles: ['Doador'] })).toBe('Doador');
    expect(papelDoUsuario(null)).toBeNull();
  });

  it('calcula dias restantes da campanha', () => {
    const agora = new Date('2026-12-22T12:00:00Z').getTime();
    const progresso = paraProgresso(
      {
        id: 'c1',
        titulo: 'Natal',
        descricao: '',
        dataInicio: '2026-12-01T00:00:00Z',
        dataFim: '2026-12-25T12:00:00Z',
        metaFinanceira: 1000,
        status: 'Ativa',
        valorArrecadado: 250,
        totalDoacoes: 3,
        percentualAtingido: 25,
        criadaEm: '',
        atualizadaEm: '',
      },
      agora,
    );
    expect(progresso.diasRestantes).toBe(3);
    expect(progresso.percentualAtingido).toBe(25);
  });
});
