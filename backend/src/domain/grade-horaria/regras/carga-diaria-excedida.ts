import { Conflito, TipoConflito } from '../conflito';
import { MINUTOS_POR_HORA, formatarDuracao } from '../horario';
import { GradeSnapshot } from '../snapshot';
import {
  alocacoesDe,
  diasPorProfessor,
  nomeDia,
  nomeProfessor,
  participantesDe,
  severidadeDaJornada,
} from './jornada';
import { Regra } from './regra';

export const HORAS_MAXIMAS_DE_AULA_NO_DIA = 8;

export class RegraCargaDiariaExcedida implements Regra {
  readonly tipo = TipoConflito.CARGA_DIARIA_EXCEDIDA;

  avaliar(snapshot: GradeSnapshot): Conflito[] {
    const conflitos: Conflito[] = [];

    for (const { professorId, dia, aulas } of diasPorProfessor(snapshot)) {
      const duracaoPorSlot = new Map(
        aulas.map((a) => [a.slotId, a.fim - a.inicio]),
      );
      let minutos = 0;
      for (const duracao of duracaoPorSlot.values()) minutos += duracao;
      if (minutos <= HORAS_MAXIMAS_DE_AULA_NO_DIA * MINUTOS_POR_HORA) continue;

      const professor = nomeProfessor(snapshot, professorId);
      const duracao = formatarDuracao(minutos);
      conflitos.push({
        tipo: TipoConflito.CARGA_DIARIA_EXCEDIDA,
        severidade: severidadeDaJornada(snapshot, professorId, aulas),
        participantes: participantesDe(aulas),
        contexto: [professorId, `dia-${dia}`],
        alocacoesEnvolvidas: alocacoesDe(aulas),
        mensagem: `${professor} tem ${duracaoPorSlot.size} aulas em ${nomeDia(dia)} (${duracao}, acima do teto de ${HORAS_MAXIMAS_DE_AULA_NO_DIA}h).`,
      });
    }

    return conflitos;
  }
}
