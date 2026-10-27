import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  GrupoRegime,
  Modalidade,
  TipoSala,
  Turno,
} from '../../../domain/academico/enums';
import {
  AlocacaoSnapshot,
  CursoSnapshot,
  DadosSnapshot,
  DisciplinaSnapshot,
  Id,
  OfertaSnapshot,
  ParticipacaoProfessor,
  ProfessorSnapshot,
  SalaSnapshot,
  SlotSnapshot,
  TurmaSnapshot,
  chaveProfessorSlot,
} from '../../../domain/grade-horaria/snapshot';
import { SnapshotLoader } from '@domain/grade-horaria/ports';

// Formato das linhas devolvidas pelo `pg`; numeric chega como string.
interface PeriodoRow {
  ano: number;
  semestre: number;
}

interface AlocacaoRow {
  id: string;
  oferta_id: string;
  slot_horario_id: string;
  sala_id: string | null;
  grupo_bloco: string | null;
  version: number;
}

interface OfertaRow {
  id: string;
  turma_id: string;
  disciplina_id: string;
  aulas_semana: number;
}

interface ProfessorOfertaRow {
  oferta_id: string;
  professor_id: string;
  proporcao_carga: string;
}

interface ProfessorRow {
  id: string;
  nome: string;
  grupo_regime: string | null;
  ajuste_carga_horas: number | null;
  ajuste_carga_motivo: string | null;
}

interface TurmaRow {
  id: string;
  nome: string;
  curso_id: string;
}

interface CursoRow {
  id: string;
  nome: string;
  sigla: string;
  modalidade: string;
  turno_padrao: string;
}

interface DisciplinaRow {
  id: string;
  codigo: string;
  nome: string;
  tipo_sala_requerido: string | null;
}

interface SalaRow {
  id: string;
  nome: string;
  tipo: string;
}

interface SlotRow {
  id: string;
  codigo: string;
  dia_semana: number;
  turno: string;
  ordem: number;
  hora_inicio: string;
  hora_fim: string;
}

interface RestricaoRow {
  professor_id: string;
  slot_horario_id: string;
  amparo_legal: boolean;
}

@Injectable()
export class SqlSnapshotLoader implements SnapshotLoader {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async carregar(periodoLetivoId: string): Promise<DadosSnapshot> {
    const periodoRows = await this.dataSource.query<PeriodoRow[]>(
      `SELECT ano, semestre FROM periodo_letivo WHERE id = $1`,
      [periodoLetivoId],
    );
    const periodoAtual = periodoRows[0] as PeriodoRow | undefined;

    let periodoAnteriorId: string | null = null;
    if (periodoAtual && Number(periodoAtual.semestre) === 2) {
      const anterioresRows = await this.dataSource.query<{ id: string }[]>(
        `SELECT id FROM periodo_letivo WHERE ano = $1 AND semestre = 1`,
        [periodoAtual.ano],
      );
      periodoAnteriorId =
        (anterioresRows[0] as { id: string } | undefined)?.id ?? null;
    }

    const [
      alocacoesRows,
      ofertasRows,
      profOfertaRows,
      professoresRows,
      turmasRows,
      cursosRows,
      disciplinasRows,
      salasRows,
      slotsRows,
      restricoesRows,
      ofertasAnuaisRows,
      alocacoesAnuaisRows,
      profOfertaAnuaisRows,
    ] = await Promise.all([
      this.dataSource.query<AlocacaoRow[]>(
        `SELECT id, oferta_id, slot_horario_id, sala_id, grupo_bloco, version
           FROM alocacao_aula
          WHERE periodo_letivo_id = $1`,
        [periodoLetivoId],
      ),
      this.dataSource.query<OfertaRow[]>(
        `SELECT id, turma_id, disciplina_id, aulas_semana
           FROM oferta_disciplina
          WHERE periodo_letivo_id = $1`,
        [periodoLetivoId],
      ),
      this.dataSource.query<ProfessorOfertaRow[]>(
        `SELECT po.oferta_id, po.professor_id, po.proporcao_carga
           FROM professor_oferta po
           JOIN oferta_disciplina o ON o.id = po.oferta_id
          WHERE o.periodo_letivo_id = $1`,
        [periodoLetivoId],
      ),
      this.dataSource.query<ProfessorRow[]>(
        `SELECT id, nome, grupo_regime, ajuste_carga_horas, ajuste_carga_motivo
           FROM professor`,
      ),
      this.dataSource.query<TurmaRow[]>(`SELECT id, nome, curso_id FROM turma`),
      this.dataSource.query<CursoRow[]>(
        `SELECT id, nome, sigla, modalidade, turno_padrao FROM curso`,
      ),
      this.dataSource.query<DisciplinaRow[]>(
        `SELECT id, codigo, nome, tipo_sala_requerido FROM disciplina`,
      ),
      this.dataSource.query<SalaRow[]>(`SELECT id, nome, tipo FROM sala`),
      this.dataSource.query<SlotRow[]>(
        `SELECT id, codigo, dia_semana, turno, ordem, hora_inicio, hora_fim FROM slot_horario`,
      ),
      this.dataSource.query<RestricaoRow[]>(
        `SELECT professor_id, slot_horario_id, amparo_legal
           FROM restricao_professor
          WHERE periodo_letivo_id = $1`,
        [periodoLetivoId],
      ),
      periodoAnteriorId
        ? this.dataSource.query<OfertaRow[]>(
            `SELECT id, turma_id, disciplina_id, aulas_semana
               FROM oferta_disciplina
              WHERE periodo_letivo_id = $1 AND regime = 'ANUAL'`,
            [periodoAnteriorId],
          )
        : Promise.resolve<OfertaRow[]>([]),
      periodoAnteriorId
        ? this.dataSource.query<AlocacaoRow[]>(
            `SELECT a.id, a.oferta_id, a.slot_horario_id, a.sala_id, a.grupo_bloco, a.version
               FROM alocacao_aula a
               JOIN oferta_disciplina o ON o.id = a.oferta_id
              WHERE o.periodo_letivo_id = $1 AND o.regime = 'ANUAL'`,
            [periodoAnteriorId],
          )
        : Promise.resolve<AlocacaoRow[]>([]),
      periodoAnteriorId
        ? this.dataSource.query<ProfessorOfertaRow[]>(
            `SELECT po.oferta_id, po.professor_id, po.proporcao_carga
               FROM professor_oferta po
               JOIN oferta_disciplina o ON o.id = po.oferta_id
              WHERE o.periodo_letivo_id = $1 AND o.regime = 'ANUAL'`,
            [periodoAnteriorId],
          )
        : Promise.resolve<ProfessorOfertaRow[]>([]),
    ]);

    const todasOfertasRows = [...ofertasRows, ...ofertasAnuaisRows];
    const todasAlocacoesRows = [...alocacoesRows, ...alocacoesAnuaisRows];
    const todasProfOfertaRows = [...profOfertaRows, ...profOfertaAnuaisRows];

    const participacoesPorOferta = new Map<Id, ParticipacaoProfessor[]>();
    for (const row of todasProfOfertaRows) {
      const lista = participacoesPorOferta.get(row.oferta_id) ?? [];
      lista.push({
        professorId: row.professor_id,
        proporcaoCarga: parseFloat(row.proporcao_carga),
      });
      participacoesPorOferta.set(row.oferta_id, lista);
    }

    const alocacoes: AlocacaoSnapshot[] = todasAlocacoesRows.map((row) => ({
      id: row.id,
      ofertaId: row.oferta_id,
      slotId: row.slot_horario_id,
      salaId: row.sala_id,
      grupoBloco: row.grupo_bloco,
      version: row.version,
    }));

    const ofertas = new Map<Id, OfertaSnapshot>(
      todasOfertasRows.map((row) => [
        row.id,
        {
          id: row.id,
          turmaId: row.turma_id,
          disciplinaId: row.disciplina_id,
          aulasSemana: row.aulas_semana,
          professores: participacoesPorOferta.get(row.id) ?? [],
        } satisfies OfertaSnapshot,
      ]),
    );

    const professores = new Map<Id, ProfessorSnapshot>(
      professoresRows.map((row) => [
        row.id,
        {
          id: row.id,
          nome: row.nome,
          grupoRegime: row.grupo_regime as GrupoRegime | null,
          ajusteCargaHoras: row.ajuste_carga_horas,
          ajusteCargaMotivo: row.ajuste_carga_motivo,
        } satisfies ProfessorSnapshot,
      ]),
    );

    const turmas = new Map<Id, TurmaSnapshot>(
      turmasRows.map((row) => [
        row.id,
        {
          id: row.id,
          nome: row.nome,
          cursoId: row.curso_id,
        } satisfies TurmaSnapshot,
      ]),
    );

    const cursos = new Map<Id, CursoSnapshot>(
      cursosRows.map((row) => [
        row.id,
        {
          id: row.id,
          nome: row.nome,
          sigla: row.sigla,
          modalidade: row.modalidade as Modalidade,
          turnoPadrao: row.turno_padrao as Turno,
        } satisfies CursoSnapshot,
      ]),
    );

    const disciplinas = new Map<Id, DisciplinaSnapshot>(
      disciplinasRows.map((row) => [
        row.id,
        {
          id: row.id,
          codigo: row.codigo,
          nome: row.nome,
          tipoSalaRequerido: row.tipo_sala_requerido as TipoSala | null,
        } satisfies DisciplinaSnapshot,
      ]),
    );

    const salas = new Map<Id, SalaSnapshot>(
      salasRows.map((row) => [
        row.id,
        {
          id: row.id,
          nome: row.nome,
          tipo: row.tipo as TipoSala,
        } satisfies SalaSnapshot,
      ]),
    );

    const slots = new Map<Id, SlotSnapshot>(
      slotsRows.map((row) => [
        row.id,
        {
          id: row.id,
          codigo: row.codigo,
          diaSemana: row.dia_semana,
          turno: row.turno as Turno,
          ordem: row.ordem,
          horaInicio: row.hora_inicio,
          horaFim: row.hora_fim,
        } satisfies SlotSnapshot,
      ]),
    );

    const restricoes = new Map<string, boolean>(
      restricoesRows.map((row) => [
        chaveProfessorSlot(row.professor_id, row.slot_horario_id),
        row.amparo_legal,
      ]),
    );

    return {
      periodoLetivoId,
      alocacoes,
      ofertas,
      professores,
      turmas,
      cursos,
      disciplinas,
      salas,
      slots,
      restricoes,
    };
  }
}
