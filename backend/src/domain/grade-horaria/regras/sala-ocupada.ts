import { Conflito, SeveridadeConflito, TipoConflito } from '../conflito';
import { GradeSnapshot } from '../snapshot';
import { Regra } from './regra';

export class RegraSalaOcupada implements Regra {
  readonly tipo = TipoConflito.SALA_OCUPADA;

  avaliar(snapshot: GradeSnapshot): Conflito[] {
    const conflitos: Conflito[] = [];

    for (const [chave, alocacoes] of snapshot.porSalaSlot) {
      const ofertaIds = new Set(alocacoes.map((a) => a.ofertaId));
      if (ofertaIds.size < 2) continue;

      const [salaId, slotId] = chave.split(':');
      const sala = snapshot.salas.get(salaId);
      const slot = snapshot.slots.get(slotId);
      const nomeSala = sala?.nome ?? salaId;
      const nomeSlot = slot?.codigo ?? slotId;

      conflitos.push({
        tipo: TipoConflito.SALA_OCUPADA,
        severidade: SeveridadeConflito.FORTE,
        participantes: [...ofertaIds].map((ofertaId) => ({
          ofertaId,
          slotId,
          salaId,
        })),
        contexto: [salaId, slotId],
        alocacoesEnvolvidas: alocacoes.map((a) => a.id),
        mensagem: `${nomeSala} com ${ofertaIds.size} aulas no horário ${nomeSlot}.`,
      });
    }

    return conflitos;
  }
}
