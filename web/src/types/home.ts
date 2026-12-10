export interface IndicadorDestaque {
  chave: string;
  nome: string;
  unidade: string | null;
  valor: number;
  status: 'Normal' | 'Alerta';
}

export interface LocalMapFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    coordKey: string;
    nPontos: number;
    nColetas: number;
    identificadores: string[];
    ultimaDataColeta: string | null;
    notaGeral: number;
    classificacao: string;
    classificacaoLabel: string;
    indicadoresDestaque: IndicadorDestaque[];
    pontoIds: number[];
  };
}

export interface HomeData {
  kpis: {
    totalLocais: number;
    totalPontos: number;
    pontosComColeta: number;
    totalColetas: number;
    alertasCriticos: number;
    classificacaoRede: string;
    classificacaoRedeLabel: string;
    notaMediaRede: number;
  };
  alertas: Array<{ identificador: string; chave: string; parametro: string }>;
  mapa: { type: 'FeatureCollection'; features: LocalMapFeature[] };
}

export interface LocalDetail {
  coordKey: string;
  latitude: number;
  longitude: number;
  nPontos: number;
  nColetas: number;
  notaGeral: number;
  classificacao: string;
  classificacaoLabel: string;
  resumoCurto: string;
  indicadoresDestaque: IndicadorDestaque[];
  pontos: Array<{ id: number; identificador: string; rioId: number; rioNome: string }>;
  coletas: Array<{
    id: number;
    data: string;
    pontoId: number;
    identificador: string;
    notaGeral: number;
    classificacao: string;
    classificacaoLabel: string;
    nParametros: number;
    principais: Array<{ chave: string; valor: number; unidade: string | null; status: string }>;
  }>;
  serieHistorica: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    pontos: Array<{ data: string; valor: number; pontoId: number; coletaId: number }>;
  }>;
}
