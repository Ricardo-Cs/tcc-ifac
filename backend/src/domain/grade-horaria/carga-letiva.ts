import { MINUTOS_POR_HORA, duracaoEmMinutos } from './horario';
import { GradeSnapshot, Id } from './snapshot';

export function cargaLetivaPorProfessor(
  snapshot: GradeSnapshot,
): Map<Id, number> {
  const minutosPorProfessor = new Map<Id, number>();
  for (const professorId of snapshot.professores.keys()) {
    minutosPorProfessor.set(professorId, 0);
  }

  for (const alocacao of snapshot.alocacoes) {
    const oferta = snapshot.ofertas.get(alocacao.ofertaId);
    const slot = snapshot.slots.get(alocacao.slotId);
    if (!oferta || !slot) continue;
    const minutos = duracaoEmMinutos(slot);
    for (const { professorId, proporcaoCarga } of oferta.professores) {
      const atual = minutosPorProfessor.get(professorId);
      if (atual === undefined) continue;
      minutosPorProfessor.set(
        professorId,
        atual + (minutos * proporcaoCarga) / 100,
      );
    }
  }

  const horasPorProfessor = new Map<Id, number>();
  for (const [professorId, minutos] of minutosPorProfessor) {
    horasPorProfessor.set(professorId, minutos / MINUTOS_POR_HORA);
  }
  return horasPorProfessor;
}
