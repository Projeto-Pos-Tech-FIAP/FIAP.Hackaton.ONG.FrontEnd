import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { ApiError } from '@/services/api';

export interface EstadoCarregamento<T> {
  dados: T | null;
  carregando: boolean;
  atualizando: boolean;
  erro: string | null;
  recarregar: () => Promise<void>;
}

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError) return erro.message;
  if (erro instanceof Error) return erro.message;
  return 'Ocorreu um erro inesperado.';
}

export function useCarregamento<T>(carregar: () => Promise<T>): EstadoCarregamento<T> {
  const [dados, setDados] = useState<T | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const jaCarregou = useRef(false);

  const executar = useCallback(
    async (manual: boolean) => {
      if (manual) setAtualizando(true);
      else if (!jaCarregou.current) setCarregando(true);
      try {
        setDados(await carregar());
        setErro(null);
        jaCarregou.current = true;
      } catch (e) {
        setErro(mensagemDeErro(e));
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    [carregar],
  );

  useFocusEffect(
    useCallback(() => {
      executar(false);
    }, [executar]),
  );

  const recarregar = useCallback(() => executar(true), [executar]);

  return { dados, carregando, atualizando, erro, recarregar };
}
