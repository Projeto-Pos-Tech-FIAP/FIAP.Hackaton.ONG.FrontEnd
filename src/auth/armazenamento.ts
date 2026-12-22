import * as SecureStore from 'expo-secure-store';

const CHAVE = 'conexao-solidaria.sessao';

const ehWeb = process.env.EXPO_OS === 'web';

export async function lerSessaoSalva(): Promise<string | null> {
  if (ehWeb) {
    try {
      return globalThis.localStorage?.getItem(CHAVE) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(CHAVE);
}

export async function salvarSessao(valor: string): Promise<void> {
  if (ehWeb) {
    try {
      globalThis.localStorage?.setItem(CHAVE, valor);
    } catch {
      return;
    }
    return;
  }
  await SecureStore.setItemAsync(CHAVE, valor);
}

export async function apagarSessao(): Promise<void> {
  if (ehWeb) {
    try {
      globalThis.localStorage?.removeItem(CHAVE);
    } catch {
      return;
    }
    return;
  }
  await SecureStore.deleteItemAsync(CHAVE);
}
