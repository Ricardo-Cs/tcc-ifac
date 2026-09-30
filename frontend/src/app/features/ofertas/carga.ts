import { HorarioTurno, Modalidade, RegimeOferta, Turno } from '../../core/models/academico.models';

const MINUTOS_POR_HORA = 60;

export const SEMANAS_POR_REGIME: Record<RegimeOferta, number> = {
  SEMESTRAL: 18,
  ANUAL: 36,
};

export function regimeDaModalidade(modalidade: Modalidade): RegimeOferta {
  return modalidade === 'INTEGRADO' ? 'ANUAL' : 'SEMESTRAL';
}

export interface SugestaoAulasSemana {
  minutosPorAula: number;
  aulasSemana: number;
  aulasNoPeriodo: number;
  semanas: number;
  exato: number;
}

function emMinutos(hora: string): number {
  const [h, m] = hora.split(':');
  return Number(h) * MINUTOS_POR_HORA + Number(m);
}

/** Duração média, em minutos, das aulas do turno na matriz de horários. */
export function minutosPorAulaDoTurno(
  horarios: HorarioTurno[],
  turno: Turno | null | undefined,
): number | null {
  const aulas = horarios.find((h) => h.turno === turno)?.aulas ?? [];
  if (aulas.length === 0) return null;
  const total = aulas.reduce((soma, a) => soma + emMinutos(a.horaFim) - emMinutos(a.horaInicio), 0);
  return total / aulas.length;
}

export function sugerirAulasSemana(
  cargaHoraria: number | null | undefined,
  regime: RegimeOferta | '',
  minutosPorAula: number | null,
): SugestaoAulasSemana | null {
  if (!cargaHoraria || cargaHoraria <= 0 || !regime || !minutosPorAula) return null;
  const semanas = SEMANAS_POR_REGIME[regime];
  if (!semanas) return null;

  const aulasNoPeriodo = (cargaHoraria * MINUTOS_POR_HORA) / minutosPorAula;
  const exato = aulasNoPeriodo / semanas;
  return {
    minutosPorAula,
    aulasSemana: Math.max(1, Math.round(exato)),
    aulasNoPeriodo,
    semanas,
    exato,
  };
}
