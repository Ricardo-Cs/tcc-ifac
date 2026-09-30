import { Conflito, Severidade } from '../../core/models/grade.models';

export const SEVERIDADE_RANK: Record<Severidade, number> = {
  FORTE: 0,
  POTENCIAL: 1,
  FRACO: 2,
};

export const SEVERIDADE_ROTULO: Record<Severidade, string> = {
  FORTE: 'Forte',
  POTENCIAL: 'Potencial',
  FRACO: 'Fraco',
};

const SEVERIDADE_PILL: Record<Severidade, string> = {
  FORTE: 'bg-destructive/10 text-destructive',
  POTENCIAL: 'bg-aviso/10 text-aviso',
  FRACO: 'bg-info/10 text-info',
};
const SEVERIDADE_CARTAO: Record<Severidade, string> = {
  FORTE: 'border-l-4 border-l-destructive bg-destructive/5',
  POTENCIAL: 'border-l-4 border-l-aviso bg-aviso/5',
  FRACO: 'border-l-4 border-l-info bg-info/5',
};
const SEVERIDADE_ICONE: Record<Severidade, string> = {
  FORTE: 'lucideOctagonAlert',
  POTENCIAL: 'lucideTriangleAlert',
  FRACO: 'lucideInfo',
};
const SEVERIDADE_TEXTO: Record<Severidade, string> = {
  FORTE: 'text-destructive',
  POTENCIAL: 'text-aviso',
  FRACO: 'text-info',
};

export function pillSeveridade(sev: Severidade): string {
  return SEVERIDADE_PILL[sev];
}

export function cartaoSeveridade(sev: Severidade | null): string {
  return sev ? SEVERIDADE_CARTAO[sev] : 'bg-card';
}

export function iconeSeveridade(sev: Severidade): string {
  return SEVERIDADE_ICONE[sev];
}

export function textoSeveridade(sev: Severidade): string {
  return SEVERIDADE_TEXTO[sev];
}

export function rotuloSeveridade(sev: Severidade): string {
  return SEVERIDADE_ROTULO[sev];
}

const TIPO_ROTULO: Record<string, string> = {
  PROFESSOR_DUPLICADO: 'Professor em duas aulas',
  TURMA_DUPLICADA: 'Turma em duas aulas',
  SALA_OCUPADA: 'Sala ocupada',
  RESTRICAO_VIOLADA: 'Restrição do professor',
  INTERJORNADA_VIOLADA: 'Descanso entre dias',
  INTRAJORNADA_VIOLADA: 'Intervalo entre turnos',
  TRES_TURNOS_NO_DIA: 'Três turnos no mesmo dia',
  CARGA_DIARIA_EXCEDIDA: 'Carga diária excedida',
};

function humanizar(tipo: string): string {
  const texto = tipo.replaceAll('_', ' ').toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function rotuloTipo(tipo: string): string {
  return TIPO_ROTULO[tipo] ?? humanizar(tipo);
}

export function mensagemConflitos(conflitos: Conflito[]): string {
  return conflitos.map((c) => `${rotuloTipo(c.tipo)}: ${c.mensagem}`).join(' · ');
}
