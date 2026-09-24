import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CriarRestricaoProfessorInput,
  RESTRICOES_PROFESSOR_REPOSITORY,
  RestricaoProfessor,
} from '@domain/academico/restricao-professor';
import type { RestricoesProfessorRepository } from '@domain/academico/restricao-professor';

@Injectable()
export class RestricoesProfessorService {
  constructor(
    @Inject(RESTRICOES_PROFESSOR_REPOSITORY)
    private readonly restricoes: RestricoesProfessorRepository,
  ) {}

  listar(periodoLetivoId?: string): Promise<RestricaoProfessor[]> {
    return this.restricoes.listar(periodoLetivoId);
  }

  criar(input: CriarRestricaoProfessorInput): Promise<RestricaoProfessor> {
    return this.restricoes.criar(input);
  }

  async remover(id: string): Promise<void> {
    const removido = await this.restricoes.remover(id);
    if (!removido) {
      throw new NotFoundException(`Restrição ${id} não encontrada.`);
    }
  }
}
