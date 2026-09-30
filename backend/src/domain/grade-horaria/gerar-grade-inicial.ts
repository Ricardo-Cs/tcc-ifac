/**
 * Gerador de RASCUNHO INICIAL da grade — NÃO é um solver de otimização. É um
 * guloso com duas heurísticas simples, só para o rascunho sair num formato
 * razoável de primeira vista:
 *
 *  1. OFERTAS MAIS RESTRITAS PRIMEIRO — antes de alocar, conta quantos slots do
 *     turno do curso cada oferta ainda pode ocupar e começa pela que tem menos
 *     folga (slots livres − aulas restantes). Quem tem professor cheio de
 *     restrições ou codocência não fica para o fim, quando já não sobra
 *     horário. Empate: mais aulas restantes primeiro, depois o id da oferta —
 *     o desempate fixo torna o resultado reproduzível.
 *  2. AULAS ESPALHADAS PELA SEMANA — cada oferta recebe blocos de até 2 aulas
 *     seguidas (geminadas), cada bloco num dia em que ela ainda não tem aula.
 *     Se não houver bloco possível num dia novo, cai no primeiro slot livre
 *     (o comportamento original), para nunca deixar de alocar o que caberia.
 *
 * Não minimiza buracos, não respeita blocagem de aulas teóricas (ODP) e não
 * checa as regras de jornada (interjornada/intrajornada/três turnos/carga
 * diária). O resultado é só um PONTO DE PARTIDA: alocações comuns, criadas uma
 * a uma exatamente como o arrasto manual do catálogo faria — a comissão
 * continua livre para mover, remover ou aceitar qualquer conflito que o motor
 * acender depois. SIGHORA não gera a grade de forma autoritativa; isto só
 * poupa o trabalho braçal de arrastar as ofertas óbvias uma por uma.
 *
 * Evita ativamente (não cria mesmo sem checagem de conflito depois):
 *  - professor da oferta já ocupado no slot (em qualquer proporção de carga);
 *  - turma da oferta já ocupada no slot;
 *  - professor com restrição de horário naquele slot (legal OU pessoal — o
 *    gerador é conservador por padrão; a comissão decide caso a caso se quer
 *    sobrepor uma restrição pessoal manualmente).
 * Sala fica sempre NULA, ao contrário do arrasto do catálogo, que usa a sala
 * prevista da oferta: o gerador não checa sala, e usar a prevista poderia
 * acender SALA_OCUPADA; a comissão atribui sala depois.
 */
import { Modalidade, Turno } from '../academico/enums';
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

/** Tamanho máximo de um bloco de aulas seguidas da mesma oferta no mesmo dia. */
const AULAS_POR_BLOCO = 2;

/** Implementação de `GeradorGradeInicial` (ver `ports.ts`) sobre `gerarGradeInicial`. */
export class GeradorGradeInicialGuloso implements GeradorGradeInicial {
  gerar(snapshot: GradeSnapshot): PropostaAlocacao[] {
    return gerarGradeInicial(snapshot);
  }
}

/** Ocupação acumulada durante a geração (a grade atual + o que já foi proposto). */
interface Ocupacao {
  professorSlot: Set<string>;
  turmaSlot: Set<string>;
}

interface Pendente {
  oferta: OfertaSnapshot;
  restantes: number;
  /** Todos os slots, os do turno do curso primeiro (ver `ordenarSlotsParaOferta`). */
  slotsOrdenados: SlotSnapshot[];
  preferidos: Set<Turno>;
}

export function gerarGradeInicial(snapshot: GradeSnapshot): PropostaAlocacao[] {
  const ocupacao: Ocupacao = {
    professorSlot: new Set(snapshot.porProfessorSlot.keys()),
    turmaSlot: new Set(snapshot.porTurmaSlot.keys()),
  };
  const todosOsSlots = [...snapshot.slots.values()];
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

/**
 * Ofertas alocáveis da mais restrita para a menos. Folga = slots do turno do
 * curso em que a oferta cabe hoje − aulas que ainda faltam; ordenação estática,
 * calculada uma vez sobre a grade atual.
 */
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

/**
 * Primeiro bloco de `tamanho` slots seguidos (mesmo dia e turno, ordens
 * consecutivas), no turno do curso, num dia em que a oferta ainda não tem aula.
 */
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

/** Fallback: o primeiro slot livre na ordem da oferta, sem espalhar por dia. */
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

/** Dias em que cada oferta já tem aula na grade atual (para não repetir o dia). */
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

/**
 * Slots do turno da modalidade primeiro (INTEGRADO prefere manhã E tarde,
 * espelhando a mesma exceção hardcoded do front — ver `grade.ts`), depois dia,
 * turno e ordem — só para o rascunho sair num formato razoável de primeira
 * vista; não é uma regra de negócio que o motor de conflitos fiscalize.
 */
function ordenarSlotsParaOferta(
  slots: SlotSnapshot[],
  preferidos: Set<Turno>,
): SlotSnapshot[] {
  return [...slots].sort((a, b) => {
    const prefA = preferidos.has(a.turno) ? 0 : 1;
    const prefB = preferidos.has(b.turno) ? 0 : 1;
    if (prefA !== prefB) return prefA - prefB;
    if (a.diaSemana !== b.diaSemana) return a.diaSemana - b.diaSemana;
    if (a.turno !== b.turno) return TURNO_RANK[a.turno] - TURNO_RANK[b.turno];
    return a.ordem - b.ordem;
  });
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
