import { indicativoConama } from './conamaClasse.js';
import {
  avaliarColeta,
  type IndicadorValor,
} from './qualidadeScore.js';

export type ResumoQualidade = {
  classificacao: string | null;
  classificacaoChave: 'otima' | 'boa' | 'regular' | 'ruim' | 'pessima' | null;
  titulo: string;
  descricao: string;
  destaques: string[];
  alertas: string[];
};

function fmt(val: number, unidade: string | null): string {
  const n = val.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return unidade ? `${n} ${unidade}` : n;
}

export function gerarResumoQualidade(
  identificador: string,
  indicadores: IndicadorValor[]
): ResumoQualidade {
  const avaliacao = avaliarColeta(indicadores);
  const avaliados = avaliacao.indicadores;
  const nota = avaliacao.iqa;
  const cls = avaliacao.categoria;
  const label = avaliacao.categoriaLabel;

  const alertas = avaliados.filter((a) => a.status === 'Alerta');
  const normais = avaliados.filter((a) => a.status === 'Normal');

  const destaques: string[] = [];
  for (const n of normais.slice(0, 3)) {
    destaques.push(
      `${n.nome} (${fmt(n.valor, n.unidade)}) está dentro dos parâmetros de referência.`
    );
  }

  const alertasTexto: string[] = alertas.map(
    (a) =>
      `${a.nome}: ${fmt(a.valor, a.unidade)} — fora do intervalo recomendado.`
  );

  const conama = indicativoConama(indicadores);
  let descricao =
    nota == null || !label
      ? `Não foi possível calcular o IQA da CETESB no ponto ${identificador} porque falta parâmetro da curva. `
      : `O IQA da CETESB no ponto ${identificador} é ${nota.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}, categoria ${label}. A temperatura de equilíbrio não entra no índice e o peso dela foi redistribuído. `;

  if (conama.rotulo) {
    descricao += `Para os parâmetros medidos, o indicativo da Resolução CONAMA nº 357/2005 é ${conama.rotulo}. `;
  }

  if (alertas.length === 0) {
    descricao +=
      'Nenhum parâmetro medido com limite na classe 2 ficou fora desse limite.';
  } else {
    descricao += `${alertas.length} parâmetro(s) ficaram fora do limite da classe 2.`;
  }

  if (indicadores.length === 0) {
    descricao = `Não há medições registradas para o ponto ${identificador}. Importe dados ou aguarde novas coletas.`;
  }

  return {
    classificacao: label,
    classificacaoChave: cls,
    titulo: label ? `Qualidade ${label}` : 'Qualidade sem índice',
    descricao,
    destaques,
    alertas: alertasTexto,
  };
}
