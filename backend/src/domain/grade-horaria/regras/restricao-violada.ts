import {
  Conflito,
  ParticipanteConflito,
  SeveridadeConflito,
  TipoConflito,
} from '../conflito';
import { AlocacaoSnapshot, GradeSnapshot } from '../snapshot';
import { Regra } from './regra';

export class RegraRestricaoViolada implements Regra {
  readonly tipo = TipoConflito.RESTRICAO_VIOLADA;

  avaliar(snapshot: GradeSnapshot): Conflito[] {
    const conflitos: Conflito[] = [];

    for (const [chave, amparoLegal] of snapshot.restricoes) {
      const alocacoes = snapshot.porProfessorSlot.get(chave);
      if (!alocacoes || alocacoes.length === 0) continue;

      const [professorId, slotId] = chave.split(':');
      const professor = snapshot.professores.get(professorId);
      const slot = snapshot.slots.get(slotId);
      const nomeProfessor = professor?.nome ?? professorId;
      const nomeSlot = slot?.codigo ?? slotId;

      const ofertaIds = new Set(alocacoes.map((a) => a.ofertaId));
      const participantes = [...ofertaIds].map((ofertaId) => ({
        ofertaId,
        slotId,
      }));

      conflitos.push(
        amparoLegal
          ? this.forte(nomeProfessor, nomeSlot, alocacoes, participantes, [
              professorId,
              slotId,
            ])
          : this.potencial(nomeProfessor, nomeSlot, alocacoes, participantes, [
              professorId,
              slotId,
            ]),
      );
    }

    return conflitos;
  }

  private forte(
    professor: string,
    slot: string,
    alocacoes: AlocacaoSnapshot[],
    participantes: ParticipanteConflito[],
    contexto: string[],
  ): Conflito {
    return {
      tipo: TipoConflito.RESTRICAO_VIOLADA,
      severidade: SeveridadeConflito.FORTE,
      participantes,
      contexto,
      alocacoesEnvolvidas: alocacoes.map((a) => a.id),
      mensagem: `${professor} tem restrição legal de horário em ${slot}.`,
    };
  }

  private potencial(
    professor: string,
    slot: string,
    alocacoes: AlocacaoSnapshot[],
    participantes: ParticipanteConflito[],
    contexto: string[],
  ): Conflito {
    return {
      tipo: TipoConflito.RESTRICAO_VIOLADA,
      severidade: SeveridadeConflito.POTENCIAL,
      participantes,
      contexto,
      alocacoesEnvolvidas: alocacoes.map((a) => a.id),
      mensagem: `${professor} pediu para não ter aula em ${slot} (restrição pessoal).`,
    };
  }
}
