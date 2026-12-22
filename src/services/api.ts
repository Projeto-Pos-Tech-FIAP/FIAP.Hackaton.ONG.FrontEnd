import { API_URL } from '@/config/env';

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
  message?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly detalhes: string[];

  constructor(status: number, mensagem: string, detalhes: string[] = []) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.detalhes = detalhes;
  }
}

const mensagensPorStatus: Record<number, string> = {
  401: 'Sua sessão expirou ou as credenciais são inválidas.',
  403: 'Você não tem permissão para esta ação.',
  404: 'Recurso não encontrado.',
  409: 'Esse registro já existe.',
  429: 'Muitas tentativas. Aguarde um minuto e tente de novo.',
  503: 'Serviço temporariamente indisponível. Tente novamente em instantes.',
};

export function extrairErro(status: number, corpo: unknown): ApiError {
  const problema = (corpo ?? {}) as ProblemDetails;
  const detalhes = problema.errors ? Object.values(problema.errors).flat() : [];
  const mensagem =
    detalhes[0] ??
    problema.detail ??
    problema.message ??
    mensagensPorStatus[status] ??
    problema.title ??
    `Erro inesperado (${status}).`;
  return new ApiError(status, mensagem, detalhes);
}

export async function requisitar<T>(
  metodo: Metodo,
  caminho: string,
  opcoes: { corpo?: unknown; token?: string | null; baseUrl?: string } = {},
): Promise<T> {
  const cabecalhos: Record<string, string> = { Accept: 'application/json' };
  if (opcoes.corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (opcoes.token) cabecalhos.Authorization = `Bearer ${opcoes.token}`;

  let resposta: Response;
  try {
    resposta = await fetch(`${opcoes.baseUrl ?? API_URL}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    });
  } catch {
    throw new ApiError(0, `Não foi possível conectar ao servidor (${opcoes.baseUrl ?? (API_URL || 'mesma origem')}).`);
  }

  const texto = await resposta.text();
  let corpo: unknown = null;
  if (texto) {
    try {
      corpo = JSON.parse(texto);
    } catch {
      corpo = { message: texto };
    }
  }

  if (!resposta.ok) throw extrairErro(resposta.status, corpo);
  return corpo as T;
}
