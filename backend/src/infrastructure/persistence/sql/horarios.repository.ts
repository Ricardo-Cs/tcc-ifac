import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Turno } from '@domain/academico/enums';
import {
  HorarioTurno,
  HorariosRepository,
  NovaAulaDoTurno,
  turnoFechadoNoDia,
} from '@domain/academico/horario';

const TURNOS: readonly Turno[] = [Turno.MANHA, Turno.TARDE, Turno.NOITE];

const PREFIXO_TURNO: Record<Turno, string> = {
  [Turno.MANHA]: 'M',
  [Turno.TARDE]: 'T',
  [Turno.NOITE]: 'N',
};

const SIGLA_DIA: Record<number, string> = {
  1: 'SEG',
  2: 'TER',
  3: 'QUA',
  4: 'QUI',
  5: 'SEX',
  6: 'SAB',
};

const DIAS_PADRAO = [1, 2, 3, 4, 5, 6];

@Injectable()
export class SqlHorariosRepository implements HorariosRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async listar(): Promise<HorarioTurno[]> {
    const rows: {
      turno: Turno;
      ordem: number;
      hora_inicio: string;
      hora_fim: string;
    }[] = await this.dataSource.query(
      `SELECT DISTINCT ON (turno, ordem) turno, ordem, hora_inicio, hora_fim
         FROM slot_horario
        ORDER BY turno, ordem, dia_semana`,
    );
    return TURNOS.map((turno) => ({
      turno,
      aulas: rows
        .filter((r) => r.turno === turno)
        .sort((a, b) => a.ordem - b.ordem)
        .map((r) => ({
          ordem: r.ordem,
          horaInicio: r.hora_inicio.slice(0, 5),
          horaFim: r.hora_fim.slice(0, 5),
        })),
    }));
  }

  async substituirTurno(turno: Turno, aulas: NovaAulaDoTurno[]): Promise<void> {
    await this.dataSource.transaction(async (em) => {
      await em.query(`LOCK TABLE slot_horario IN SHARE ROW EXCLUSIVE MODE`);

      const excedentes: { id: string; ordem: number }[] = await em.query(
        `SELECT id, ordem FROM slot_horario WHERE turno = $1 AND ordem > $2`,
        [turno, aulas.length],
      );
      if (excedentes.length > 0) {
        const ids = excedentes.map((s) => s.id);
        const [uso]: { alocacoes: number; restricoes: number }[] =
          await em.query(
            `SELECT
               (SELECT count(*)::int FROM alocacao_aula WHERE slot_horario_id = ANY($1)) AS alocacoes,
               (SELECT count(*)::int FROM restricao_professor WHERE slot_horario_id = ANY($1)) AS restricoes`,
            [ids],
          );
        if (uso.alocacoes > 0 || uso.restricoes > 0) {
          const ordens = [...new Set(excedentes.map((s) => s.ordem))]
            .sort((a, b) => a - b)
            .map((o) => `${o}ª`)
            .join(', ');
          throw new ConflictException(
            `Não é possível remover a(s) aula(s) ${ordens} do turno: ` +
              `${uso.alocacoes} alocação(ões) e ${uso.restricoes} restrição(ões) de professor usam esses horários.`,
          );
        }
        await em.query(`DELETE FROM slot_horario WHERE id = ANY($1)`, [ids]);
      }

      const diasRows: { dia_semana: number }[] = await em.query(
        `SELECT DISTINCT dia_semana FROM slot_horario ORDER BY dia_semana`,
      );
      const dias = (
        diasRows.length > 0 ? diasRows.map((d) => d.dia_semana) : DIAS_PADRAO
      ).filter((dia) => !turnoFechadoNoDia(dia, turno));

      for (const [i, aula] of aulas.entries()) {
        const ordem = i + 1;
        await em.query(
          `UPDATE slot_horario SET hora_inicio = $3, hora_fim = $4
            WHERE turno = $1 AND ordem = $2`,
          [turno, ordem, aula.horaInicio, aula.horaFim],
        );
        for (const dia of dias) {
          await em.query(
            `INSERT INTO slot_horario (codigo, dia_semana, turno, ordem, hora_inicio, hora_fim)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (dia_semana, turno, ordem)
             DO UPDATE SET hora_inicio = EXCLUDED.hora_inicio, hora_fim = EXCLUDED.hora_fim`,
            [
              `${SIGLA_DIA[dia]}-${PREFIXO_TURNO[turno]}${ordem}`,
              dia,
              turno,
              ordem,
              aula.horaInicio,
              aula.horaFim,
            ],
          );
        }
      }
    });
  }
}
