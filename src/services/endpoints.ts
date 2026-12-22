import { requisitar } from '@/services/api';
import type {
  CadastroDoadorRequest,
  Campanha,
  CampanhaRequest,
  CampanhaTransparencia,
  DashboardCampanha,
  DashboardDoador,
  DashboardGestor,
  DashboardPublico,
  Doador,
  DoacaoRecebida,
  StatusCampanha,
  TokenResponse,
} from '@/types/api';

export const autenticacao = {
  login: (email: string, senha: string) =>
    requisitar<TokenResponse>('POST', '/api/auth/login', { corpo: { email, senha } }),
  renovar: (refreshToken: string) =>
    requisitar<TokenResponse>('POST', '/api/auth/refresh', { corpo: { refreshToken } }),
};

export const doadores = {
  cadastrar: (dados: CadastroDoadorRequest) =>
    requisitar<Doador>('POST', '/api/doadores', { corpo: dados }),
  meuPerfil: (token: string) => requisitar<Doador>('GET', '/api/doadores/me', { token }),
};

export const campanhas = {
  listar: (token: string, status?: StatusCampanha) =>
    requisitar<Campanha[]>('GET', `/api/campanhas${status ? `?status=${status}` : ''}`, { token }),
  obter: (token: string, id: string) => requisitar<Campanha>('GET', `/api/campanhas/${id}`, { token }),
  criar: (token: string, dados: CampanhaRequest) =>
    requisitar<Campanha>('POST', '/api/campanhas', { token, corpo: dados }),
  atualizar: (token: string, id: string, dados: CampanhaRequest) =>
    requisitar<Campanha>('PUT', `/api/campanhas/${id}`, { token, corpo: dados }),
  alterarStatus: (token: string, id: string, status: StatusCampanha) =>
    requisitar<Campanha>('PATCH', `/api/campanhas/${id}/status`, { token, corpo: { status } }),
};

export const transparencia = {
  listar: () => requisitar<CampanhaTransparencia[]>('GET', '/api/transparencia/campanhas'),
  obter: (id: string) => requisitar<CampanhaTransparencia>('GET', `/api/transparencia/campanhas/${id}`),
};

export const doacoes = {
  enviar: (token: string, idCampanha: string, valorDoacao: number) =>
    requisitar<DoacaoRecebida>('POST', '/api/doacoes', { token, corpo: { idCampanha, valorDoacao } }),
};

export const dashboards = {
  publico: () => requisitar<DashboardPublico>('GET', '/api/dashboard/publico'),
  campanha: (id: string) => requisitar<DashboardCampanha>('GET', `/api/dashboard/campanhas/${id}`),
  gestor: (token: string) => requisitar<DashboardGestor>('GET', '/api/dashboard/gestor', { token }),
  doador: (token: string) => requisitar<DashboardDoador>('GET', '/api/dashboard/doador', { token }),
};
