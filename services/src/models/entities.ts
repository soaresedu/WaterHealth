export interface Rio {
  id: number;
  nome: string;
  slug: string;
  created_at?: Date | string;
  updated_at?: Date | string;
}

export interface PontoColeta {
  id: number;
  rio_id: number;
  identificador: string;
  latitude: number | null;
  longitude: number | null;
  created_at?: Date | string;
  updated_at?: Date | string;
}

export interface Coleta {
  id: number;
  ponto_coleta_id: number;
  data_coleta: Date | string;
  observacoes?: string | null;
  created_at?: Date | string;
}

export interface Parametro {
  id: number;
  nome: string;
  chave: string;
  unidade: string | null;
  created_at?: Date | string;
}

export interface ResultadoParametro {
  id: number;
  coleta_id: number;
  parametro_id: number;
  valor: number | string;
}

