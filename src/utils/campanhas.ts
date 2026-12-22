import type { Campanha, CampanhaProgresso } from '@/types/api';

export function paraProgresso(campanha: Campanha, agora = Date.now()): CampanhaProgresso {
  return {
    id: campanha.id,
    titulo: campanha.titulo,
    status: campanha.status,
    metaFinanceira: campanha.metaFinanceira,
    valorArrecadado: campanha.valorArrecadado,
    percentualAtingido: campanha.percentualAtingido,
    totalDoacoes: campanha.totalDoacoes,
    dataFim: campanha.dataFim,
    diasRestantes: Math.max(0, Math.ceil((new Date(campanha.dataFim).getTime() - agora) / 86_400_000)),
  };
}
