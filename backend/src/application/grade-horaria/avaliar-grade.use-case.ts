import { Inject, Injectable } from '@nestjs/common';
import { construirSnapshot } from '../../domain/grade-horaria/construir-snapshot';
import { GradeSnapshot } from '../../domain/grade-horaria/snapshot';
import {
  Conflito,
  SeveridadeConflito,
} from '../../domain/grade-horaria/conflito';
import { chaveConflito } from '../../domain/grade-horaria/chave-conflito';
import {
  ACEITES_REPOSITORY,
  REGRAS,
  SNAPSHOT_LOADER,
} from '@domain/grade-horaria/ports';
import type {
  AceitesRepository,
  Regras,
  SnapshotLoader,
} from '@domain/grade-horaria/ports';

export interface ConflitoAvaliado extends Conflito {
  chave: string;
}

export interface ResultadoAvaliacao {
  periodoLetivoId: string;
  snapshot: GradeSnapshot;
  conflitos: ConflitoAvaliado[];
}

@Injectable()
export class AvaliarGradeUseCase {
  constructor(
    @Inject(SNAPSHOT_LOADER) private readonly loader: SnapshotLoader,
    @Inject(ACEITES_REPOSITORY) private readonly aceites: AceitesRepository,
    @Inject(REGRAS) private readonly regras: Regras,
  ) {}

  async avaliar(periodoLetivoId: string): Promise<ResultadoAvaliacao> {
    const dados = await this.loader.carregar(periodoLetivoId);
    const snapshot = construirSnapshot(dados);

    const detectados = this.regras.flatMap((regra) => regra.avaliar(snapshot));
    const aceitas = await this.aceites.chavesDoPeriodo(periodoLetivoId);

    const conflitos = detectados
      .map((conflito) => ({ ...conflito, chave: chaveConflito(conflito) }))
      .filter((conflito) => !this.cobertoPorAceite(conflito, aceitas));

    return {
      periodoLetivoId,
      snapshot,
      conflitos,
    };
  }

  private cobertoPorAceite(
    conflito: ConflitoAvaliado,
    aceitas: Set<string>,
  ): boolean {
    if (conflito.severidade === SeveridadeConflito.FORTE) return false;
    return aceitas.has(conflito.chave);
  }
}
