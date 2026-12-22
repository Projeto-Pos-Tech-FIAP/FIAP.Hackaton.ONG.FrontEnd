const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = new Intl.NumberFormat('pt-BR');

export function formatarMoeda(valor: number): string {
  return moeda.format(valor ?? 0);
}

export function formatarNumero(valor: number): string {
  return numero.format(valor ?? 0);
}

export function formatarPercentual(valor: number): string {
  return `${(valor ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

function data(valor: string | Date): Date {
  return valor instanceof Date ? valor : new Date(valor);
}

export function formatarData(valor: string | Date): string {
  const d = data(valor);
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${d.getFullYear()}`;
}

export function formatarDataHora(valor: string | Date): string {
  const d = data(valor);
  const hora = String(d.getHours()).padStart(2, '0');
  const minuto = String(d.getMinutes()).padStart(2, '0');
  return `${formatarData(d)} ${hora}:${minuto}`;
}

export function descreverPrazo(diasRestantes: number): string {
  if (diasRestantes <= 0) return 'Encerra hoje';
  if (diasRestantes === 1) return 'Falta 1 dia';
  return `Faltam ${diasRestantes} dias`;
}

export function interpretarValor(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.-]/g, '').trim();
  if (!limpo) return null;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  const valor = Number(normalizado);
  return Number.isFinite(valor) ? Math.round(valor * 100) / 100 : null;
}
