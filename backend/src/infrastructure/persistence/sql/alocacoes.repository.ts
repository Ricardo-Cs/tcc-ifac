import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  AlocacaoAlterada,
  AlocacoesRepository,
  CriarAlocacaoInput,
  MoverAlocacaoInput,
  OfertaParaAlocacao,
} from '@domain/grade-horaria/ports';

@Injectable()
export class SqlAlocacoesRepository implements AlocacoesRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /**
   * Uma oferta não passa de `aulas_semana` alocações. Diferente dos conflitos
   * (estado válido, só sinalizado), aula a mais é erro de operação — aba
   * desatualizada, clique duplo, dois usuários arrastando a última aula
   * pendente. O `FOR UPDATE` na oferta serializa as inserções concorrentes da
   * mesma oferta, então a contagem lida é a que vale no INSERT.
   */
  async criar(input: CriarAlocacaoInput): Promise<AlocacaoAlterada> {
    return this.dataSource.transaction(async (em) => {
      const [oferta] = await em.query(
        `SELECT periodo_letivo_id, aulas_semana
           FROM oferta_disciplina
          WHERE id = $1
          FOR UPDATE`,
        [input.ofertaId],
      );
      if (!oferta) {
        throw new NotFoundException(`Oferta ${input.ofertaId} não encontrada.`);
      }

      const [{ total }] = await em.query(
        `SELECT count(*)::int AS total FROM alocacao_aula WHERE oferta_id = $1`,
        [input.ofertaId],
      );
      if (total >= oferta.aulas_semana) {
        throw new ConflictException(
          `Esta oferta já tem todas as ${oferta.aulas_semana} aulas semanais alocadas. Recarregue a grade.`,
        );
      }

      const rows = await em.query(
        `INSERT INTO alocacao_aula
           (oferta_id, slot_horario_id, sala_id, periodo_letivo_id, grupo_bloco, observacoes, criado_por_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, periodo_letivo_id`,
        [
          input.ofertaId,
          input.slotHorarioId,
          input.salaId ?? null,
          oferta.periodo_letivo_id,
          input.grupoBloco ?? null,
          input.observacoes ?? null,
          input.criadoPorId,
        ],
      );
      return { id: rows[0].id, periodoLetivoId: rows[0].periodo_letivo_id };
    });
  }

  async mover(
    id: string,
    input: MoverAlocacaoInput,
  ): Promise<AlocacaoAlterada> {
    const sets: string[] = [`version = version + 1`];
    const params: unknown[] = [id];
    if (input.slotHorarioId !== undefined) {
      params.push(input.slotHorarioId);
      sets.push(`slot_horario_id = $${params.length}`);
    }
    if (input.salaId !== undefined) {
      params.push(input.salaId);
      sets.push(`sala_id = $${params.length}`);
    }
    sets.push(`atualizado_em = now()`);

    const guarda = this.guardaDeVersao(input.versaoBase, params);
    const resultado = await this.dataSource.query(
      `UPDATE alocacao_aula SET ${sets.join(', ')}
        WHERE id = $1${guarda}
       RETURNING id, periodo_letivo_id`,
      params,
    );
    const rows = linhasComRetorno(resultado);
    if (rows.length === 0) {
      await this.recusarEscritaSemLinha(id, input.versaoBase);
    }
    return { id: rows[0].id, periodoLetivoId: rows[0].periodo_letivo_id };
  }

  async remover(id: string, versaoBase?: number): Promise<AlocacaoAlterada> {
    const params: unknown[] = [id];
    const guarda = this.guardaDeVersao(versaoBase, params);
    const resultado = await this.dataSource.query(
      `DELETE FROM alocacao_aula WHERE id = $1${guarda}
       RETURNING id, periodo_letivo_id`,
      params,
    );
    const rows = linhasComRetorno(resultado);
    if (rows.length === 0) {
      await this.recusarEscritaSemLinha(id, versaoBase);
    }
    return { id: rows[0].id, periodoLetivoId: rows[0].periodo_letivo_id };
  }

  private guardaDeVersao(
    versaoBase: number | undefined,
    params: unknown[],
  ): string {
    if (versaoBase === undefined) return '';
    params.push(versaoBase);
    return ` AND version = $${params.length}`;
  }

  private async recusarEscritaSemLinha(
    id: string,
    versaoBase: number | undefined,
  ): Promise<never> {
    if (versaoBase !== undefined) {
      const existe = await this.dataSource.query(
        `SELECT 1 FROM alocacao_aula WHERE id = $1`,
        [id],
      );
      if (existe.length > 0) {
        throw new ConflictException(
          'Esta aula foi alterada por outra pessoa. Recarregue a grade e refaça a ação.',
        );
      }
    }
    throw new NotFoundException(`Alocação ${id} não encontrada.`);
  }

  async ofertaParaAlocacao(
    ofertaId: string,
  ): Promise<OfertaParaAlocacao | null> {
    const rows = await this.dataSource.query(
      `SELECT o.periodo_letivo_id,
              (SELECT os.sala_id
                 FROM oferta_sala os
                 JOIN sala s ON s.id = os.sala_id
                WHERE os.oferta_id = o.id
                ORDER BY (s.tipo = 'COMUM') ASC, os.ordem ASC
                LIMIT 1) AS sala_padrao_id
         FROM oferta_disciplina o
        WHERE o.id = $1`,
      [ofertaId],
    );
    if (rows.length === 0) {
      return null;
    }
    return {
      periodoLetivoId: rows[0].periodo_letivo_id,
      salaPadraoId: rows[0].sala_padrao_id ?? null,
    };
  }

  async periodoDaAlocacao(id: string): Promise<string | null> {
    const rows = await this.dataSource.query(
      `SELECT periodo_letivo_id FROM alocacao_aula WHERE id = $1`,
      [id],
    );
    return rows[0]?.periodo_letivo_id ?? null;
  }
}

function linhasComRetorno(resultado: unknown): any[] {
  if (Array.isArray(resultado) && Array.isArray(resultado[0])) {
    return resultado[0];
  }
  return resultado as any[];
}
