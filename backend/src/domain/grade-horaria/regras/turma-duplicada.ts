import { Conflito, SeveridadeConflito, TipoConflito } from '../conflito';
import { GradeSnapshot } from '../snapshot';
import { Regra } from './regra';

export class RegraTurmaDuplicada implements Regra {
  readonly tipo = TipoConflito.TURMA_DUPLICADA;

  avaliar(snapshot: GradeSnapshot): Conflito[] {
    const conflitos: Conflito[] = [];

    for (const [chave, alocacoes] of snapshot.porTurmaSlot) {
      const ofertaIds = new Set(alocacoes.map((a) => a.ofertaId));
      if (ofertaIds.size < 2) continue;

      const [turmaId, slotId] = chave.split(':');
      const turma = snapshot.turmas.get(turmaId);
      const slot = snapshot.slots.get(slotId);
      const nomeTurma = turma?.nome ?? turmaId;
      const nomeSlot = slot?.codigo ?? slotId;

      conflitos.push({
        tipo: TipoConflito.TURMA_DUPLICADA,
        severidade: SeveridadeConflito.FORTE,
        participantes: [...ofertaIds].map((ofertaId) => ({ ofertaId, slotId })),
        contexto: [slotId],
        alocacoesEnvolvidas: alocacoes.map((a) => a.id),
        mensagem: `${nomeTurma} com ${ofertaIds.size} disciplinas no horário ${nomeSlot}.`,
      });
    }

    return conflitos;
  }
}
