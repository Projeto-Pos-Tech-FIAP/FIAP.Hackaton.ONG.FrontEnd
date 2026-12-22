export type Papel = 'GestorONG' | 'Doador';

export type StatusCampanha = 'Ativa' | 'Concluida' | 'Cancelada';

export type StatusDoacao = 'Recebida' | 'Processada' | 'Rejeitada';

export interface UsuarioToken {
  id: string;
  nome: string;
  email: string;
  roles: Papel[];
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
  tokenType: string;
  usuario: UsuarioToken;
}

export interface CadastroDoadorRequest {
  nomeCompleto: string;
  email: string;
  cpf: string;
  senha: string;
}

export interface Doador {
  id: string;
  nomeCompleto: string;
  email: string;
  cpfMascarado: string;
  cadastradoEm: string;
}

export interface CampanhaRequest {
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  metaFinanceira: number;
  status: StatusCampanha;
}

export interface Campanha {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  metaFinanceira: number;
  status: StatusCampanha;
  valorArrecadado: number;
  totalDoacoes: number;
  percentualAtingido: number;
  criadaEm: string;
  atualizadaEm: string;
}

export interface CampanhaTransparencia {
  id: string;
  titulo: string;
  metaFinanceira: number;
  valorTotalArrecadado: number;
  percentualAtingido: number;
  totalDoacoes: number;
  dataFim: string;
}

export interface DoacaoRecebida {
  idDoacao: string;
  idCampanha: string;
  valorDoacao: number;
  status: string;
  recebidaEm: string;
  mensagem: string;
}

export interface CampanhaProgresso {
  id: string;
  titulo: string;
  status: StatusCampanha;
  metaFinanceira: number;
  valorArrecadado: number;
  percentualAtingido: number;
  totalDoacoes: number;
  dataFim: string;
  diasRestantes: number;
}

export interface DoacaoRecente {
  id: string;
  doador: string;
  valor: number;
  campanhaId: string;
  campanha: string;
  status: StatusDoacao;
  data: string;
}

export interface ArrecadacaoDiaria {
  dia: string;
  valor: number;
  quantidade: number;
}

export interface DashboardPublico {
  totalArrecadado: number;
  totalDoacoes: number;
  doadoresQueContribuiram: number;
  campanhasAtivas: number;
  campanhas: CampanhaProgresso[];
  ultimasDoacoes: DoacaoRecente[];
  geradoEm: string;
}

export interface DashboardCampanha {
  campanha: CampanhaProgresso;
  descricao: string;
  ultimasDoacoes: DoacaoRecente[];
  arrecadacaoUltimos30Dias: ArrecadacaoDiaria[];
  geradoEm: string;
}

export interface DashboardGestor {
  indicadores: {
    totalArrecadado: number;
    totalDoacoes: number;
    ticketMedio: number;
    doadoresCadastrados: number;
    doadoresQueDoaram: number;
    doacoesPendentes: number;
    doacoesRejeitadas: number;
    metaTotalCampanhasAtivas: number;
    arrecadadoCampanhasAtivas: number;
    percentualMetaCampanhasAtivas: number;
  };
  campanhasPorStatus: { status: StatusCampanha; quantidade: number }[];
  campanhas: CampanhaProgresso[];
  arrecadacaoUltimos30Dias: ArrecadacaoDiaria[];
  topDoadores: { nome: string; totalDoado: number; quantidade: number }[];
  encerrandoEmBreve: CampanhaProgresso[];
  ultimasDoacoes: DoacaoRecente[];
  geradoEm: string;
}

export interface DoacaoHistorico {
  id: string;
  campanhaId: string;
  campanha: string;
  valor: number;
  status: StatusDoacao;
  motivo: string | null;
  recebidaEm: string;
  processadaEm: string | null;
}

export interface DashboardDoador {
  nome: string;
  totalDoado: number;
  quantidadeDoacoes: number;
  quantidadeCampanhasApoiadas: number;
  doacoesPendentes: number;
  ultimaDoacaoEm: string | null;
  campanhasApoiadas: {
    id: string;
    titulo: string;
    status: string;
    meuTotal: number;
    minhasDoacoes: number;
    percentualAtingido: number;
  }[];
  historico: DoacaoHistorico[];
  sugestoes: CampanhaProgresso[];
  geradoEm: string;
}
