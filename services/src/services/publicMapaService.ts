import { calcularIqaCetesb } from '../lib/cetesbIqa.js';
import { indicativoConama } from '../lib/conamaClasse.js';
import * as mapaService from './mapaService.js';

function roundCoord(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function getPublicMapa(query: Record<string, unknown>) {
  const full = (await mapaService.getMapa(query)) as {
    type: string;
    features: Array<{
      type: string;
      geometry: { type: string; coordinates: number[] | null };
      properties: Record<string, unknown>;
    }>;
  };

  return {
    type: full.type,
    features: full.features.map((f) => ({
      type: f.type,
      geometry: f.geometry?.coordinates
        ? {
            type: f.geometry.type,
            coordinates: [
              roundCoord(f.geometry.coordinates[0]!),
              roundCoord(f.geometry.coordinates[1]!),
            ],
          }
        : f.geometry,
      properties: {
        rioNome: f.properties.rioNome,
        ...calcularDeMedias(
          (f.properties.medias as Array<{ chave: string; media: number | null }>) || []
        ),
      },
    })),
  };
}

function calcularDeMedias(medias: Array<{ chave: string; media: number | null }>) {
  const medidas = medias
    .filter((m) => m.media != null)
    .map((m) => ({ chave: m.chave, valor: m.media as number }));
  const iqa = calcularIqaCetesb(medidas);
  const conama = indicativoConama(medidas);
  return {
    iqa: iqa.iqa,
    categoria: iqa.categoria,
    categoriaLabel: iqa.categoriaLabel,
    conamaClasse: conama.classe,
    conamaRotulo: conama.rotulo,
  };
}
