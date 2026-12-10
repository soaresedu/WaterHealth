import { create } from 'zustand';
import type { Classification } from '../lib/classification';
import {
  AUDIT,
  DEMO_EMAIL,
  IMPORTS,
  INDICATORS,
  POINTS,
  RULES,
  SAMPLES,
  USERS,
  type AdminUser,
  type AuditEntry,
  type ImportRecord,
  type Indicator,
  type Point,
  type Rule,
  type Sample,
  type UserRole,
} from './domain';

type Session = { userId: string };

type HydroState = {
  indicators: Indicator[];
  rules: Rule[];
  points: Point[];
  samples: Sample[];
  users: AdminUser[];
  audit: AuditEntry[];
  imports: ImportRecord[];
  session: Session | null;
  login: (email: string) => string | null;
  logout: () => void;
  saveIndicator: (input: Omit<Indicator, 'updatedAt'> & { updatedAt?: string }) => void;
  saveRule: (input: Omit<Rule, 'updatedAt'>) => void;
  savePoint: (input: Point) => void;
  saveUser: (input: Omit<AdminUser, 'ultimoAcesso'> & { ultimoAcesso?: string }) => void;
  setIndicatorActive: (id: string, ativo: boolean) => void;
  setRuleActive: (id: string, ativo: boolean) => void;
  setPointActive: (id: string, ativo: boolean) => void;
  setUserActive: (id: string, ativo: boolean) => void;
  confirmImport: (arquivo: string, linhas: number) => void;
};

function nowIso() {
  return new Date().toISOString().slice(0, 19);
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useHydroStore = create<HydroState>((set, get) => ({
  indicators: INDICATORS,
  rules: RULES,
  points: POINTS,
  samples: SAMPLES,
  users: USERS,
  audit: AUDIT,
  imports: IMPORTS,
  session: null,

  login: (email) => {
    const user = get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return 'Usuário não encontrado. Use o e-mail de demonstração.';
    if (!user.ativo) return 'Usuário inativo.';
    set({
      session: { userId: user.id },
      users: get().users.map((u) => (u.id === user.id ? { ...u, ultimoAcesso: nowIso() } : u)),
    });
    return null;
  },

  logout: () => set({ session: null }),

  saveIndicator: (input) => {
    const stamp = nowIso();
    const exists = get().indicators.some((i) => i.id === input.id);
    const next: Indicator = { ...input, updatedAt: stamp };
    set({
      indicators: exists
        ? get().indicators.map((i) => (i.id === input.id ? next : i))
        : [next, ...get().indicators],
    });
    pushAudit(set, get, {
      entidade: 'Indicador',
      acao: exists ? 'alteração' : 'criação',
      resumo: `${exists ? 'Atualizou' : 'Cadastrou'} o indicador ${next.nome} (${next.codigo}).`,
    });
  },

  saveRule: (input) => {
    const stamp = nowIso();
    const exists = get().rules.some((r) => r.id === input.id);
    const next: Rule = { ...input, updatedAt: stamp };
    set({
      rules: exists ? get().rules.map((r) => (r.id === input.id ? next : r)) : [next, ...get().rules],
    });
    const ind = get().indicators.find((i) => i.id === next.indicadorId);
    pushAudit(set, get, {
      entidade: 'Regra de classificação',
      acao: exists ? 'alteração' : 'criação',
      resumo: `${exists ? 'Alterou' : 'Criou'} regra de ${ind?.nome ?? 'indicador'} (${next.classificacao}).`,
    });
  },

  savePoint: (input) => {
    const exists = get().points.some((p) => p.id === input.id);
    set({
      points: exists ? get().points.map((p) => (p.id === input.id ? input : p)) : [input, ...get().points],
    });
    pushAudit(set, get, {
      entidade: 'Ponto de coleta',
      acao: exists ? 'alteração' : 'criação',
      resumo: `${exists ? 'Atualizou' : 'Cadastrou'} o ponto ${input.codigo}.`,
    });
  },

  saveUser: (input) => {
    const exists = get().users.some((u) => u.id === input.id);
    const prev = get().users.find((u) => u.id === input.id);
    const next: AdminUser = {
      ...input,
      ultimoAcesso: input.ultimoAcesso ?? prev?.ultimoAcesso ?? nowIso(),
    };
    set({
      users: exists ? get().users.map((u) => (u.id === input.id ? next : u)) : [next, ...get().users],
    });
    pushAudit(set, get, {
      entidade: 'Usuário',
      acao: exists ? 'alteração' : 'criação',
      resumo: `${exists ? 'Atualizou' : 'Cadastrou'} ${next.nome} (${next.perfil}).`,
    });
  },

  setIndicatorActive: (id, ativo) => {
    const item = get().indicators.find((i) => i.id === id);
    if (!item) return;
    get().saveIndicator({ ...item, ativo });
  },

  setRuleActive: (id, ativo) => {
    const item = get().rules.find((r) => r.id === id);
    if (!item) return;
    get().saveRule({ ...item, ativo });
  },

  setPointActive: (id, ativo) => {
    const item = get().points.find((p) => p.id === id);
    if (!item) return;
    get().savePoint({ ...item, ativo });
  },

  setUserActive: (id, ativo) => {
    const item = get().users.find((u) => u.id === id);
    if (!item) return;
    get().saveUser({ ...item, ativo });
  },

  confirmImport: (arquivo, linhas) => {
    const rec: ImportRecord = {
      id: uid('imp'),
      data: nowIso(),
      arquivo,
      linhas,
      status: 'sucesso',
      problemas: [],
    };
    set({ imports: [rec, ...get().imports] });
    pushAudit(set, get, {
      entidade: 'Importação',
      acao: 'importação',
      resumo: `Importou ${arquivo} com ${linhas} resultados.`,
    });
  },
}));

function pushAudit(
  set: (partial: Partial<HydroState> | ((s: HydroState) => Partial<HydroState>)) => void,
  get: () => HydroState,
  entry: Pick<AuditEntry, 'entidade' | 'acao' | 'resumo'>
) {
  const user = currentUser(get());
  const row: AuditEntry = {
    id: uid('a'),
    data: nowIso(),
    usuario: user?.nome ?? 'Sistema',
    ...entry,
  };
  set({ audit: [row, ...get().audit] });
}

export function currentUser(state: Pick<HydroState, 'session' | 'users'>) {
  if (!state.session) return null;
  return state.users.find((u) => u.id === state.session!.userId) ?? null;
}

export function demoEmail() {
  return DEMO_EMAIL;
}

export type { Classification, UserRole };
