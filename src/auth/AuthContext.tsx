import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { apagarSessao, lerSessaoSalva, salvarSessao } from '@/auth/armazenamento';
import { ApiError } from '@/services/api';
import { autenticacao } from '@/services/endpoints';
import type { Papel, TokenResponse, UsuarioToken } from '@/types/api';

interface Sessao {
  accessToken: string;
  refreshToken: string;
  expiraEm: number;
  usuario: UsuarioToken;
}

interface AuthValor {
  sessao: Sessao | null;
  papel: Papel | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
  comToken: <T>(chamada: (token: string) => Promise<T>) => Promise<T>;
}

const AuthContext = createContext<AuthValor | null>(null);

const MARGEM_EXPIRACAO_MS = 30_000;

function paraSessao(resposta: TokenResponse): Sessao {
  return {
    accessToken: resposta.accessToken,
    refreshToken: resposta.refreshToken,
    expiraEm: Date.now() + resposta.expiresIn * 1000,
    usuario: resposta.usuario,
  };
}

export function papelDoUsuario(usuario: UsuarioToken | undefined | null): Papel | null {
  if (!usuario) return null;
  if (usuario.roles.includes('GestorONG')) return 'GestorONG';
  if (usuario.roles.includes('Doador')) return 'Doador';
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const sessaoRef = useRef<Sessao | null>(null);

  const definirSessao = useCallback(async (nova: Sessao | null) => {
    sessaoRef.current = nova;
    setSessao(nova);
    if (nova) await salvarSessao(JSON.stringify(nova));
    else await apagarSessao();
  }, []);

  const renovar = useCallback(async (): Promise<Sessao | null> => {
    const atual = sessaoRef.current;
    if (!atual?.refreshToken) return null;
    try {
      const nova = paraSessao(await autenticacao.renovar(atual.refreshToken));
      await definirSessao(nova);
      return nova;
    } catch {
      await definirSessao(null);
      return null;
    }
  }, [definirSessao]);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const salva = await lerSessaoSalva();
        if (!salva || !ativo) return;
        const restaurada = JSON.parse(salva) as Sessao;
        sessaoRef.current = restaurada;
        if (restaurada.expiraEm - MARGEM_EXPIRACAO_MS > Date.now()) setSessao(restaurada);
        else await renovar();
      } catch {
        await apagarSessao();
      } finally {
        if (ativo) setCarregando(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [renovar]);

  const entrar = useCallback(
    async (email: string, senha: string) => {
      const resposta = await autenticacao.login(email, senha);
      if (!papelDoUsuario(resposta.usuario)) {
        throw new ApiError(403, 'Usuário sem perfil de acesso (GestorONG ou Doador).');
      }
      await definirSessao(paraSessao(resposta));
    },
    [definirSessao],
  );

  const sair = useCallback(() => definirSessao(null), [definirSessao]);

  const comToken = useCallback(
    async <T,>(chamada: (token: string) => Promise<T>): Promise<T> => {
      let atual = sessaoRef.current;
      if (!atual) throw new ApiError(401, 'Entre na sua conta para continuar.');

      if (atual.expiraEm - MARGEM_EXPIRACAO_MS <= Date.now()) {
        atual = await renovar();
        if (!atual) throw new ApiError(401, 'Sua sessão expirou. Entre novamente.');
      }

      try {
        return await chamada(atual.accessToken);
      } catch (erro) {
        if (!(erro instanceof ApiError) || erro.status !== 401) throw erro;
        const renovada = await renovar();
        if (!renovada) throw new ApiError(401, 'Sua sessão expirou. Entre novamente.');
        return chamada(renovada.accessToken);
      }
    },
    [renovar],
  );

  const valor = useMemo<AuthValor>(
    () => ({ sessao, papel: papelDoUsuario(sessao?.usuario), carregando, entrar, sair, comToken }),
    [sessao, carregando, entrar, sair, comToken],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValor {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return contexto;
}
