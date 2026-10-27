/**
 * Os únicos limites que recusam uma alocação (RN01): a oferta não passa de
 * `aulasSemana` aulas na grade e não ocupa duas vezes o mesmo horário. Conflito
 * entre ofertas distintas nunca recusa — é sinalizado pelas regras de conflito.
 *
 * Vive no domínio (TypeScript puro, sem Nest) porque é regra de negócio. A
 * contagem e a trava da oferta ficam na persistência, dentro da transação que
 * grava a aula (senão duas alocações simultâneas passariam do limite); a
 * tradução do erro para HTTP fica na camada de aplicação.
 */
export class LimiteDaOfertaError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'LimiteDaOfertaError';
  }
}

/**
 * Garante que a oferta ainda comporta uma aula. `alocadas` conta LINHAS de
 * alocação, a mesma contagem do catálogo (`ofertas-alocaveis.ts`).
 */
export function garantirVagaNaOferta(
  alocadas: number,
  aulasSemana: number,
): void {
  if (alocadas >= aulasSemana) {
    throw new LimiteDaOfertaError(
      `Esta oferta já tem todas as ${aulasSemana} aulas semanais alocadas. Recarregue a grade.`,
    );
  }
}

/**
 * Garante que a oferta ainda não tem aula no horário de destino.
 * `ofertaJaOcupaHorario` desconsidera a própria aula quando ela está sendo movida.
 */
export function garantirHorarioLivreNaOferta(
  ofertaJaOcupaHorario: boolean,
): void {
  if (ofertaJaOcupaHorario) {
    throw new LimiteDaOfertaError('Esta oferta já tem uma aula neste horário.');
  }
}

/**
 * Garante que a redução de `aulasSemana` não deixa a oferta com mais aulas na
 * grade do que o novo limite. Sem isso, o excesso ficaria sem sinalização.
 */
export function garantirAulasSemanaComportaAlocadas(
  alocadas: number,
  aulasSemana: number,
): void {
  if (alocadas > aulasSemana) {
    throw new LimiteDaOfertaError(
      `Esta oferta já tem ${alocadas} aulas na grade; remova aulas antes de reduzir para ${aulasSemana} aulas semanais.`,
    );
  }
}
