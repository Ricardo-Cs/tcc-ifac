import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, FindOptionsWhere, In, Repository } from 'typeorm';
import { RegimeOferta } from '@domain/academico/enums';
import {
  AtualizarOfertaInput,
  CriarOfertaInput,
  Oferta,
  OfertasRepository,
  ProfessorOfertaInput,
} from '@domain/academico/oferta';
import { garantirAulasSemanaComportaAlocadas } from '@domain/grade-horaria/limites-da-oferta';
import { OfertaDisciplinaEntity } from '../../entities/academico/oferta-disciplina.entity';
import { OfertaSalaEntity } from '../../entities/academico/oferta-sala.entity';
import { ProfessorOfertaEntity } from '../../entities/academico/professor-oferta.entity';
import {
  isViolacaoChaveEstrangeira,
  isViolacaoUnicidade,
} from '../postgres-error';

const RELACOES = {
  turma: { curso: true },
  disciplina: true,
  periodoLetivo: true,
} as const;

@Injectable()
export class TypeormOfertasRepository implements OfertasRepository {
  constructor(
    @InjectRepository(OfertaDisciplinaEntity)
    private readonly ofertas: Repository<OfertaDisciplinaEntity>,
    @InjectRepository(ProfessorOfertaEntity)
    private readonly vinculos: Repository<ProfessorOfertaEntity>,
    @InjectRepository(OfertaSalaEntity)
    private readonly vinculosSala: Repository<OfertaSalaEntity>,
  ) {}

  async listar(periodoLetivoId?: string): Promise<Oferta[]> {
    const linhas = await this.ofertas.find({
      where: periodoLetivoId ? await this.filtroDoPeriodo(periodoLetivoId) : {},
      relations: RELACOES,
    });
    const ids = linhas.map((o) => o.id);
    const [porOferta, salasPorOferta] = await Promise.all([
      this.vinculosPorOferta(ids),
      this.salasPorOferta(ids),
    ]);
    return linhas
      .map((o) =>
        toModel(o, porOferta.get(o.id) ?? [], salasPorOferta.get(o.id) ?? []),
      )
      .sort(ordenar);
  }

  private async filtroDoPeriodo(
    periodoLetivoId: string,
  ): Promise<FindOptionsWhere<OfertaDisciplinaEntity>[]> {
    const doPeriodo = { periodoLetivo: { id: periodoLetivoId } };
    const [anterior]: { id: string }[] = await this.ofertas.query(
      `SELECT anterior.id
         FROM periodo_letivo atual
         JOIN periodo_letivo anterior
           ON anterior.ano = atual.ano AND anterior.semestre = 1
        WHERE atual.id = $1 AND atual.semestre = 2`,
      [periodoLetivoId],
    );
    if (!anterior) return [doPeriodo];
    return [
      doPeriodo,
      { periodoLetivo: { id: anterior.id }, regime: RegimeOferta.ANUAL },
    ];
  }

  async buscarPorId(id: string): Promise<Oferta | null> {
    const linha = await this.ofertas.findOne({
      where: { id },
      relations: RELACOES,
    });
    if (!linha) {
      return null;
    }
    const [porOferta, salasPorOferta] = await Promise.all([
      this.vinculosPorOferta([id]),
      this.salasPorOferta([id]),
    ]);
    return toModel(
      linha,
      porOferta.get(id) ?? [],
      salasPorOferta.get(id) ?? [],
    );
  }

  async criar(input: CriarOfertaInput): Promise<Oferta> {
    try {
      const id = await this.ofertas.manager.transaction(async (em) => {
        const oferta = await em.save(
          em.create(OfertaDisciplinaEntity, {
            turma: { id: input.turmaId },
            disciplina: { id: input.disciplinaId },
            periodoLetivo: { id: input.periodoLetivoId },
            regime: input.regime,
            aulasSemana: input.aulasSemana,
            observacoes: input.observacoes ?? null,
          }),
        );
        await this.gravarVinculos(em, oferta.id, input.professores);
        await this.gravarSalas(em, oferta.id, input.salaIds ?? []);
        return oferta.id;
      });
      return this.exigirPorId(id);
    } catch (erro) {
      throw traduzErro(erro);
    }
  }

  async atualizar(
    id: string,
    input: AtualizarOfertaInput,
  ): Promise<Oferta | null> {
    const existe = await this.ofertas.findOneBy({ id });
    if (!existe) {
      return null;
    }
    try {
      await this.ofertas.manager.transaction(async (em) => {
        if (input.aulasSemana !== undefined) {
          await this.recusarReducaoAbaixoDasAlocadas(em, id, input.aulasSemana);
        }
        const entidade = await em.preload(OfertaDisciplinaEntity, {
          id,
          ...(input.turmaId ? { turma: { id: input.turmaId } } : {}),
          ...(input.disciplinaId
            ? { disciplina: { id: input.disciplinaId } }
            : {}),
          ...(input.periodoLetivoId
            ? { periodoLetivo: { id: input.periodoLetivoId } }
            : {}),
          ...(input.regime ? { regime: input.regime } : {}),
          ...(input.aulasSemana !== undefined
            ? { aulasSemana: input.aulasSemana }
            : {}),
          ...(input.observacoes !== undefined
            ? { observacoes: input.observacoes }
            : {}),
        });
        if (entidade) {
          await em.save(entidade);
        }
        if (input.professores !== undefined) {
          await em.delete(ProfessorOfertaEntity, { oferta: { id } });
          await this.gravarVinculos(em, id, input.professores);
        }
        if (input.salaIds !== undefined) {
          await em.delete(OfertaSalaEntity, { oferta: { id } });
          await this.gravarSalas(em, id, input.salaIds);
        }
      });
      return this.exigirPorId(id);
    } catch (erro) {
      throw traduzErro(erro);
    }
  }

  /**
   * Trava a oferta (a mesma trava da alocação) e conta as aulas dela na grade,
   * para que uma alocação simultânea não escape da checagem.
   */
  private async recusarReducaoAbaixoDasAlocadas(
    em: EntityManager,
    id: string,
    aulasSemana: number,
  ): Promise<void> {
    await em.query(`SELECT 1 FROM oferta_disciplina WHERE id = $1 FOR UPDATE`, [
      id,
    ]);
    const [{ total }] = await em.query<{ total: number }[]>(
      `SELECT count(*)::int AS total FROM alocacao_aula WHERE oferta_id = $1`,
      [id],
    );
    garantirAulasSemanaComportaAlocadas(Number(total), aulasSemana);
  }

  async remover(id: string): Promise<boolean> {
    const resultado = await this.ofertas.delete({ id });
    return (resultado.affected ?? 0) > 0;
  }

  private async gravarVinculos(
    em: EntityManager,
    ofertaId: string,
    professores: ProfessorOfertaInput[],
  ): Promise<void> {
    if (professores.length === 0) {
      return;
    }
    const linhas = professores.map((p) =>
      em.create(ProfessorOfertaEntity, {
        oferta: { id: ofertaId },
        professor: { id: p.professorId },
        proporcaoCarga: p.proporcaoCarga,
      }),
    );
    await em.save(linhas);
  }

  private async gravarSalas(
    em: EntityManager,
    ofertaId: string,
    salaIds: string[],
  ): Promise<void> {
    if (salaIds.length === 0) {
      return;
    }
    const linhas = salaIds.map((salaId, ordem) =>
      em.create(OfertaSalaEntity, {
        oferta: { id: ofertaId },
        sala: { id: salaId },
        ordem,
      }),
    );
    await em.save(linhas);
  }

  private async salasPorOferta(
    ids: string[],
  ): Promise<Map<string, OfertaSalaEntity[]>> {
    const mapa = new Map<string, OfertaSalaEntity[]>();
    if (ids.length === 0) {
      return mapa;
    }
    const linhas = await this.vinculosSala.find({
      where: { oferta: { id: In(ids) } },
      relations: { sala: true, oferta: true },
      order: { ordem: 'ASC' },
    });
    for (const v of linhas) {
      const lista = mapa.get(v.oferta.id) ?? [];
      lista.push(v);
      mapa.set(v.oferta.id, lista);
    }
    return mapa;
  }

  private async vinculosPorOferta(
    ids: string[],
  ): Promise<Map<string, ProfessorOfertaEntity[]>> {
    const mapa = new Map<string, ProfessorOfertaEntity[]>();
    if (ids.length === 0) {
      return mapa;
    }
    const linhas = await this.vinculos.find({
      where: { oferta: { id: In(ids) } },
      relations: { professor: true, oferta: true },
    });
    for (const v of linhas) {
      const lista = mapa.get(v.oferta.id) ?? [];
      lista.push(v);
      mapa.set(v.oferta.id, lista);
    }
    return mapa;
  }

  private async exigirPorId(id: string): Promise<Oferta> {
    const oferta = await this.buscarPorId(id);
    return oferta!;
  }
}

function traduzErro(erro: unknown): unknown {
  if (isViolacaoUnicidade(erro)) {
    return new ConflictException(
      'Já existe uma oferta dessa disciplina para essa turma neste período.',
    );
  }
  if (isViolacaoChaveEstrangeira(erro)) {
    return new BadRequestException(
      'Turma, disciplina, período, sala ou professor informado não existe.',
    );
  }
  return erro;
}

function ordenar(a: Oferta, b: Oferta): number {
  return (
    a.turmaNome.localeCompare(b.turmaNome) ||
    a.disciplinaCodigo.localeCompare(b.disciplinaCodigo)
  );
}

function toModel(
  o: OfertaDisciplinaEntity,
  vinculos: ProfessorOfertaEntity[],
  salas: OfertaSalaEntity[],
): Oferta {
  return {
    id: o.id,
    turmaId: o.turma.id,
    turmaNome: o.turma.nome,
    cursoSigla: o.turma.curso.sigla,
    cursoNome: o.turma.curso.nome,
    disciplinaId: o.disciplina.id,
    disciplinaCodigo: o.disciplina.codigo,
    disciplinaNome: o.disciplina.nome,
    periodoLetivoId: o.periodoLetivo.id,
    periodoCodigo: o.periodoLetivo.codigo,
    regime: o.regime,
    aulasSemana: o.aulasSemana,
    salas: salas.map((v) => ({ salaId: v.sala.id, salaNome: v.sala.nome })),
    observacoes: o.observacoes,
    professores: vinculos.map((v) => ({
      professorId: v.professor.id,
      professorNome: v.professor.nome,
      proporcaoCarga: v.proporcaoCarga,
    })),
  };
}
