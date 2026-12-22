export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

export function mascararCpf(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function digitoVerificador(numeros: number[], tamanho: number): number {
  let soma = 0;
  for (let i = 0; i < tamanho; i++) soma += numeros[i] * (tamanho + 1 - i);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function cpfValido(valor: string): boolean {
  const d = somenteDigitos(valor);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const numeros = d.split('').map(Number);
  return numeros[9] === digitoVerificador(numeros, 9) && numeros[10] === digitoVerificador(numeros, 10);
}
