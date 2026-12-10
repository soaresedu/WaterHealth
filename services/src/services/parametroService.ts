import * as parametroRepository from '../repositories/parametroRepository.js';
import type { Parametro } from '../models/entities.js';

export async function list(): Promise<Parametro[]> {
  return parametroRepository.findAll();
}

