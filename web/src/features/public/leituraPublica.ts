import type { CategoriaCetesb } from './qualidadePublica';

export const LEITURA_NOTA =
  'A nota vai de 0 a 100. Quanto maior, melhor a condição geral da água naquela coleta. Ela resume várias medições juntas e não autoriza beber, nadar ou irrigar.';

export const SIGNIFICADO_CATEGORIA: Record<CategoriaCetesb, string> = {
  otima: 'Condição geral muito favorável.',
  boa: 'Condição geral favorável, com alguma restrição.',
  regular: 'Condição intermediária. Vale ver qual medição puxou a nota para baixo.',
  ruim: 'Condição geral desfavorável.',
  pessima: 'Condição geral muito desfavorável.',
};

export type ClasseLeitura = '1' | '2' | '3' | '4' | 'nenhuma';

export const LEITURA_CLASSE: Record<
  ClasseLeitura,
  { titulo: string; encaixa: string; usos: string }
> = {
  '1': {
    titulo: 'Classe 1',
    encaixa:
      'Com os parâmetros medidos, a coleta ainda cabe na classe mais exigente que a tela compara.',
    usos:
      'A resolução associa essa classe a abastecimento depois de tratamento simples, proteção da vida aquática, banho, irrigação de hortaliças e de frutas consumidas cruas, e proteção de terras indígenas.',
  },
  '2': {
    titulo: 'Classe 2',
    encaixa: 'A coleta não cabe na classe 1, mas ainda cabe na classe 2.',
    usos:
      'A resolução associa essa classe a abastecimento depois de tratamento convencional, banho, irrigação de hortaliças e frutas, parques e jardins com contato do público, aquicultura e pesca.',
  },
  '3': {
    titulo: 'Classe 3',
    encaixa: 'A coleta só passa a caber a partir da classe 3.',
    usos:
      'A resolução associa essa classe a abastecimento depois de tratamento mais exigente, irrigação de árvores, cereais e forragem, pesca amadora, recreação sem ingerir a água e dessedentação de animais.',
  },
  '4': {
    titulo: 'Classe 4',
    encaixa: 'A coleta só cabe na classe 4, a menos exigente entre as classes numéricas.',
    usos:
      'A resolução destina essa classe à navegação e à harmonia da paisagem. Não é água prevista para abastecimento nem para banho.',
  },
  nenhuma: {
    titulo: 'Nenhuma classe numérica',
    encaixa:
      'Com os parâmetros medidos, a coleta não atende nem a classe 4. Em geral o pH saiu de 6 a 9 ou o oxigênio ficou abaixo de 2 mg/L.',
    usos:
      'Não há, entre as classes 1 a 4, um uso previsto em que esses parâmetros ainda caibam.',
  },
};

export const USO_CURTO: Record<ClasseLeitura, string> = {
  '1': 'Tratamento simples, banho e hortaliças cruas',
  '2': 'Tratamento convencional, banho, pesca e irrigação',
  '3': 'Tratamento exigente, cereais, contato sem ingestão',
  '4': 'Navegação e paisagem',
  nenhuma: 'Não cabe nem na classe 4',
};

export const AVISO_CLASSE =
  'Essa leitura usa só os parâmetros medidos. Não é o enquadramento oficial do rio e não autoriza o uso da água.';

export const SIGNIFICADO_PARAMETRO: Record<string, string> = {
  ph: 'Mede se a água está ácida ou alcalina. Valores muito baixos ou muito altos prejudicam a vida aquática e o tratamento.',
  turbidez:
    'Mede o quanto a água está turva. Água turva dificulta o tratamento e pode abrigar microrganismos.',
  od: 'É o oxigênio disponível para peixes e outros organismos. Pouco oxigênio é sinal de água estressada.',
  coliformes:
    'Indica contaminação por fezes. Quanto maior o número, maior o cuidado sanitário.',
  dbo: 'Mede matéria orgânica que consome oxigênio. Valor alto costuma indicar esgoto ou outra carga orgânica.',
  p_total:
    'É um nutriente. Em excesso favorece o crescimento de algas e pode piorar o oxigênio da água.',
  n_total:
    'É um nutriente. Em excesso também favorece algas e pode piorar a condição da água.',
  solidos_totais: 'Reúne o material dissolvido e em suspensão. Valor alto deixa a água mais carregada.',
  temperatura:
    'É a temperatura da amostra. Nesta tela ela não recebe nota própria: só entra no cálculo do oxigênio.',
  temperatura_c:
    'É a temperatura da amostra. Nesta tela ela não recebe nota própria: só entra no cálculo do oxigênio.',
};

export function significadoParametro(chave: string): string {
  return (
    SIGNIFICADO_PARAMETRO[chave] ??
    'Medição usada para descrever a condição da água nesta coleta.'
  );
}

const COM_LIMITE_CLASSE_2 = new Set(['ph', 'turbidez', 'od', 'dbo', 'coliformes']);

export function textoAlerta(chave: string, status: 'Normal' | 'Alerta'): string {
  if (!COM_LIMITE_CLASSE_2.has(chave)) {
    return 'Este item não entra no aviso da classe 2.';
  }
  if (status === 'Alerta') {
    return 'Ficou fora do limite da classe 2, usado aqui só como referência de atenção.';
  }
  return 'Ficou dentro do limite da classe 2.';
}
