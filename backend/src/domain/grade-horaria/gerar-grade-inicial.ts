import { Modalidade, Turno } from '../academico/enums';
import {
  abertoParaTodosOsCursos,
  turnoFechadoNoDia,
} from '../academico/horario';
import { ofertasAlocaveis } from './ofertas-alocaveis';
import { GeradorGradeInicial, PropostaAlocacao } from './ports';
import {
  GradeSnapshot,
  Id,
  OfertaSnapshot,
  SlotSnapshot,
  chaveProfessorSlot,
  chaveTurmaSlot,
} from './snapshot';

const TURNO_RANK: Record<Turno, number> = {
  [Turno.MANHA]: 0,
  [Turno.TARDE]: 1,
  [Turno.NOITE]: 2,
};

const AULAS_POR_BLOCO = 2;

export class GeradorGradeInicialGuloso implements GeradorGradeInicial {
  gerar(snapshot: GradeSnapshot): PropostaAlocacao[] {
    return gerarGradeInicial(snapshot);
  }
}

interface Ocupacao {
  professorSlot: Set<string>;
  turmaSlot: Set<string>;
}

interface Pendente {
  oferta: OfertaSnapshot;
  restantes: number;
  slotsOrdenados: SlotSnapshot[];
  preferidos: Set<Turno>;
}

export function gerarGradeInicial(snapshot: GradeSnapshot): PropostaAlocacao[] {
  const ocupacao: Ocupacao = {
    professorSlot: new Set(snapshot.porProfessorSlot.keys()),
    turmaSlot: new Set(snapshot.porTurmaSlot.keys()),
  };
  const todosOsSlots = [...snapshot.slots.values()].filter(
    (s) => !turnoFechadoNoDia(s.diaSemana, s.turno),
  );
  const slotPorPosicao = new Map(
    todosOsSlots.map((s) => [chavePosicao(s.diaSemana, s.turno, s.ordem), s]),
  );
  const diasPorOferta = diasJaOcupados(snapshot);
  const propostas: PropostaAlocacao[] = [];

  for (const pendente of ordenarPorRestricao(
    snapshot,
    ocupacao,
    todosOsSlots,
  )) {
    const { oferta } = pendente;
    const dias = diasPorOferta.get(oferta.id) ?? new Set<number>();
    diasPorOferta.set(oferta.id, dias);
    let restantes = pendente.restantes;

    while (restantes > 0) {
      const tamanho = Math.min(AULAS_POR_BLOCO, restantes);
      const bloco =
        procurarBlocoEmDiaNovo(
          pendente,
          tamanho,
          dias,
          snapshot,
          ocupacao,
          slotPorPosicao,
        ) ??
        (tamanho > 1
          ? procurarBlocoEmDiaNovo(
              pendente,
              1,
              dias,
              snapshot,
              ocupacao,
              slotPorPosicao,
            )
          : null) ??
        primeiroSlotLivre(pendente, snapshot, ocupacao);
      if (!bloco) break;

      for (const slot of bloco) {
        propostas.push({ ofertaId: oferta.id, slotHorarioId: slot.id });
        ocupar(oferta, slot.id, ocupacao);
      }
      dias.add(bloco[0].diaSemana);
      restantes -= bloco.length;
    }
  }

  return propostas;
}

function ordenarPorRestricao(
  snapshot: GradeSnapshot,
  ocupacao: Ocupacao,
  todosOsSlots: SlotSnapshot[],
): Pendente[] {
  const pendentes: (Pendente & { folga: number })[] = [];
  for (const alocavel of ofertasAlocaveis(snapshot)) {
    const oferta = snapshot.ofertas.get(alocavel.ofertaId);
    if (!oferta) continue;
    const preferidos = turnosPreferidos(oferta, snapshot);
    const livres = todosOsSlots.filter(
      (s) =>
        preferidos.has(s.turno) && disponivel(oferta, s.id, snapshot, ocupacao),
    ).length;
    pendentes.push({
      oferta,
      restantes: alocavel.aulasRestantes,
      slotsOrdenados: ordenarSlotsParaOferta(todosOsSlots, preferidos),
      preferidos,
      folga: livres - alocavel.aulasRestantes,
    });
  }
  return pendentes.sort(
    (a, b) =>
      a.folga - b.folga ||
      b.restantes - a.restantes ||
      a.oferta.id.localeCompare(b.oferta.id),
  );
}

function procurarBlocoEmDiaNovo(
  pendente: Pendente,
  tamanho: number,
  diasOcupados: Set<number>,
  snapshot: GradeSnapshot,
  ocupacao: Ocupacao,
  slotPorPosicao: Map<string, SlotSnapshot>,
): SlotSnapshot[] | null {
  for (const inicio of pendente.slotsOrdenados) {
    if (!pendente.preferidos.has(inicio.turno)) continue;
    if (diasOcupados.has(inicio.diaSemana)) continue;

    const bloco: SlotSnapshot[] = [];
    for (let i = 0; i < tamanho; i++) {
      const slot = slotPorPosicao.get(
        chavePosicao(inicio.diaSemana, inicio.turno, inicio.ordem + i),
      );
      if (!slot || !disponivel(pendente.oferta, slot.id, snapshot, ocupacao))
        break;
      bloco.push(slot);
    }
    if (bloco.length === tamanho) return bloco;
  }
  return null;
}

function primeiroSlotLivre(
  pendente: Pendente,
  snapshot: GradeSnapshot,
  ocupacao: Ocupacao,
): SlotSnapshot[] | null {
  const slot = pendente.slotsOrdenados.find((s) =>
    disponivel(pendente.oferta, s.id, snapshot, ocupacao),
  );
  return slot ? [slot] : null;
}

function disponivel(
  oferta: OfertaSnapshot,
  slotId: Id,
  snapshot: GradeSnapshot,
  ocupacao: Ocupacao,
): boolean {
  if (ocupacao.turmaSlot.has(chaveTurmaSlot(oferta.turmaId, slotId)))
    return false;
  return oferta.professores.every((participacao) => {
    const chave = chaveProfessorSlot(participacao.professorId, slotId);
    return (
      !ocupacao.professorSlot.has(chave) && !snapshot.restricoes.has(chave)
    );
  });
}

function ocupar(oferta: OfertaSnapshot, slotId: Id, ocupacao: Ocupacao): void {
  ocupacao.turmaSlot.add(chaveTurmaSlot(oferta.turmaId, slotId));
  for (const participacao of oferta.professores) {
    ocupacao.professorSlot.add(
      chaveProfessorSlot(participacao.professorId, slotId),
    );
  }
}

function diasJaOcupados(snapshot: GradeSnapshot): Map<Id, Set<number>> {
  const dias = new Map<Id, Set<number>>();
  for (const alocacao of snapshot.alocacoes) {
    const slot = snapshot.slots.get(alocacao.slotId);
    if (!slot) continue;
    const doOferta = dias.get(alocacao.ofertaId) ?? new Set<number>();
    doOferta.add(slot.diaSemana);
    dias.set(alocacao.ofertaId, doOferta);
  }
  return dias;
}

function chavePosicao(diaSemana: number, turno: Turno, ordem: number): string {
  return `${diaSemana}:${turno}:${ordem}`;
}

function ordenarSlotsParaOferta(
  slots: SlotSnapshot[],
  preferidos: Set<Turno>,
): SlotSnapshot[] {
  return [...slots].sort((a, b) => {
    const prefA = prioridadeDoSlot(a, preferidos);
    const prefB = prioridadeDoSlot(b, preferidos);
    if (prefA !== prefB) return prefA - prefB;
    if (a.diaSemana !== b.diaSemana) return a.diaSemana - b.diaSemana;
    if (a.turno !== b.turno) return TURNO_RANK[a.turno] - TURNO_RANK[b.turno];
    return a.ordem - b.ordem;
  });
}

function prioridadeDoSlot(slot: SlotSnapshot, preferidos: Set<Turno>): number {
  if (preferidos.has(slot.turno)) return 0;
  if (!abertoParaTodosOsCursos(slot.diaSemana, slot.turno)) return 3;
  return slot.turno === Turno.TARDE ? 1 : 2;
}

function turnosPreferidos(
  oferta: OfertaSnapshot,
  snapshot: GradeSnapshot,
): Set<Turno> {
  const turma = snapshot.turmas.get(oferta.turmaId);
  const curso = turma ? snapshot.cursos.get(turma.cursoId) : undefined;
  if (!curso) return new Set(Object.values(Turno));
  if (curso.modalidade === Modalidade.INTEGRADO) {
    return new Set([Turno.MANHA, Turno.TARDE]);
  }
  return new Set([curso.turnoPadrao]);
}
