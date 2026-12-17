import { Turno } from './enums';

export interface AulaDoTurno {
  ordem: number;
  horaInicio: string;
  horaFim: string;
}

export interface HorarioTurno {
  turno: Turno;
  aulas: AulaDoTurno[];
}

export interface NovaAulaDoTurno {
  horaInicio: string;
  horaFim: string;
}

export const HORARIOS_REPOSITORY = Symbol('HORARIOS_REPOSITORY');
export interface HorariosRepository {
  listar(): Promise<HorarioTurno[]>;
  substituirTurno(turno: Turno, aulas: NovaAulaDoTurno[]): Promise<void>;
}

export const SABADO = 6;

export function turnoFechadoNoDia(diaSemana: number, turno: Turno): boolean {
  return diaSemana === SABADO && turno === Turno.NOITE;
}

export function turnoDoSabado(turnosDoCurso: ReadonlySet<Turno>): Turno {
  return turnosDoCurso.has(Turno.NOITE) ? Turno.TARDE : Turno.MANHA;
}

export function sabadoFechadoParaOCurso(
  diaSemana: number,
  turno: Turno,
  turnosDoCurso: ReadonlySet<Turno>,
): boolean {
  return diaSemana === SABADO && turno !== turnoDoSabado(turnosDoCurso);
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const emMinutos = (hora: string): number => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

export function validarAulasDoTurno(aulas: NovaAulaDoTurno[]): string | null {
  if (aulas.length === 0) {
    return 'O turno precisa de pelo menos uma aula.';
  }
  for (const [i, aula] of aulas.entries()) {
    const n = i + 1;
    if (!HORA.test(aula.horaInicio) || !HORA.test(aula.horaFim)) {
      return `Aula ${n}: informe os horários no formato HH:MM.`;
    }
    if (emMinutos(aula.horaInicio) >= emMinutos(aula.horaFim)) {
      return `Aula ${n}: o início precisa ser antes do fim.`;
    }
    const anterior = aulas[i - 1];
    if (anterior && emMinutos(aula.horaInicio) < emMinutos(anterior.horaFim)) {
      return `Aula ${n}: começa antes do fim da aula ${n - 1}.`;
    }
  }
  return null;
}
