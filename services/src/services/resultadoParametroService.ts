import * as resultadoParametroRepository from '../repositories/resultadoParametroRepository.js';
import * as coletaRepository from '../repositories/coletaRepository.js';
import { NotFoundError } from '../utils/errors.js';
import type { ResultadoParametroRow } from '../repositories/resultadoParametroRepository.js';

export async function listByColeta(coletaId: number): Promise<{
  coleta: { id: number; data_coleta: Date | string; ponto: string; rio: string };
  resultados: ResultadoParametroRow[];
}> {
  const c = await coletaRepository.findById(coletaId);
  if (!c) throw new NotFoundError('Coleta não encontrada');
  const rows = await resultadoParametroRepository.findByColetaId(coletaId);
  return {
    coleta: {
      id: c.id,
      data_coleta: c.data_coleta,
      ponto: String(c.identificador ?? ''),
      rio: String(c.rio_nome ?? ''),
    },
    resultados: rows,
  };
}

